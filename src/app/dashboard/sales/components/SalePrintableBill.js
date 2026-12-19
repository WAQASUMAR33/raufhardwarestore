'use client';

import { Box } from '@mui/material';
import { formatDatePK, formatTimePK, getCreatedByName } from '@/lib/date-helper';
import { buildSaleCommercialReceiptProps } from './sale-utils';
import { CommercialInvoiceDocument } from '@/components/shared';
import { useSalesContext } from './SalesContext';
import { formatCustomerPhoneDisplay } from '@/lib/whatsapp-local';

export default function SalePrintableBill() {
  const {
    currentBillData,
    currentUser,
    isWalkinCustomer,
    getBillDisplayNo,
    getSaleDetailsInAddOrder,
    receiptCopyType,
  } = useSalesContext();

  if (!currentBillData) return null;

  const receiptProps = buildSaleCommercialReceiptProps({
    bill: currentBillData,
    copyType: receiptCopyType || 'OFFICE COPY',
    currentUser,
    getBillDisplayNo,
    getSaleDetailsInAddOrder,
    isWalkinCustomer,
    formatDatePK,
    formatTimePK,
    getCreatedByName,
    formatCustomerPhoneDisplay,
  });

  return (
    <Box sx={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '21cm', overflow: 'hidden' }}>
      <CommercialInvoiceDocument id="printable-invoice-a4" {...receiptProps} />
    </Box>
  );
}
