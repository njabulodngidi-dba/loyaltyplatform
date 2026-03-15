import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CompanyProvider } from './contexts/CompanyContext';
import { Toaster } from './components/ui/sonner';

import PlatformAdminLogin from './pages/platform-admin/Login';
import PlatformAdminDashboard from './pages/platform-admin/Dashboard';
import PlatformAdminCompanies from './pages/platform-admin/Companies';
import PlatformAdminCompanyNew from './pages/platform-admin/CompanyNew';

import CompanyAdminLogin from './pages/company-admin/Login';
import CompanyAdminDashboard from './pages/company-admin/Dashboard';
import CompanyAdminCustomers from './pages/company-admin/Customers';
import CompanyAdminVisits from './pages/company-admin/Visits';
import CompanyAdminSettings from './pages/company-admin/Settings';

import CustomerLogin from './pages/customer/Login';
import CustomerCard from './pages/customer/Card';
import CustomerHistory from './pages/customer/History';
import CustomerRewards from './pages/customer/Rewards';
import TestLogin from './pages/TestLogin';

const ProtectedRoute = ({ children, allowedRoles, loginPath = "/login" }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to={loginPath} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <CompanyProvider>
      <Routes>
        {/* Test Login Route */}
        <Route path="/test-login" element={<TestLogin />} />
        
        {/* Platform Admin Routes */}
        <Route path="/admin/login" element={<PlatformAdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['platform_admin']} loginPath="/admin/login">
              <PlatformAdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/companies"
          element={
            <ProtectedRoute allowedRoles={['platform_admin']} loginPath="/admin/login">
              <PlatformAdminCompanies />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/companies/new"
          element={
            <ProtectedRoute allowedRoles={['platform_admin']} loginPath="/admin/login">
              <PlatformAdminCompanyNew />
            </ProtectedRoute>
          }
        />

        {/* Company Admin Routes */}
        <Route path="/company/login" element={<CompanyAdminLogin />} />
        <Route
          path="/company/dashboard"
          element={
            <ProtectedRoute allowedRoles={['company_admin']} loginPath="/company/login">
              <CompanyAdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/customers"
          element={
            <ProtectedRoute allowedRoles={['company_admin']} loginPath="/company/login">
              <CompanyAdminCustomers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/visits"
          element={
            <ProtectedRoute allowedRoles={['company_admin']} loginPath="/company/login">
              <CompanyAdminVisits />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/settings"
          element={
            <ProtectedRoute allowedRoles={['company_admin']} loginPath="/company/login">
              <CompanyAdminSettings />
            </ProtectedRoute>
          }
        />

        {/* Customer Routes */}
        <Route path="/login" element={<CustomerLogin />} />
        <Route
          path="/card"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerCard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rewards"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerRewards />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route
          path="/"
          element={
            user?.role === 'platform_admin' ? (
              <Navigate to="/admin/dashboard" replace />
            ) : user?.role === 'company_admin' ? (
              <Navigate to="/company/dashboard" replace />
            ) : user?.role === 'customer' ? (
              <Navigate to="/card" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
      <Toaster position="top-right" richColors />
    </CompanyProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;