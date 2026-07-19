import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import PageTransition from './components/PageTransition';
import { AnimatePresence } from 'framer-motion';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ProviderDashboard = lazy(() => import('./pages/ProviderDashboard'));
const ProviderBookingManagement = lazy(() => import('./pages/ProviderBookingManagement'));
const MyAppointments = lazy(() => import('./pages/MyAppointments'));
const Profile = lazy(() => import('./pages/Profile'));
const ServiceDetails = lazy(() => import('./pages/ServiceDetails'));
const BookAppointment = lazy(() => import('./pages/BookAppointment'));

function RouteShell() {
  const location = useLocation();

  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-2 border-white/20 border-t-primary-500 animate-spin" />
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-500/20 to-fuchsia-500/20 blur-xl" />
          </div>
        </div>
      }
    >
      <AnimatePresence mode="wait">
        <div key={location.pathname}>
          <PageTransition>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route
                path="/customer-dashboard"
                element={
                  <ProtectedRoute role="customer">
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider-dashboard"
                element={
                  <ProtectedRoute role="provider">
                    <ProviderDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider-bookings"
                element={
                  <ProtectedRoute role="provider">
                    <ProviderBookingManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/appointments"
                element={
                  <ProtectedRoute>
                    <MyAppointments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute role="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/service/:id" element={<ServiceDetails />} />
              <Route
                path="/booking/:serviceId"
                element={
                  <ProtectedRoute role="customer">
                    <BookAppointment />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </PageTransition>
        </div>
      </AnimatePresence>
    </Suspense>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-slate-50 dark:bg-[#070A14] text-slate-900 dark:text-slate-100 transition-colors duration-200">
            <Navbar />
            <main className="relative">
              <RouteShell />
            </main>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
