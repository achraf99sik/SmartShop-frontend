import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Container, Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, MenuItem, Select, FormControl, InputLabel, TextField } from '@mui/material';
import type { RootState } from '../../store';
import { clearCart } from '../../store/slices/cartSlice';
import { orderService } from '../../services/order.service';
import { clientService } from '../../services/client.service';
import type { Client } from '../../types';

const CheckoutPage: React.FC = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items } = useSelector((state: RootState) => state.cart);
    const { user } = useSelector((state: RootState) => state.auth);

    const [clients, setClients] = useState<Client[]>([]);
    const [selectedClientId, setSelectedClientId] = useState<string | number>('');
    const [promoCode, setPromoCode] = useState('');
    const [loading, setLoading] = useState(false);

   
    useEffect(() => {
        if (user?.role === 'ADMIN') {
            const fetchClients = async () => {
                try {
                    const data = await clientService.getAllClients();
                    setClients(data);
                } catch (error) {
                    console.error("Failed to fetch clients", error);
                }
            };
            fetchClients();
        } else if (user?.role === 'CLIENT') {
             if (user?.id) {
                setSelectedClientId(user.id);
             }
        }
    }, [user]);

    const calculateTotalHT = () => {
        return items.reduce((total, item) => {
            const price = item.product?.prixHT || 0;
            return total + price * item.quantity;
        }, 0);
    };

    const totalHT = calculateTotalHT();
    const tva = totalHT * 0.20;
    const totalTTC = totalHT + tva;

    const handleConfirmOrder = async () => {
        if (!selectedClientId) {
            alert('Please select a client (or ensure you are logged in correctly).');
            return;
        }

        if (items.length === 0) {
            alert('Cart is empty.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                clientId: String(selectedClientId),
                promoCode,
                items: items.map(item => ({
                    productId: String(item.productId),
                    quantity: item.quantity
                }))
            };

            const order = await orderService.createOrder(payload);
            console.log("Order created", order);
            dispatch(clearCart());
            navigate(`/orders/${order.id}`);
        } catch (error) {
            console.error("Order creation failed", error);
            alert('Failed to create order.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="md">
            <Typography variant="h4" gutterBottom>
                Checkout
            </Typography>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>Cart Summary</Typography>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Product</TableCell>
                                <TableCell align="right">Price (HT)</TableCell>
                                <TableCell align="center">Quantity</TableCell>
                                <TableCell align="right">Total (HT)</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.map((item) => (
                                <TableRow key={item.productId}>
                                    <TableCell>{item.product?.nom || `Product ${item.productId}`}</TableCell>
                                    <TableCell align="right">{item.product?.prixHT.toFixed(2)} €</TableCell>
                                    <TableCell align="center">{item.quantity}</TableCell>
                                    <TableCell align="right">{((item.product?.prixHT || 0) * item.quantity).toFixed(2)} €</TableCell>
                                </TableRow>
                            ))}
                            {items.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} align="center">Your cart is empty.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
            
            <Box display="flex" justifyContent="space-between" mb={3}>
                <Paper sx={{ p: 3, width: '48%' }}>
                     <Typography variant="h6" gutterBottom>Details</Typography>
                     {user?.role === 'ADMIN' ? (
                        <FormControl fullWidth margin="normal">
                            <InputLabel id="client-select-label">Select Client</InputLabel>
                            <Select
                                labelId="client-select-label"
                                value={selectedClientId}
                                label="Select Client"
                                onChange={(e) => setSelectedClientId(e.target.value)}
                            >
                                {clients.map((client) => (
                                    <MenuItem key={client.id} value={client.id}>
                                        {client.nom} ({client.email})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                     ) : (
                         <Typography>Client ID: {selectedClientId || 'Loading...'}</Typography>
                     )}

                     <TextField 
                        fullWidth 
                        margin="normal"
                        label="Promo Code" 
                        value={promoCode} 
                        onChange={(e) => setPromoCode(e.target.value)} 
                    />
                </Paper>

                <Paper sx={{ p: 3, width: '48%' }}>
                    <Typography variant="h6" gutterBottom>Totals</Typography>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography>Total HT:</Typography>
                        <Typography>{totalHT.toFixed(2)} €</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography>TVA (20%):</Typography>
                        <Typography>{tva.toFixed(2)} €</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" mt={2}>
                        <Typography variant="h6">Total TTC:</Typography>
                        <Typography variant="h6" color="primary">{totalTTC.toFixed(2)} €</Typography>
                    </Box>

                    <Button 
                        variant="contained" 
                        color="success" 
                        fullWidth 
                        onClick={handleConfirmOrder} 
                        sx={{ mt: 3 }}
                        disabled={loading || items.length === 0}
                    >
                        {loading ? 'Processing...' : 'Confirm Order'}
                    </Button>
                </Paper>
            </Box>
        </Container>
    );
};

export default CheckoutPage;
