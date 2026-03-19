import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import CalendarPage from './pages/CalendarPage';
import MembersPage from './pages/MembersPage';
import DashboardPage from './pages/DashboardPage';

const AppLayout = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return (
    <>
      {isAuthenticated && <Navbar />}
      {children}
    </>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/members"  element={<ProtectedRoute><MembersPage /></ProtectedRoute>} />
            <Route path="/"         element={<Navigate to="/calendar" replace />} />
            <Route path="*"         element={<Navigate to="/calendar" replace />} />
          </Routes>
        </AppLayout>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e2536',
              color: '#f1f5f9',
              border: '1px solid #2d3748',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#14b8a6', secondary: '#1e2536' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#1e2536' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
