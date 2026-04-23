import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, Spin, Card, Typography, Button } from 'antd';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { setupAxiosInterceptors } from './utils/axiosInterceptor';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import LoginLegacy from './pages/LoginLegacy';
import Dashboard from './pages/Dashboard';
import UserProfile from './pages/UserProfile';
import AccessDenied from './pages/AccessDenied';
import './App.css';

const { Title, Text } = Typography;

const AppRoutes = () => {
  const { logout, loading, initError } = useAuth();

  useEffect(() => {
    setupAxiosInterceptors(logout);
  }, [logout]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          background: '#f0f2f5',
        }}
      >
        <Card style={{ textAlign: 'center', minWidth: '300px' }}>
          <Spin size="large" tip="Initializing authentication...">
            <div style={{ padding: '50px' }} />
          </Spin>
        </Card>
      </div>
    );
  }

  if (initError) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          background: '#f0f2f5',
        }}
      >
        <Card style={{ textAlign: 'center', maxWidth: '500px' }}>
          <Title level={3}>Authentication Error</Title>
          <Text type="secondary">
            Failed to initialize authentication system. Please refresh the page or
            contact support if the problem persists.
          </Text>
          <br />
          <br />
          <Button type="primary" onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/login-legacy" element={<LoginLegacy />} />
      <Route path="/access-denied" element={<AccessDenied />} />
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <div>
              <Navbar />
              <Dashboard />
            </div>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <div>
              <Navbar />
              <UserProfile />
            </div>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#2FB394',
          colorBgLayout: '#F3F3F4',
        },
        components: {
          Menu: {
            itemSelectedBg: '#2FB394',
            itemSelectedColor: '#ffffff',
          },
        },
      }}
    >
      <Router>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </Router>
    </ConfigProvider>
  );
}

export default App;
