import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Spin, Card } from 'antd';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const { isAuthenticated, loading, login } = useAuth();
  const navigate = useNavigate();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        navigate('/');
      } else if (!hasRedirected.current) {
        hasRedirected.current = true;
        login();
      }
    }
  }, [loading, isAuthenticated, login, navigate]);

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
        <Spin size="large" tip="Redirecting to login..." />
      </Card>
    </div>
  );
};

export default Login;
