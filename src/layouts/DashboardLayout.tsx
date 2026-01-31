import React from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { logoutUser } from '../store/slices/authSlice';
import {
  AppBar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import PeopleIcon from '@mui/icons-material/People';
import ReceiptIcon from '@mui/icons-material/Receipt';
import LogoutIcon from '@mui/icons-material/Logout';
import StoreIcon from '@mui/icons-material/Store';
import Badge from '@mui/material/Badge';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const drawerWidth = 240;

const DashboardLayout: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = React.useState(false);
  
    const handleDrawerToggle = () => {
      setMobileOpen(!mobileOpen);
    };
  
    const handleLogout = async () => {
        await dispatch(logoutUser());
        navigate('/login');
    };
  
    const drawer = (
      <div>
        <Toolbar>
            <Typography variant="h6" noWrap component="div">
                SmartShop
            </Typography>
        </Toolbar>
        <Divider />
        <List>
          {/* Admin Links */}
          {user?.role === 'ADMIN' && (
            <>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/clients">
                    <ListItemIcon><PeopleIcon /></ListItemIcon>
                    <ListItemText primary="Clients" />
                    </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/products">
                    <ListItemIcon><StoreIcon /></ListItemIcon>
                    <ListItemText primary="Products" />
                    </ListItemButton>
                </ListItem>
                 <ListItem disablePadding>
                    <ListItemButton component={Link} to="/orders">
                    <ListItemIcon><ReceiptIcon /></ListItemIcon>
                    <ListItemText primary="Orders" />
                    </ListItemButton>
                </ListItem>
            </>
          )}

          {/* Client Links */}
          {user?.role === 'CLIENT' && (
            <>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/clients">
                    <ListItemIcon><PeopleIcon /></ListItemIcon>
                    <ListItemText primary="Clients" />
                    </ListItemButton>
                </ListItem>
                <ListItem disablePadding>
                    <ListItemButton component={Link} to="/products">
                    <ListItemIcon><StoreIcon /></ListItemIcon>
                    <ListItemText primary="Marketplace" />
                    </ListItemButton>
                </ListItem>
                 <ListItem disablePadding>
                    <ListItemButton component={Link} to="/orders">
                    <ListItemIcon><ReceiptIcon /></ListItemIcon>
                    <ListItemText primary="My Orders" />
                    </ListItemButton>
                </ListItem>
            </>
          )}
        </List>
        <Divider />
        <List>
             <ListItem disablePadding>
                <ListItemButton onClick={handleLogout}>
                <ListItemIcon><LogoutIcon /></ListItemIcon>
                <ListItemText primary="Logout" />
                </ListItemButton>
            </ListItem>
        </List>
      </div>
    );
  
    return (
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar
          position="fixed"
          sx={{
            width: { sm: `calc(100% - ${drawerWidth}px)` },
            ml: { sm: `${drawerWidth}px` },
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { sm: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
              Dashboard - {user?.role}
            </Typography>
            {user?.role === 'ADMIN' && (
                <IconButton color="inherit" component={Link} to="/checkout">
                    <Badge badgeContent={useSelector((state: RootState) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0))} color="error">
                        <ShoppingCartIcon />
                    </Badge>
                </IconButton>
            )}
          </Toolbar>
        </AppBar>
        <Box
          component="nav"
          sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
          aria-label="mailbox folders"
        >
          {/* The implementation can be swapped with js to avoid SEO duplication of links. */}
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{
              keepMounted: true,
            }}
            sx={{
              display: { xs: 'block', sm: 'none' },
              '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
            }}
          >
            {drawer}
          </Drawer>
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', sm: 'block' },
              '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
            }}
            open
          >
            {drawer}
          </Drawer>
        </Box>
        <Box
          component="main"
          sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` } }}
        >
          <Toolbar />
          <Outlet />
        </Box>
      </Box>
    );
  }

export default DashboardLayout;
