import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container, Typography, Paper, Box, Grid, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, FormControl, InputLabel, Select
} from '@mui/material';
import { orderService } from '../../services/order.service';
import { paymentService } from '../../services/payment.service';
import type { Order, Payment } from '../../types';

import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

const OrderDetail: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

 
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [newPayment, setNewPayment] = useState({
    montant: 0,
    type: 'ESPECES' as 'ESPECES' | 'CHEQUE' | 'VIREMENT',
    reference: '',
    datePaiement: new Date().toISOString().split('T')[0]
  });

  const fetchOrderDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const orderData = await orderService.getOrderById(id);
      setOrder(orderData);
      
     
      try {
          const paymentsData = await paymentService.getPaymentsByOrder(id);
          setPayments(paymentsData);
      } catch (e) {
          console.warn("Could not fetch payments (maybe none exist yet)", e);
          setPayments([]);
      }
    } catch (error) {
      console.error("Failed to fetch order details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const totalPaid = payments.reduce((sum, p) => sum + p.montant, 0);
  const remaining = order?.montantRestant || 0;
 
  const isFullyPaid = remaining <= 0.01;

  const handleAddPayment = async () => {
    if (!order) return;
    try {
        await paymentService.createPayment(order.id, {
            ...newPayment,
            montant: Number(newPayment.montant),
            type: newPayment.type as any, // Cast to specific enum if needed
            datePaiement: newPayment.datePaiement 
        });
        setOpenPaymentDialog(false);
        fetchOrderDetails();
    } catch (error) {
        console.error("Payment failed", error);
        alert("Failed to create payment");
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!order) return <div>Order not found</div>;

  return (
    <Container maxWidth="lg">
      <Box display="flex" justifyContent="space-between" alignItems="center" my={3}>
        <Typography variant="h4">Order #{order.id}</Typography>
        <Chip 
            label={order.status} 
            color={order.status === 'CONFIRMEE' ? 'success' : order.status === 'ANNULEE' ? 'error' : 'warning'} 
        />
      </Box>

      <Grid container spacing={3}>
        {/* Order Items */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Items</Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Product ID</TableCell>
                    <TableCell align="right">Quantity</TableCell>
                    {/* If we had product details populated, we'd show name/price here too. 
                        Assuming basic display for now based on OrderItem interface */}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {order.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.productId}</TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
             <Box mt={2} display="flex" justifyContent="flex-end">
                        <Box width={300}>
                             <Box display="flex" justifyContent="space-between">
                                <Typography>Total HT:</Typography>
                                <Typography>{order.subtotalHT?.toFixed(2)} €</Typography>
                            </Box>
                             <Box display="flex" justifyContent="space-between">
                                <Typography>TVA:</Typography>
                                <Typography>{order.tva?.toFixed(2)} €</Typography>
                            </Box>
                            <Box display="flex" justifyContent="space-between" mt={1}>
                                <Typography variant="h6">Total TTC:</Typography>
                                <Typography variant="h6">{order.totalTTC?.toFixed(2)} €</Typography>
                            </Box>
                             <Box display="flex" justifyContent="space-between" mt={1}>
                                <Typography variant="h6" color="primary">Paid:</Typography>
                                <Typography variant="h6" color="primary">{totalPaid.toFixed(2)} €</Typography>
                            </Box>
                             <Box display="flex" justifyContent="space-between" mt={1}>
                                <Typography variant="h6" color="error">Remaining:</Typography>
                                <Typography variant="h6" color="error">{remaining.toFixed(2)} €</Typography>
                            </Box>
                        </Box>
                    </Box>
          </Paper>
        </Grid>

        {/* Payments Side Panel */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Payments</Typography>
            
            <Box mb={2}>
                <Typography variant="body2" color="textSecondary">Total Paid:</Typography>
                <Typography variant="h5" color="success.main">{totalPaid.toFixed(2)} €</Typography>
                
                <Typography variant="body2" color="textSecondary" mt={1}>Remaining Due:</Typography>
                <Typography variant="h5" color={isFullyPaid ? 'text.secondary' : 'error.main'}>
                    {Math.max(0, remaining).toFixed(2)} €
                </Typography>
            </Box>

            <TableContainer sx={{ maxHeight: 300 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell align="right">Amount</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {payments.map((p) => (
                            <TableRow key={p.id}>
                                <TableCell>{p.datePaiement}</TableCell>
                                <TableCell>{p.type}</TableCell>
                                <TableCell align="right">{p.montant.toFixed(2)} €</TableCell>
                            </TableRow>
                        ))}
                         {payments.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3} align="center">No payments yet.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {!isFullyPaid && user?.role === 'ADMIN' && (
                 <Button 
                    variant="contained" 
                    fullWidth 
                    sx={{ mt: 2 }}
                    onClick={() => {
                        setNewPayment({ ...newPayment, montant: remaining });
                        setOpenPaymentDialog(true);
                    }}
                >
                    Add Payment
                </Button>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Payment Dialog */}
      <Dialog open={openPaymentDialog} onClose={() => setOpenPaymentDialog(false)}>
        <DialogTitle>Add Payment</DialogTitle>
        <DialogContent>
             <TextField
                margin="dense"
                label="Amount"
                type="number"
                fullWidth
                        value={newPayment.montant}
                        onChange={(e) => setNewPayment({ ...newPayment, montant: Number(e.target.value) })}
                    />
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Type</InputLabel>
                        <Select
                            value={newPayment.type}
                            label="Type"
                            onChange={(e) => setNewPayment({ ...newPayment, type: e.target.value as 'ESPECES' | 'CHEQUE' | 'VIREMENT' })}
                        >
                            <MenuItem value="ESPECES">Cash (Espèces)</MenuItem>
                            <MenuItem value="CHEQUE">Check (Chèque)</MenuItem>
                            <MenuItem value="VIREMENT">Bank Transfer (Virement)</MenuItem>
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        margin="normal"
                        label="Reference"
                        value={newPayment.reference}
                        onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
                    />
                     <TextField
                        fullWidth
                        margin="normal"
                        label="Date"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        value={newPayment.datePaiement}
                        onChange={(e) => setNewPayment({ ...newPayment, datePaiement: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPaymentDialog(false)}>Cancel</Button>
                    <Button onClick={handleAddPayment} variant="contained" color="primary">Add Payment</Button>
                </DialogActions>
      </Dialog>
    </Container>
  );
};

export default OrderDetail;
