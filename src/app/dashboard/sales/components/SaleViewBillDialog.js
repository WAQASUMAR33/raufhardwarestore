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
import {
  Close as CloseIcon,
  Receipt as ReceiptIcon,
  Print as PrintIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { formatDatePK, formatTimePK, getCreatedByName } from '@/lib/date-helper';
import {
  getLinkedOriginalSaleId,
  buildSaleCommercialReceiptProps,
} from './sale-utils';
import { useSalesContext } from './SalesContext';
import { CommercialInvoiceDocument } from '@/components/shared';
import { formatCustomerPhoneDisplay } from '@/lib/whatsapp-local';

export default function SaleViewBillDialog() {
  const {
    viewBillDialog,
    handleCloseBillDialog,
    selectedBill,
    getBillDisplayNo,
    getSaleDetailsInAddOrder,
    isWalkinCustomer,
    currentUser,
    isSendingWhatsApp,
    handleSendWhatsApp,
    handlePrintBill,
    handleViewOriginalSaleFromReturn,
  } = useSalesContext();

  const [copyType, setCopyType] = useState('OFFICE COPY');
  const linkedOriginalSaleId = getLinkedOriginalSaleId(selectedBill);

  const receiptProps = selectedBill
    ? buildSaleCommercialReceiptProps({
        bill: selectedBill,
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
      open={viewBillDialog}
      onClose={handleCloseBillDialog}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 0,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          width: '210mm',
          maxWidth: '210mm',
          '@media print': {
            width: '210mm',
            maxWidth: '210mm',
            margin: '0 auto'
          }
        }
      }}
    >
      <DialogTitle sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        bgcolor: '#16a34a',
        color: 'white',
        py: 2,
        px: 3
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ReceiptIcon sx={{ color: '#FFFFFF' }} />
          <Typography variant="h6" component="span" sx={{ fontWeight: 'bold', color: '#FFFFFF' }}>
            Bill Details - {getBillDisplayNo(selectedBill)}
          </Typography>
        </Box>
        <IconButton
          onClick={handleCloseBillDialog}
          size="small"
          sx={{ color: 'white', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0, bgcolor: 'white' }}>
        {selectedBill && (
          <>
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
            <CommercialInvoiceDocument id="printable-invoice" {...receiptProps} />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: '#F8FAFC', borderTop: '1px solid #E2E8F0', flexWrap: 'wrap', gap: 1 }} className="no-print">
        <Button onClick={handleCloseBillDialog} variant="outlined" sx={{ minWidth: 96, borderRadius: 0 }}>
          Close
        </Button>
        {linkedOriginalSaleId && (
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<VisibilityIcon />}
            onClick={() => handleViewOriginalSaleFromReturn?.(selectedBill)}
            sx={{ minWidth: 130, textTransform: 'none', fontWeight: 600, borderRadius: 0 }}
          >
            Original Invoice
          </Button>
        )}
        <Button
          variant="contained"
          startIcon={isSendingWhatsApp ? <CircularProgress size={16} sx={{ color: 'white' }} /> : null}
          sx={{ minWidth: 140, bgcolor: '#25D366', '&:hover': { bgcolor: '#1ebe5d' }, color: 'white', borderRadius: 0 }}
          onClick={() => handleSendWhatsApp(selectedBill, null, 'printable-invoice')}
          disabled={isSendingWhatsApp}
        >
          {isSendingWhatsApp ? 'Copying...' : 'Send WhatsApp'}
        </Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          sx={{ minWidth: 140, bgcolor: '#1565C0', '&:hover': { bgcolor: '#0D47A1' }, borderRadius: 0 }}
          onClick={() => handlePrintBill('EXISTING', true, selectedBill)}
        >
          Print A4
        </Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          sx={{ minWidth: 140, bgcolor: '#fd7e14', '&:hover': { bgcolor: '#e8690b' }, borderRadius: 0 }}
          onClick={() => handlePrintBill('THERMAL', true, selectedBill)}
        >
          Print Thermal
        </Button>
      </DialogActions>
    </Dialog>
  );
}
