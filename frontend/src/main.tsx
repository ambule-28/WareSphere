import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { WarehouseProvider } from './context/WarehouseContext'
import ProtectedRoute from './components/ProtectedRoute'

import Dashboard from './pages/Dashboard'
import InventoryPage from './pages/Inventory'
import ReceivingPage from './pages/Receiving'
import OrdersPage from './pages/Orders'
import ScanCenter from './pages/ScanCenter'
import VoiceCenter from './pages/VoiceCenter'
import ShippingPage from './pages/Shipping'
import AuditLogsPage from './pages/AuditLogs'
import ReportsPage from './pages/Reports'
import ProductsPage from './pages/ProductsPage'
import SellersPage from './pages/SellersPage'
import WarehousesPage from './pages/WarehousesPage'
import UsersPage from './pages/UsersPage'
import SettingsPage from './pages/Settings'
import LoginPage from './pages/Login'
import SignupPage from './pages/Signup'
import ForgotPasswordPage from './pages/ForgotPassword'
import ResetPasswordPage from './pages/ResetPassword'

import './index.css'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WarehouseProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<SignupPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected Operational Routes */}
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/inventory" element={<ProtectedRoute><InventoryPage /></ProtectedRoute>} />
              <Route path="/receiving" element={<ProtectedRoute><ReceivingPage /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
              <Route path="/scan" element={<ProtectedRoute><ScanCenter /></ProtectedRoute>} />
              <Route path="/voice" element={<ProtectedRoute><VoiceCenter /></ProtectedRoute>} />
              <Route path="/shipping" element={<ProtectedRoute><ShippingPage /></ProtectedRoute>} />
              <Route path="/audit-logs" element={<ProtectedRoute><AuditLogsPage /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
              <Route path="/products" element={<ProtectedRoute><ProductsPage /></ProtectedRoute>} />
              <Route path="/sellers" element={<ProtectedRoute><SellersPage /></ProtectedRoute>} />
              <Route path="/warehouses" element={<ProtectedRoute><WarehousesPage /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="/ai-assistant" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </WarehouseProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
