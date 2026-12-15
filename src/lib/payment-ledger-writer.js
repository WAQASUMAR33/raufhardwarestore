import { calculateClosingBalance, createLedgerEntry, recalculateAccountLedger } from '@/lib/ledger-helper';
import { getNextId } from '@/lib/id-helper';

/** Recalculate opening/closing balances for one account after ledger rows change */
export async function recalculateLedgerBalances(tx, cus_id) {
  return recalculateAccountLedger(tx, cus_id);
}

/**
 * Create payment_details + ledger rows for a payment (new or updated).
 * Mutates balanceMap as entries are written.
 */
export async function persistPaymentLedger(tx, ctx) {
  const {
    payment,
    payment_type,
    account_id,
    total_amount,
    discount_amount,
    netAmount,
    cash_account_id,
    cash_amount,
    bank_account_id,
    bank_amount,
    description,
    validatedCreatedBy,
    balanceMap,
    categoryMap,
    bankCashCategoryIds,
    mainCustomerName,
    mainAccountIsBankOrCash,
    createdAt = undefined,
  } = ctx;

  const paymentDetails = [];

  if (payment_type === 'RECEIVE') {
    paymentDetails.push({
      payment_id: payment.payment_id,
      account_id: parseInt(account_id),
      amount: netAmount,
      description: description || 'Payment received from account',
    });
  } else {
    paymentDetails.push({
      payment_id: payment.payment_id,
      account_id: parseInt(account_id),
      amount: parseFloat(total_amount),
      description: description || 'Payment made to account',
    });
  }

  if (cash_account_id && parseFloat(cash_amount) > 0) {
    paymentDetails.push({
      payment_id: payment.payment_id,
      account_id: parseInt(cash_account_id),
      amount: -parseFloat(cash_amount),
      description: payment_type === 'RECEIVE' ? 'Cash payment received' : 'Cash payment made',
    });
  }

  if (bank_account_id && parseFloat(bank_amount) > 0) {
    paymentDetails.push({
      payment_id: payment.payment_id,
      account_id: parseInt(bank_account_id),
      amount: -parseFloat(bank_amount),
      description: payment_type === 'RECEIVE' ? 'Bank payment received' : 'Bank payment made',
    });
  }

  if (paymentDetails.length > 0) {
    await tx.paymentDetail.createMany({ data: paymentDetails });
  }

  const totalAmtNum = parseFloat(total_amount) || 0;
  const cashAmtNum = parseFloat(cash_amount) || 0;
  const bankAmtNum = parseFloat(bank_amount) || 0;
  if (totalAmtNum <= 0 && cashAmtNum <= 0 && bankAmtNum <= 0) {
    const bal = balanceMap[parseInt(account_id)] || 0;
    return {
      mainAccountEntry: { opening_balance: bal, closing_balance: bal },
      createdLedgerEntries: [],
      updated_balances: {},
    };
  }

  const ledgerEntries = [];
  const isPay = payment_type === 'PAY';
  const mainAccountId = parseInt(account_id, 10);
  const targetIsCashOrBank =
    Boolean(mainAccountIsBankOrCash) ||
    (bankCashCategoryIds && categoryMap ? bankCashCategoryIds.has(categoryMap[mainAccountId]) : false);

  // Universal formula: closing = opening - debit + credit
  // Section 8 (PAY — Debit Amount Form):
  //   - Target account ALWAYS gets DEBIT = total_amount (closing = opening - total_amount)
  //   - Counter Cash/Bank:
  //       * Target is Party -> DEBIT (money paid out; Cash/Bank decreases)
  //       * Target is Cash/Bank -> CREDIT (internal transfer FROM target INTO counter Cash/Bank)
  // Section 9 (RECEIVE — Credit Amount Form):
  //   - Target account ALWAYS gets CREDIT = total_amount (closing = opening + total_amount)
  //   - Counter Cash/Bank:
  //       * Target is Party -> CREDIT (money received; Cash/Bank increases)
  //       * Target is Cash/Bank -> DEBIT (internal transfer FROM counter Cash/Bank INTO target)

  const mainDebitAmount = isPay ? totalAmtNum : 0;
  const mainCreditAmount = isPay ? 0 : totalAmtNum;
  const trnxTypeToUse = isPay ? 'DEBIT' : 'CREDIT';

  const mainAccountEntry = createLedgerEntry({
    cus_id: mainAccountId,
    opening_balance: balanceMap[mainAccountId] || 0,
    debit_amount: mainDebitAmount,
    credit_amount: mainCreditAmount,
    bill_no: `PAY-${payment.payment_id}`,
    trnx_type: trnxTypeToUse,
    ledger_type: isPay ? 'Payment' : 'Receiving',
    details:
      parseFloat(discount_amount) > 0
        ? `${description || `${payment_type.toLowerCase()} payment`} (Total: ${total_amount}, Discount: ${discount_amount}, Net: ${netAmount})`
        : description || `${payment_type.toLowerCase()} payment`,
    payments: netAmount,
    cash_payment: cashAmtNum,
    bank_payment: bankAmtNum,
    updated_by: validatedCreatedBy,
    created_at: createdAt,
  });

  ledgerEntries.push(mainAccountEntry);
  balanceMap[mainAccountId] = mainAccountEntry.closing_balance;

  if (cash_account_id && cashAmtNum > 0) {
    const cashAccId = parseInt(cash_account_id, 10);
    // Party target: PAY -> Cash DEBIT (-OUT), RECEIVE -> Cash CREDIT (+IN)
    // Cash/Bank target: PAY -> Counter Cash CREDIT (+IN), RECEIVE -> Counter Cash DEBIT (-OUT)
    const counterCashIsDebit = targetIsCashOrBank ? !isPay : isPay;
    const cashDebitAmount = counterCashIsDebit ? cashAmtNum : 0;
    const cashCreditAmount = counterCashIsDebit ? 0 : cashAmtNum;
    const cashTrnxType = counterCashIsDebit ? 'DEBIT' : 'CREDIT';

    const cashAccountEntry = createLedgerEntry({
      cus_id: cashAccId,
      opening_balance: balanceMap[cashAccId] || 0,
      debit_amount: cashDebitAmount,
      credit_amount: cashCreditAmount,
      bill_no: `PAY-${payment.payment_id}`,
      trnx_type: cashTrnxType,
      ledger_type: isPay ? 'Payment' : 'Receiving',
      details:
        description ||
        (payment_type === 'RECEIVE'
          ? `payment received from customer account ${mainCustomerName}`
          : `payment made to customer account ${mainCustomerName}`),
      payments: cashAmtNum,
      cash_payment: cashAmtNum,
      bank_payment: 0,
      updated_by: validatedCreatedBy,
      created_at: createdAt,
    });

    ledgerEntries.push(cashAccountEntry);
    balanceMap[cashAccId] = cashAccountEntry.closing_balance;
  }

  if (bank_account_id && bankAmtNum > 0) {
    const bankAccId = parseInt(bank_account_id, 10);
    // Party target: PAY -> Bank DEBIT (-OUT), RECEIVE -> Bank CREDIT (+IN)
    // Cash/Bank target: PAY -> Counter Bank CREDIT (+IN), RECEIVE -> Counter Bank DEBIT (-OUT)
    const counterBankIsDebit = targetIsCashOrBank ? !isPay : isPay;
    const bankDebitAmount = counterBankIsDebit ? bankAmtNum : 0;
    const bankCreditAmount = counterBankIsDebit ? 0 : bankAmtNum;
    const bankTrnxType = counterBankIsDebit ? 'DEBIT' : 'CREDIT';

    const bankAccountEntry = createLedgerEntry({
      cus_id: bankAccId,
      opening_balance: balanceMap[bankAccId] || 0,
      debit_amount: bankDebitAmount,
      credit_amount: bankCreditAmount,
      bill_no: `PAY-${payment.payment_id}`,
      trnx_type: bankTrnxType,
      ledger_type: isPay ? 'Payment' : 'Receiving',
      details:
        description ||
        (payment_type === 'RECEIVE'
          ? `payment received from customer account ${mainCustomerName}`
          : `payment made to customer account ${mainCustomerName}`),
      payments: bankAmtNum,
      cash_payment: 0,
      bank_payment: bankAmtNum,
      updated_by: validatedCreatedBy,
      created_at: createdAt,
    });

    ledgerEntries.push(bankAccountEntry);
    balanceMap[bankAccId] = bankAccountEntry.closing_balance;
  }

  const startLId = await getNextId('ledger', 'l_id', tx);
  const ledgerEntriesWithIds = ledgerEntries.map((entry, index) => ({
    l_id: startLId + index,
    ...entry,
  }));

  await tx.ledger.createMany({ data: ledgerEntriesWithIds });

  const balanceUpdates = [];
  const mainClosing = mainAccountEntry.closing_balance;
  balanceUpdates.push(
    tx.customer.update({
      where: { cus_id: parseInt(account_id) },
      data: { cus_balance: mainClosing },
    })
  );

  if (cash_account_id && parseFloat(cash_amount) > 0) {
    const cashEntry = ledgerEntries.find((e) => e.cus_id === parseInt(cash_account_id));
    if (cashEntry) {
      balanceUpdates.push(
        tx.customer.update({
          where: { cus_id: parseInt(cash_account_id) },
          data: { cus_balance: cashEntry.closing_balance },
        })
      );
    }
  }

  if (bank_account_id && parseFloat(bank_amount) > 0) {
    const bankEntry = ledgerEntries.find((e) => e.cus_id === parseInt(bank_account_id));
    if (bankEntry) {
      balanceUpdates.push(
        tx.customer.update({
          where: { cus_id: parseInt(bank_account_id) },
          data: { cus_balance: bankEntry.closing_balance },
        })
      );
    }
  }

  await Promise.all(balanceUpdates);

  const ledgerIds = ledgerEntriesWithIds.map((e) => e.l_id);
  const createdLedgerEntries = await tx.ledger.findMany({
    where: { l_id: { in: ledgerIds } },
    include: {
      customer: {
        select: {
          cus_id: true,
          cus_name: true,
          cus_phone_no: true,
          cus_category: true,
          cus_type: true,
          customer_category: { select: { cus_cat_title: true } },
          customer_type: { select: { cus_type_title: true } },
        },
      },
      updated_by_user: {
        select: { user_id: true, full_name: true, role: true },
      },
    },
  });

  const updated_balances = { [parseInt(account_id)]: mainClosing };
  if (cash_account_id && parseFloat(cash_amount) > 0) {
    const cashEntry = ledgerEntries.find((e) => e.cus_id === parseInt(cash_account_id));
    if (cashEntry) updated_balances[parseInt(cash_account_id)] = cashEntry.closing_balance;
  }
  if (bank_account_id && parseFloat(bank_amount) > 0) {
    const bankEntry = ledgerEntries.find((e) => e.cus_id === parseInt(bank_account_id));
    if (bankEntry) updated_balances[parseInt(bank_account_id)] = bankEntry.closing_balance;
  }

  return {
    mainAccountEntry,
    createdLedgerEntries,
    updated_balances,
  };
}
