import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import { Box, Typography, Container, Paper, Grid, Chip, Button } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { clientService } from '../../services/client.service';
import type { Client, Order } from '../../types';

const ClientDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [client, setClient] = useState<Client | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const [clientData, ordersData] = await Promise.all([
                    clientService.getClientById(id),
                    clientService.getClientOrders(id)
                ]);
                setClient(clientData);
                setOrders(ordersData);
            } catch (error) {
                console.error("Failed to fetch client details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const orderColumns: GridColDef[] = [
        { field: 'id', headerName: 'Order ID', width: 90 },
        { 
            field: 'dateCommande', 
            headerName: 'Date', 
            width: 150,
            valueFormatter: (value) => value ? new Date(value).toLocaleDateString() : ''
        },
        { 
            field: 'statut', 
            headerName: 'Status', 
            width: 130,
            renderCell: (params: GridRenderCellParams<Order>) => {
                const status = params.value as string;
                let color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' = 'default';
                if (status === 'CONFIRMEE') color = 'success';
                else if (status === 'ANNULEE') color = 'error';
                else if (status === 'EN_ATTENTE') color = 'warning';
                return <Chip label={status} color={color} size="small" />;
            }
        },
        { 
            field: 'montantTotalTTC', 
            headerName: 'Total', 
            width: 120, 
            type: 'number',
            valueFormatter: (value) => `${Number(value).toFixed(2)} €`
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 150,
            sortable: false,
            renderCell: (params: GridRenderCellParams<Order>) => (
                 <Button 
                    startIcon={<VisibilityIcon />}
                    size="small"
                    onClick={() => navigate(`/orders/${params.row.id}`)}
                >
                    View Order
                </Button>
            ),
        },
    ];

    if (loading) return <div>Loading...</div>;
    if (!client) return <div>Client not found</div>;

    return (
        <Container maxWidth="lg">
             <Box mb={4} mt={2}>
                <Typography variant="h4" gutterBottom>Client Details</Typography>
                <Paper sx={{ p: 3 }}>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography variant="subtitle2" color="textSecondary">Client Name</Typography>
                            <Typography variant="h6">{client.nom}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography variant="subtitle2" color="textSecondary">Email</Typography>
                            <Typography variant="h6">{client.email}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                             <Typography variant="subtitle2" color="textSecondary">Client ID</Typography>
                             <Typography variant="body1">{client.id}</Typography>
                        </Grid>
                    </Grid>
                </Paper>
            </Box>

            <Box>
                <Typography variant="h5" gutterBottom>Order History</Typography>
                <Paper sx={{ height: 400, width: '100%' }}>
                    <DataGrid
                        rows={orders}
                        columns={orderColumns}
                        initialState={{
                            pagination: { paginationModel: { page: 0, pageSize: 5 } },
                            sorting: { sortModel: [{ field: 'dateCommande', sort: 'desc' }] },
                        }}
                        pageSizeOptions={[5, 10]}
                        disableRowSelectionOnClick
                    />
                </Paper>
            </Box>
        </Container>
    );
};

export default ClientDetail;
