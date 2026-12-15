/**
 * Ledger Helper Functions
 * Standardized ledger entry creation and balance calculation
 * Ensures consistent accounting across all modules (Sales, Purchases, Orders)
 */

/** @typedef {'RECEIVABLE' | 'PAYABLE'} AccountNature */

export const ACCOUNT_NATURE = {
  RECEIVABLE: 'RECEIVABLE',
  PAYABLE: 'PAYABLE'
};

/**
 * Calculate closing balance for ANY main ledger account using the universal formula:
 *   closing_balance = round2(opening_balance - debit_amount + credit_amount)
 *
 * Sign convention:
 * - Customer: Negative = customer owes us (Receivable). DEBIT (-) increases debt; CREDIT (+) reduces debt.
 * - Supplier: Positive = we owe supplier (Payable). CREDIT (+) increases payable; DEBIT (-) reduces payable.
 * - Cash / Bank (Asset): Positive = money on hand. CREDIT (+) = Money IN; DEBIT (-) = Money OUT.
 * - Service / Third-Party: Positive = we owe them. CREDIT (+) = charges earned; DEBIT (-) = payment/reversal.
 */
export function calculateClosingBalance(openingBalance, debitAmount = 0, creditAmount = 0) {
  const opening = parseFloat(openingBalance || 0);
  const debit = parseFloat(debitAmount || 0);
  const credit = parseFloat(creditAmount || 0);

  return Number((opening - debit + credit).toFixed(2));
}

/**
 * Create standardized ledger entry data
 * Ensures all modules use same structure and formula
 * 
 * @param {Object} config - Configuration object
 * @param {number} config.cus_id - Customer ID
 * @param {number} config.opening_balance - Opening balance
 * @param {number} config.debit_amount - Debit amount (default 0)
 * @param {number} config.credit_amount - Credit amount (default 0)
 * @param {string} config.bill_no - Bill number
 * @param {string} config.trnx_type - Transaction type (CASH, BANK_TRANSFER, etc.)
 * @param {string} config.details - Description of entry
 * @param {number} config.payments - Payment amount (default 0)
 * @param {number} config.updated_by - User ID who created entry (optional)
 * @returns {Object} Standardized ledger entry data
 */
export function createLedgerEntry(config) {
  const {
    cus_id,
    opening_balance,
    debit_amount = 0,
    credit_amount = 0,
    bill_no,
    trnx_type,
    details,
    payments = 0,
    cash_payment = 0,
    bank_payment = 0,
    updated_by = null,
    ledger_type = null,
    account_nature = ACCOUNT_NATURE.RECEIVABLE,
    created_at = undefined,
  } = config;

  // Validate required fields
  if (!cus_id) {
    throw new Error('Customer ID (cus_id) is required for ledger entry');
  }

  const openingNum = Number(parseFloat(opening_balance || 0).toFixed(2));
  const debitNum = Number(parseFloat(debit_amount || 0).toFixed(2));
  const creditNum = Number(parseFloat(credit_amount || 0).toFixed(2));
  const closing_balance = calculateClosingBalance(openingNum, debitNum, creditNum, account_nature);

  let finalLedgerType = ledger_type;
  if (!finalLedgerType && bill_no) {
    const bStr = bill_no.toString().toUpperCase();
    const detLower = (details || '').toLowerCase();
    
    if (bStr.startsWith('PR-')) {
      finalLedgerType = 'Purchase Return';
    } else if (bStr.startsWith('SR-')) {
      finalLedgerType = 'Sale Return';
    } else if (bStr.startsWith('SAL-')) {
      finalLedgerType = 'Salary';
    } else if (bStr.startsWith('EXP-')) {
      finalLedgerType = 'Expense';
    } else if (detLower.includes('package subscription')) {
      finalLedgerType = 'Order';
    } else if (detLower.includes('sale return') || detLower.includes('refund paid out')) {
      finalLedgerType = 'Sale Return';
    } else if (detLower.includes('purchase return')) {
      finalLedgerType = 'Purchase Return';
    } else if (bStr.startsWith('PAY-')) {
      finalLedgerType = detLower.includes('payment received') || detLower.includes('receive') ? 'Receiving' : 'Payment';
    } else if (bStr.startsWith('JRN-')) {
      finalLedgerType = 'Journal';
    } else if (trnx_type === 'PURCHASE') {
      finalLedgerType = 'Purchase';
    } else if (trnx_type === 'SALE') {
      finalLedgerType = detLower.includes('order') ? 'Order' : 'Sale';
    } else if (detLower.includes('purchase')) {
      finalLedgerType = 'Purchase';
    } else if (detLower.includes('sale') || detLower.includes('bill')) {
      finalLedgerType = detLower.includes('order') ? 'Order' : 'Sale';
    } else if (detLower.includes('cargo') || detLower.includes('labour') || detLower.includes('delivery') || detLower.includes('fare')) {
      finalLedgerType = 'Purchase'; // transport/labour charges from purchase
    } else if (detLower.includes('order') || detLower.includes('advance payment')) {
      finalLedgerType = 'Order';
    }
  }

  const entryData = {
    cus_id,
    opening_balance: openingNum,
    debit_amount: debitNum,
    credit_amount: creditNum,
    closing_balance,
    bill_no: bill_no != null ? bill_no.toString() : null,
    trnx_type,
    details,
    payments: Number(parseFloat(payments || 0).toFixed(2)),
    // Preserve explicit cash/bank breakdown when provided so UI/reports can show amounts in Cash/Bank columns
    cash_payment: Number(parseFloat(cash_payment || 0).toFixed(2)),
    bank_payment: Number(parseFloat(bank_payment || 0).toFixed(2)),
    updated_by: updated_by ? parseInt(updated_by) : null,
    ledger_type: finalLedgerType
  };

  if (created_at !== undefined) {
    entryData.created_at = created_at;
  }

  return entryData;
}

/**
 * Create multiple ledger entries with running balance tracking
 * Ensures each entry uses previous entry's closing balance as opening
 * 
 * @param {Array} entries - Array of entry configurations
 * @returns {Array} Array of processed ledger entries with proper balance chaining
 */
export function createChainedLedgerEntries(entries) {
  const processedEntries = [];
  let runningBalance = entries[0]?.opening_balance || 0;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    
    // Update opening balance for chained entries
    if (i > 0) {
      entry.opening_balance = runningBalance;
    }

    const processedEntry = createLedgerEntry(entry);
    processedEntries.push(processedEntry);
    
    // Update running balance for next entry
    runningBalance = processedEntry.closing_balance;
  }

  return processedEntries;
}

/**
 * Validate ledger entry consistency
 * Check if closing balance matches the nature-specific formula.
 * 
 * @param {Object} entry - Ledger entry to validate
 * @returns {boolean} True if entry is valid, throws error if not
 */
export function validateLedgerEntry(entry, accountNature = ACCOUNT_NATURE.RECEIVABLE) {
  const calculated = calculateClosingBalance(
    entry.opening_balance,
    entry.debit_amount,
    entry.credit_amount,
    accountNature
  );

  const difference = Math.abs(calculated - parseFloat(entry.closing_balance));
  
  // Allow for floating point precision errors
  if (difference > 0.01) {
    throw new Error(
      `Ledger entry validation failed. ` +
      `Expected closing: ${calculated.toFixed(2)}, ` +
      `Got: ${parseFloat(entry.closing_balance).toFixed(2)}`
    );
  }

  return true;
}

/**
 * Get balance summary for multiple ledger entries
 * Useful for reports and verification
 * 
 * @param {Array} entries - Array of ledger entries
 * @returns {Object} Summary with opening, total debit, total credit, closing
 */
export function getLedgerSummary(entries) {
  if (!entries || entries.length === 0) {
    return {
      openingBalance: 0,
      totalDebit: 0,
      totalCredit: 0,
      closingBalance: 0,
      entryCount: 0
    };
  }

  const totalDebit = entries.reduce((sum, e) => sum + parseFloat(e.debit_amount || 0), 0);
  const totalCredit = entries.reduce((sum, e) => sum + parseFloat(e.credit_amount || 0), 0);
  const openingBalance = parseFloat(entries[0]?.opening_balance || 0);
  const closingBalance = parseFloat(entries[entries.length - 1]?.closing_balance || 0);

  return {
    openingBalance,
    totalDebit,
    totalCredit,
    closingBalance,
    entryCount: entries.length,
    netChange: Number((totalCredit - totalDebit).toFixed(2))
  };
}

/** Supplier / accounts-payable (purchase = debit, payment = credit; negative balance = we owe). */
export function createPayableLedgerEntry(config) {
  return createLedgerEntry({ ...config, account_nature: ACCOUNT_NATURE.PAYABLE });
}

/**
 * Set customer.cus_balance from the last closing in a batch of new ledger rows (same request).
 * Keeps Accounts / Bank list in sync without waiting for background ledger recalc.
 */
export async function syncAccountBalancesFromEntries(tx, ledgerEntries) {
  if (!ledgerEntries?.length) return;
  const closingByCusId = new Map();
  for (const entry of ledgerEntries) {
    closingByCusId.set(entry.cus_id, parseFloat(entry.closing_balance || 0));
  }
  const entries = [...closingByCusId.entries()];
  if (!entries.length) return;

  if (entries.length === 1) {
    const [cusId, closingBal] = entries[0];
    await tx.customer.update({
      where: { cus_id: cusId },
      data: { cus_balance: Number(closingBal.toFixed(2)) },
    });
    return;
  }

  const caseClauses = entries
    .map(([cusId, closingBal]) => `WHEN ${cusId} THEN ${Number(closingBal.toFixed(2))}`)
    .join(' ');
  const cusIdsStr = entries.map(([cusId]) => cusId).join(', ');

  const sql = `
    UPDATE customers
    SET cus_balance = CASE cus_id ${caseClauses} END,
        updated_at = NOW()
    WHERE cus_id IN (${cusIdsStr})
  `;
  await tx.$executeRawUnsafe(sql);
}

/** Refresh cus_balance from each account's most recent ledger closing (after delete/rebuild). */
export async function syncAccountBalancesFromLatestLedger(tx, cusIds) {
  const ids = [...new Set((cusIds || []).map((id) => parseInt(id, 10)).filter((n) => !Number.isNaN(n) && n > 0))];
  if (!ids.length) return;

  const idsStr = ids.join(', ');
  const rows = await tx.$queryRawUnsafe(`
    SELECT l.cus_id, l.closing_balance
    FROM ledger l
    INNER JOIN (
      SELECT cus_id, MAX(l_id) AS max_l_id
      FROM ledger
      WHERE cus_id IN (${idsStr})
      GROUP BY cus_id
    ) latest ON l.l_id = latest.max_l_id
  `);

  const closingByCusId = new Map();
  for (const row of rows) {
    closingByCusId.set(row.cus_id, parseFloat(row.closing_balance || 0));
  }

  const updates = ids.map((cusId) => [
    cusId,
    closingByCusId.has(cusId) ? closingByCusId.get(cusId) : 0,
  ]);

  if (updates.length === 1) {
    const [cusId, closing] = updates[0];
    await tx.customer.update({
      where: { cus_id: cusId },
      data: { cus_balance: Number(closing.toFixed(2)) },
    });
    return;
  }

  const caseClauses = updates
    .map(([cusId, closingBal]) => `WHEN ${cusId} THEN ${Number(closingBal.toFixed(2))}`)
    .join(' ');
  await tx.$executeRawUnsafe(`
    UPDATE customers
    SET cus_balance = CASE cus_id ${caseClauses} END,
        updated_at = NOW()
    WHERE cus_id IN (${idsStr})
  `);
}

/**
 * Resolve opening balance for an account at a specific timestamp (supports backdated entries):
 * 1. Latest ledger row strictly before targetCreatedAt -> its closing_balance
 * 2. Otherwise earliest ledger row at/after targetCreatedAt -> its opening_balance
 * 3. Otherwise fallbackBalance (or customer's current cus_balance / 0)
 */
export async function resolveOpeningBalanceAt(tx, cusId, targetCreatedAt = null, fallbackBalance = null) {
  const id = parseInt(cusId, 10);
  if (!id || Number.isNaN(id)) return 0;

  if (targetCreatedAt) {
    const dt = targetCreatedAt instanceof Date ? targetCreatedAt : new Date(targetCreatedAt);
    if (!Number.isNaN(dt.getTime())) {
      const prev = await tx.ledger.findFirst({
        where: { cus_id: id, created_at: { lt: dt } },
        orderBy: [{ created_at: 'desc' }, { l_id: 'desc' }],
        select: { closing_balance: true },
      });
      if (prev) return Number(parseFloat(prev.closing_balance || 0).toFixed(2));

      const next = await tx.ledger.findFirst({
        where: { cus_id: id, created_at: { gte: dt } },
        orderBy: [{ created_at: 'asc' }, { l_id: 'asc' }],
        select: { opening_balance: true },
      });
      if (next) return Number(parseFloat(next.opening_balance || 0).toFixed(2));
    }
  }

  if (fallbackBalance !== null && fallbackBalance !== undefined && !Number.isNaN(parseFloat(fallbackBalance))) {
    return Number(parseFloat(fallbackBalance).toFixed(2));
  }

  const acc = await tx.customer.findUnique({
    where: { cus_id: id },
    select: { cus_balance: true },
  });
  return Number(parseFloat(acc?.cus_balance || 0).toFixed(2));
}

/**
 * Chronologically recalculate all ledger rows for a single account:
 * Sort order: created_at ASC -> numeric(bill_no) ASC -> l_id ASC
 * Formula: closing = round2(opening - debit + credit)
 * Syncs customer.cus_balance with the final closing balance.
 */
export async function recalculateAccountLedger(tx, cusId) {
  const id = parseInt(cusId, 10);
  if (!id || Number.isNaN(id)) return 0;

  const customer = await tx.customer.findUnique({
    where: { cus_id: id },
    select: { cus_id: true, cus_balance: true },
  });
  if (!customer) return 0;

  const entries = await tx.ledger.findMany({
    where: { cus_id: id },
    orderBy: [{ created_at: 'asc' }, { l_id: 'asc' }],
  });

  if (entries.length === 0) {
    await tx.customer.update({
      where: { cus_id: id },
      data: { cus_balance: 0 },
    });
    return 0;
  }

  entries.sort((a, b) => {
    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (timeA !== timeB) return timeA - timeB;
    const billA = parseInt(String(a.bill_no || '').replace(/\D/g, ''), 10) || 0;
    const billB = parseInt(String(b.bill_no || '').replace(/\D/g, ''), 10) || 0;
    if (billA !== billB) return billA - billB;
    return (a.l_id || 0) - (b.l_id || 0);
  });

  let runningBalance = Number(parseFloat(entries[0].opening_balance || 0).toFixed(2));
  const drifted = [];

  for (const entry of entries) {
    const opening = runningBalance;
    const closing = calculateClosingBalance(opening, entry.debit_amount, entry.credit_amount);
    if (
      Math.abs(parseFloat(entry.opening_balance || 0) - opening) > 0.01 ||
      Math.abs(parseFloat(entry.closing_balance || 0) - closing) > 0.01
    ) {
      drifted.push({ l_id: entry.l_id, opening_balance: opening, closing_balance: closing });
    }
    runningBalance = closing;
  }

  const BATCH_SIZE = 100;
  for (let i = 0; i < drifted.length; i += BATCH_SIZE) {
    const batch = drifted.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(({ l_id, opening_balance, closing_balance }) =>
        tx.ledger.update({
          where: { l_id },
          data: { opening_balance, closing_balance },
        })
      )
    );
  }

  const finalBalance = Number(runningBalance.toFixed(2));
  await tx.customer.update({
    where: { cus_id: id },
    data: { cus_balance: finalBalance },
  });

  return finalBalance;
}

/** Chronologically recalculate multiple affected accounts in sequence inside a transaction. */
export async function recalculateAccountsLedger(tx, cusIds) {
  const uniqueIds = [
    ...new Set((cusIds || []).map((x) => parseInt(x, 10)).filter((n) => !Number.isNaN(n) && n > 0)),
  ];
  const results = {};
  for (const id of uniqueIds) {
    results[id] = await recalculateAccountLedger(tx, id);
  }
  return results;
}

export default {
  ACCOUNT_NATURE,
  calculateClosingBalance,
  createLedgerEntry,
  createPayableLedgerEntry,
  createChainedLedgerEntries,
  validateLedgerEntry,
  getLedgerSummary,
  syncAccountBalancesFromEntries,
  syncAccountBalancesFromLatestLedger,
  resolveOpeningBalanceAt,
  recalculateAccountLedger,
  recalculateAccountsLedger,
};
