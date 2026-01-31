
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import LoginPage from './pages/auth/LoginPage';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoutes from './components/ProtectedRoutes';

import CheckoutPage from './pages/orders/CheckoutPage';
import OrderDetail from './pages/orders/OrderDetail';
import ProductListImpl from './pages/products/ProductList';

import OrderList from './pages/orders/OrderList';
import ClientList from './pages/clients/ClientList';
import ClientDetail from './pages/clients/ClientDetail';

const ProductList = ProductListImpl;

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Area */}
          <Route element={<ProtectedRoutes />}>
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<Navigate to="/products" replace />} />
              
              <Route path="products" element={<ProductList />} />
              <Route path="orders" element={<OrderList />} />
              <Route path="orders/:id" element={<OrderDetail />} />
              <Route path="checkout" element={<CheckoutPage />} />
              
              {/* Admin Only Routes - can be further protected if strictly needed in UI */}
              <Route path="clients" element={<ClientList />} />
              <Route path="clients/:id" element={<ClientDetail />} />

              {/* Admin Only Routes - can be further protected if strictly needed in UI */}
              <Route element={<ProtectedRoutes allowedRoles={['ADMIN']} />}>
                 {/* Admin specific routes if any later */}
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
