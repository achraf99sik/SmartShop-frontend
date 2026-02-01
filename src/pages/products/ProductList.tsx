import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import { Box, Button, Typography, Container, Paper, IconButton, TextField, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import AddIcon from '@mui/icons-material/Add';
import type { RootState } from '../../store';
import { productService } from '../../services/product.service';
import type { Product } from '../../types';
import { addToCart } from '../../store/slices/cartSlice';

const ProductList: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    
   
    const [openDialog, setOpenDialog] = useState(false);
    const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({ nom: '', prixHT: 0, stock: 0 });
    const [isEdit, setIsEdit] = useState(false);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await productService.getAllProducts();
            setProducts(data);
        } catch (error) {
            console.error("Failed to fetch products", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

   
    const handleOpenAdd = () => {
        setIsEdit(false);
        setCurrentProduct({ nom: '', prixHT: 0, stock: 0 });
        setOpenDialog(true);
    };

    const handleOpenEdit = (product: Product) => {
        setIsEdit(true);
        setCurrentProduct(product);
        setOpenDialog(true);
    };

    const handleDelete = async (id: string | number) => {
        try {
            await productService.deleteProduct(String(id));
            fetchProducts();
        } catch (error) {
            console.error("Failed to delete product", error);
        }
    };

    const handleSaveProduct = async () => {
        try {
            if (isEdit && currentProduct.id) {
                await productService.updateProduct(currentProduct.id, currentProduct);
            } else {
                 await productService.createProduct(currentProduct as Product);
            }
            setOpenDialog(false);
            fetchProducts();
        } catch (error) {
            console.error("Save failed", error);
        }
    };

   
    const handleAddToCart = (product: Product) => {
        dispatch(addToCart({ product, quantity: 1 }));
       
    };

    const columns: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 70 },
        { field: 'nom', headerName: 'Product Name', width: 200 },
        { field: 'prixHT', headerName: 'Price (HT)', width: 130, type: 'number' },
        { field: 'stock', headerName: 'Stock', width: 100, type: 'number' },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 200,
            sortable: false,
            renderCell: (params: GridRenderCellParams<Product>) => {
                const product = params.row;
                if (user?.role === 'ADMIN') {
                    return (
                        <>
                            <IconButton color="primary" onClick={() => handleOpenEdit(product)}>
                                <EditIcon />
                            </IconButton>
                            <IconButton color="error" onClick={() => handleDelete(product.id)}>
                                <DeleteIcon />
                            </IconButton>
                             <IconButton color="secondary" onClick={() => handleAddToCart(product)}>
                                <AddShoppingCartIcon />
                            </IconButton>
                        </>
                    );
                }
                return null;
            },
        },
    ];

    return (
        <Container>
            <Box display="flex" justifyContent="space-between" alignItems="center" my={2}>
                 <Typography variant="h4" gutterBottom>
                    Products
                </Typography>
                {user?.role === 'ADMIN' && (
                     <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenAdd}>
                        Add Product
                    </Button>
                )}
            </Box>
           
            <Paper sx={{ height: 400, width: '100%' }}>
                <DataGrid
                    rows={products}
                    columns={columns}
                    loading={loading}
                    
                    initialState={{
                        pagination: {
                            paginationModel: { page: 0, pageSize: 5 },
                        },
                    }}
                    pageSizeOptions={[5, 10]}
                    disableRowSelectionOnClick
                />
            </Paper>

            {/* Admin Dialog */}
             <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>{isEdit ? 'Edit Product' : 'New Product'}</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Product Name"
                        fullWidth
                        value={currentProduct.nom}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, nom: e.target.value })}
                    />
                    <TextField
                        margin="dense"
                        label="Price (HT)"
                        type="number"
                        fullWidth
                        value={currentProduct.prixHT}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, prixHT: parseFloat(e.target.value) })}
                    />
                     <TextField
                        margin="dense"
                        label="Stock"
                        type="number"
                        fullWidth
                        value={currentProduct.stock}
                        onChange={(e) => setCurrentProduct({ ...currentProduct, stock: parseInt(e.target.value) })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleSaveProduct} variant="contained">Save</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default ProductList;
