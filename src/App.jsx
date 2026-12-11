import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useApp } from './hooks/useApp';
import { ROLES } from './utils/constants';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import NotificationsPage from './pages/NotificationsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import CompanyProfilePage from './pages/CompanyProfilePage';
import SettingsPage from './pages/SettingsPage';

function AdminOnlyRoute({ children }) {
  const { currentRole } = useApp();
  if (currentRole !== ROLES.ADMIN) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function DistributorOnlyRoute({ children }) {
  const { currentRole } = useApp();
  if (currentRole !== ROLES.DISTRIBUTOR) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route
              path="/checkout"
              element={
                <DistributorOnlyRoute>
                  <CheckoutPage />
                </DistributorOnlyRoute>
              }
            />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route
              path="/analytics"
              element={
                <AdminOnlyRoute>
                  <AnalyticsPage />
                </AdminOnlyRoute>
              }
            />
            <Route
              path="/company-profile"
              element={
                <AdminOnlyRoute>
                  <CompanyProfilePage />
                </AdminOnlyRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <AdminOnlyRoute>
                  <SettingsPage />
                </AdminOnlyRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AppProvider>
  );
}
