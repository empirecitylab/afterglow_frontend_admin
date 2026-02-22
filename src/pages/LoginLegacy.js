import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Space } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { showErrorModal, showInfoModal } from '../utils/errorHandler';
import authService from '../services/authService';

const { Title, Link } = Typography;

const LoginLegacy = () => {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const result = await login(values.username, values.password);
      if (result.success) {
        navigate('/');
      } else {
        showErrorModal(result.error, 'Login Failed');
      }
    } catch (error) {
      showErrorModal(error, 'Login Failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = () => {
    const resetUrl = authService.resetPassword();
    showInfoModal(
      <>
        To reset your password, please visit the Keycloak account management page:
        <br />
        <br />
        <a href={resetUrl} target="_blank" rel="noopener noreferrer">
          Reset Password
        </a>
      </>,
      'Password Reset'
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#f0f2f5',
      }}
    >
      <Card style={{ width: 400, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={3}>WELLCOM Admin</Title>
          </div>

          <Form name="login" onFinish={onFinish} autoComplete="off" layout="vertical">
            <Form.Item
              name="username"
              rules={[
                {
                  required: true,
                  message: 'Please input your username or email!',
                },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Username or Email"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                {
                  required: true,
                  message: 'Please input your password!',
                },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Password"
                size="large"
              />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} size="large" block>
                Sign In
              </Button>
            </Form.Item>

            <div style={{ textAlign: 'center' }}>
              <Link onClick={handlePasswordReset}>Forgot password?</Link>
            </div>
          </Form>
        </Space>
      </Card>
      <div style={{
        marginTop: '24px',
        textAlign: 'center',
        maxWidth: '400px',
        fontSize: '12px',
        color: '#8c8c8c',
        lineHeight: '1.5'
      }}>
        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
          © 2008-2026 Empire City Laboratories, Inc. All Rights Reserved.
          ECL and Empire City Laboratories are registered trademarks of Empire City Laboratories®, Inc.
        </Typography.Text>
      </div>
    </div>
  );
};

export default LoginLegacy;
