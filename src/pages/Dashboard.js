import React from 'react';
import { Typography, Card, Space } from 'antd';
import { useAuth } from '../contexts/AuthContext';

const { Title } = Typography;

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Title level={4}>Welcome, {user?.name || user?.username}</Title>
        </Space>
      </Card>
    </div>
  );
};

export default Dashboard;
