import { lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './context/AuthProvider.jsx'
import { CartProvider } from './context/CartProvider.jsx'
import { FavouritesProvider } from './features/favourites/FavouritesProvider.jsx'
import Favourites from './features/favourites/Favourites.jsx'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RoleRoute from './components/RoleRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import VendorPage from './pages/VendorPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import CartPage from './pages/CartPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import BecomeVendorPage from './pages/BecomeVendorPage.jsx'

const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'))
const SeedPage = lazy(() => import('./pages/SeedPage.jsx'))

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavouritesProvider>
          <CartProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="vendor/:id" element={<VendorPage />} />
                <Route path="favourites" element={<Favourites />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                {/* Everything inside ProtectedRoute needs a signed-in user */}
                <Route element={<ProtectedRoute />}>
                  <Route path="cart" element={<CartPage />} />
                  <Route path="orders" element={<OrdersPage />} />
                  <Route path="become-vendor" element={<BecomeVendorPage />} />
                </Route>
                <Route element={<RoleRoute roles={['vendor']} />}>
                  <Route path="dashboard" element={<DashboardPage />} />
                </Route>
                <Route element={<RoleRoute roles={['admin']} />}>
                  <Route path="admin" element={<AdminPage />} />
                </Route>
                {import.meta.env.DEV && (
                  <Route element={<RoleRoute roles={['admin']} />}>
                    <Route path="seed" element={<SeedPage />} />
                  </Route>
                )}
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </CartProvider>
        </FavouritesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
