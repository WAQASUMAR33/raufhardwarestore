'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  IconButton,
  Button,
  Box,
  CircularProgress,
} from '@mui/material';
import { Close as CloseIcon, Print as PrintIcon, Visibility as VisibilityIcon } from '@mui/icons-material';
import { formatDatePK, formatTimePK, getCreatedByName } from '@/lib/date-helper';
import {
  getLinkedOriginalSaleId,
  buildSaleCommercialReceiptProps,
} from './sale-utils';
import { formatCustomerPhoneDisplay } from '@/lib/whatsapp-local';
import { ReceiptBrandingHeader, ReceiptNotesFooter, CommercialInvoiceDocument } from '@/components/shared';
import { useSalesContext } from './SalesContext';

export default function SaleReceiptDialog() {
  const {
    receiptDialogOpen,
    setReceiptDialogOpen,
    currentBillData,
    currentUser,
    getBillDisplayNo,
    getSaleDetailsInAddOrder,
    isWalkinCustomer,
    fmtAmt,
    isSendingWhatsApp,
    handleSendWhatsApp,
    handlePrintBill,
    handleViewOriginalSaleFromReturn,
  } = useSalesContext();

  const [copyType, setCopyType] = useState('OFFICE COPY');
  const linkedOriginalSaleId = getLinkedOriginalSaleId(currentBillData);

  const receiptProps = currentBillData
    ? buildSaleCommercialReceiptProps({
        bill: currentBillData,
        copyType,
        currentUser,
        getBillDisplayNo,
        getSaleDetailsInAddOrder,
        isWalkinCustomer,
        formatDatePK,
        formatTimePK,
        getCreatedByName,
        formatCustomerPhoneDisplay,
      })
    : null;

  return (
    <Dialog
      open={receiptDialogOpen}
      onClose={() => setReceiptDialogOpen(false)}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: 'white',
          borderRadius: 0
        }
      }}
    >
      <DialogTitle sx={{ bgcolor: '#16a34a', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" component="span" sx={{ fontWeight: 'bold', color: '#FFFFFF' }}>
          {currentBillData?.is_return ? 'Sale Return Invoice' : 'Bill Details'} - {getBillDisplayNo(currentBillData)}
        </Typography>
        <IconButton
          onClick={() => setReceiptDialogOpen(false)}
          size="small"
          sx={{ color: 'white', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0, bgcolor: 'white' }}>
        {currentBillData && (
          <>
            {/* Off-screen: WhatsApp thermal summary */}
            <Box
              id="receipt-whatsapp-capture"
              aria-hidden
              sx={{
                position: 'fixed',
                left: '-10000px',
                top: 0,
                width: '80mm',
                minWidth: 302,
                maxWidth: 360,
                bgcolor: '#ffffff',
                p: 1.25,
                fontFamily: 'Arial, sans-serif',
                boxSizing: 'border-box',
                color: '#000',
                fontWeight: 'bold',
                '& *': { fontWeight: 'bold !important', color: '#000 !important' }
              }}
            >
              <Box sx={{ textAlign: 'center', pb: 1, borderBottom: '1px solid #000' }}>
                <ReceiptBrandingHeader
                  variant="thermal"
                  docTitle={currentBillData?.is_return ? 'SALE RETURN' : 'SALE RECEIPT'}
                  docBadgeColor={currentBillData?.is_return ? '#c62828' : '#000'}
                />
              </Box>
              <Box sx={{ py: 1 }}>
                <Typography sx={{ fontSize: '10px', fontWeight: 'bold' }}>Inv#: {getBillDisplayNo(currentBillData)}</Typography>
                <Typography sx={{ fontSize: '10px', fontWeight: 'bold' }}>Date: {formatDatePK(currentBillData?.created_at) || '—'}</Typography>
                <Typography sx={{ fontSize: '10px', fontWeight: 'bold' }}>Cust: {currentBillData.customer?.cus_name || 'Walk-in Customer'}</Typography>
                <Typography sx={{ fontSize: '10px', fontWeight: 'bold' }}>Phone: {formatCustomerPhoneDisplay(currentBillData.customer)}</Typography>
                <Typography sx={{ fontSize: '10px', fontWeight: 'bold' }}>Grand Total: {fmtAmt(currentBillData.total_amount)}</Typography>
                <Typography sx={{ fontSize: '10px', fontWeight: 'bold' }}>Balance: {fmtAmt(parseFloat(currentBillData.total_amount || 0) - parseFloat(currentBillData.payment || 0))}</Typography>
              </Box>
              <ReceiptNotesFooter variant="thermal" />
            </Box>

            <Box className="no-print" sx={{ display: 'flex', justifyContent: 'center', gap: 1, pt: 2, pb: 1, bgcolor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
              <Button
                size="small"
                variant={copyType === 'OFFICE COPY' ? 'contained' : 'outlined'}
                onClick={() => setCopyType('OFFICE COPY')}
                sx={{ borderRadius: 0, textTransform: 'none', fontWeight: 700, bgcolor: copyType === 'OFFICE COPY' ? '#1565C0' : '#FFFFFF', borderColor: '#1565C0', color: copyType === 'OFFICE COPY' ? '#FFFFFF' : '#1565C0' }}
              >
                Office Copy
              </Button>
              <Button
                size="small"
                variant={copyType === 'CUSTOMER COPY' ? 'contained' : 'outlined'}
                onClick={() => setCopyType('CUSTOMER COPY')}
                sx={{ borderRadius: 0, textTransform: 'none', fontWeight: 700, bgcolor: copyType === 'CUSTOMER COPY' ? '#15803D' : '#FFFFFF', borderColor: '#15803D', color: copyType === 'CUSTOMER COPY' ? '#FFFFFF' : '#15803D' }}
              >
                Customer Copy
              </Button>
            </Box>

            <CommercialInvoiceDocument
              id="receipt-preview"
              className="thermal-receipt"
              {...receiptProps}
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: '#F8FAFC', borderTop: '1px solid #E2E8F0', flexWrap: 'wrap', gap: 1 }} className="no-print">
        <Button onClick={() => setReceiptDialogOpen(false)} variant="outlined" sx={{ minWidth: 96, borderRadius: 0 }}>
          Close
        </Button>
        {linkedOriginalSaleId && (
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<VisibilityIcon />}
            onClick={() => handleViewOriginalSaleFromReturn?.(currentBillData)}
            sx={{ minWidth: 130, textTransform: 'none', fontWeight: 600, borderRadius: 0 }}
          >
            Original Invoice
          </Button>
        )}
        <Button
          variant="contained"
          startIcon={isSendingWhatsApp ? <CircularProgress size={16} sx={{ color: 'white' }} /> : null}
          sx={{ minWidth: 140, bgcolor: '#25D366', '&:hover': { bgcolor: '#1ebe5d' }, color: 'white', borderRadius: 0 }}
          onClick={() => handleSendWhatsApp(currentBillData)}
          disabled={isSendingWhatsApp}
        >
          {isSendingWhatsApp ? 'Copying...' : 'Send WhatsApp'}
        </Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          sx={{ minWidth: 140, bgcolor: '#1565C0', '&:hover': { bgcolor: '#0D47A1' }, borderRadius: 0 }}
          onClick={() => handlePrintBill('A4', true)}
        >
          Print A4
        </Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          sx={{ minWidth: 140, bgcolor: '#fd7e14', '&:hover': { bgcolor: '#e8690b' }, borderRadius: 0 }}
          onClick={() => handlePrintBill('THERMAL', true)}
        >
          Print Thermal
        </Button>
      </DialogActions>
    </Dialog>
  );
}
