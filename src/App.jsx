import { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './components/ui/ToastContainer';
import { initializeData } from './data/initialData';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';

// Componentes de protección
import PrivateRoute from './components/PrivateRoute';

// Páginas públicas
import {
  Home,
  Products,
  ProductDetailPage,
  CategoryPage,
  CategoriesPage,
  OffersPage,
  Cart,
  Checkout,
  OrderConfirmation,
  Login,
  AboutPage,
  ContactPage,
  ProfilePage,
  NotFound,
} from './pages/public';

// Páginas de administración
import {
  Dashboard,
  ProductsManager,
  CategoriesManager,
  OrdersManager,
  SalesManager,
  PurchasesManager,
  InventoryManager,
  SettingsManager,
} from './pages/admin';

function App() {
  // Inicializar datos de ejemplo al cargar la app
  useEffect(() => {
    initializeData();
  }, []);

  return (
    <StoreProvider>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            <HashRouter>
            <Routes>
              {/* Rutas Públicas */}
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <Home />
                  </PublicLayout>
                }
              />
              <Route
                path="/productos"
                element={
                  <PublicLayout>
                    <Products />
                  </PublicLayout>
                }
              />
              <Route
                path="/productos/:id"
                element={
                  <PublicLayout>
                    <ProductDetailPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/categorias"
                element={
                  <PublicLayout>
                    <CategoriesPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/categorias/:id"
                element={
                  <PublicLayout>
                    <CategoryPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/ofertas"
                element={
                  <PublicLayout>
                    <OffersPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/carrito"
                element={
                  <PublicLayout>
                    <Cart />
                  </PublicLayout>
                }
              />
              <Route
                path="/checkout"
                element={
                  <PublicLayout>
                    <Checkout />
                  </PublicLayout>
                }
              />
              <Route
                path="/pedido-confirmado/:id"
                element={
                  <PublicLayout>
                    <OrderConfirmation />
                  </PublicLayout>
                }
              />
              <Route
                path="/login"
                element={
                  <PublicLayout>
                    <Login />
                  </PublicLayout>
                }
              />
              <Route
                path="/nosotros"
                element={
                  <PublicLayout>
                    <AboutPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/contacto"
                element={
                  <PublicLayout>
                    <ContactPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/perfil"
                element={
                  <PublicLayout>
                    <ProfilePage />
                  </PublicLayout>
                }
              />

              {/* Rutas de Administración (Protegidas) */}
              <Route
                path="/admin"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <Dashboard />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/productos"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <ProductsManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/categorias"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <CategoriesManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/pedidos"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <OrdersManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/pedidos/:id"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <OrdersManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/ventas"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <SalesManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/compras"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <PurchasesManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/inventario"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <InventoryManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/configuracion"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <SettingsManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/productos/:id"
                element={
                  <PrivateRoute>
                    <AdminLayout>
                      <ProductsManager />
                    </AdminLayout>
                  </PrivateRoute>
                }
              />

              {/* Página 404 */}
              <Route
                path="*"
                element={
                  <PublicLayout>
                    <NotFound />
                  </PublicLayout>
                }
              />
            </Routes>
          </HashRouter>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
    </StoreProvider>
  );
}

export default App;
