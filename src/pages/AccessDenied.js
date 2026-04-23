import React from 'react';
import { Card, Typography, Button, Space } from 'antd';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text } = Typography;

const AccessDenied = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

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
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Title level={3} style={{ marginBottom: 0 }}>
            Access Denied
          </Title>
          <Text type="secondary">
            Your account{user?.username ? ` (${user.username})` : ''} is not
            authorized to access this portal. If you believe this is an error,
            please contact an administrator.
          </Text>
          <Button type="primary" onClick={handleLogout}>
            Sign out
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default AccessDenied;
