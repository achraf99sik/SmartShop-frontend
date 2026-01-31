import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import { Box, Button, Typography, Container, Paper, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AddIcon from '@mui/icons-material/Add';
import { clientService } from '../../services/client.service';
import type { Client } from '../../types';

import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

const ClientList: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const navigate = useNavigate();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [newClient, setNewClient] = useState({ nom: '', email: '' , userName: '', password: ''});

    const fetchClients = async () => {
        setLoading(true);
        try {
            const data = await clientService.getAllClients();
            setClients(data);
        } catch (error) {
            console.error("Failed to fetch clients", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const handleCreateClient = async () => {
        try {
            await clientService.createClient(newClient);
            setOpenDialog(false);
            setNewClient({ nom: '', email: '', userName: '', password: '' });
            fetchClients();
        } catch (error) {
            console.error("Failed to create client", error);
        }
    };

    const columns: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 90 },
        { field: 'nom', headerName: 'Name', width: 250 },
        { field: 'email', headerName: 'Email', width: 300 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 150,
            sortable: false,
            renderCell: (params: GridRenderCellParams<Client>) => (
                <Button 
                    startIcon={<VisibilityIcon />}
                    size="small"
                    onClick={() => navigate(`/clients/${params.row.id}`)}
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
                    Clients
                </Typography>
                {user?.role === 'ADMIN' && (
                    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenDialog(true)}>
                        New Client
                    </Button>
                )}
            </Box>
           
            <Paper sx={{ height: 600, width: '100%' }}>
                <DataGrid
                    rows={clients}
                    columns={columns}
                    loading={loading}
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 10 },
                        },
                    }}
                    pageSizeOptions={[10, 20]}
                    disableRowSelectionOnClick
                />
            </Paper>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Add New Client</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Name"
                        fullWidth
                        value={newClient.nom}
                        onChange={(e) => setNewClient({ ...newClient, nom: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Email"
                        type="email"
                        fullWidth
                        value={newClient.email}
                        onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Username"
                        fullWidth
                        value={newClient.userName}
                        onChange={(e) => setNewClient({ ...newClient, userName: e.target.value })}
                    />
                     <TextField
                        margin="dense"
                        label="Password"
                        type="password"
                        fullWidth
                        value={newClient.password}
                        onChange={(e) => setNewClient({ ...newClient, password: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleCreateClient} variant="contained">Create</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ClientList;
