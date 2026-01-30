import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import { Box, Button, Typography, Container, Paper, Chip } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { orderService } from '../../services/order.service';
import type { Order } from '../../types';

const OrderList: React.FC = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await orderService.getAllOrders();
            setOrders(data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const columns: GridColDef[] = [
        {
            field: 'dateCommande',
            headerName: 'Date',
            width: 180,
            valueFormatter: (value) => value ? new Date(value).toLocaleDateString() : ''
        },
        { field: 'clientId', headerName: 'Client ID', width: 100 },
        {
            field: 'status',
            headerName: 'Status',
            width: 150,
            renderCell: (params: GridRenderCellParams<Order>) => (
                <Chip
                    label={params.row.status}
                    color={params.row.status === 'CONFIRMEE' ? 'success' : params.row.status === 'ANNULEE' ? 'error' : 'warning'}
                    size="small"
                />
            )
        },
        {
            field: 'totalTTC',
            headerName: 'Total',
            width: 130,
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
                    View
                </Button>
            ),
        },
    ];

    return (
        <Container>
            <Box display="flex" justifyContent="space-between" alignItems="center" my={2}>
                 <Typography variant="h4" gutterBottom>
                    Orders
                </Typography>
            </Box>
           
            <Paper sx={{ height: 600, width: '100%' }}>
                <DataGrid
                    rows={orders}
                    columns={columns}
                    loading={loading}
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 10 },
                        },
                        sorting: {
                            sortModel: [{ field: 'dateCommande', sort: 'desc' }],
                        },
                    }}
                    pageSizeOptions={[10, 20]}
                    disableRowSelectionOnClick
                />
            </Paper>
        </Container>
    );
};

export default OrderList;
