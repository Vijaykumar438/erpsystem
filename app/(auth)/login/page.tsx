'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Form, Input, Button, Checkbox, message, Modal } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/lib/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otpForm] = Form.useForm();
  const [email, setEmail] = useState('');
  const [otpTimer, setOtpTimer] = useState(180); // 3 minutes
  const [otpAttempts, setOtpAttempts] = useState(0);
  
  const { login, verifyOtp, checkSession, session } = useAuthStore();

  useEffect(() => {
    // Wait a bit for session to load from localStorage (Zustand persist)
    const timer = setTimeout(() => {
      if (checkSession()) {
        // Redirect to stored path or default to dashboard
        const redirectPath = sessionStorage.getItem('redirectAfterLogin') || '/dashboard';
        sessionStorage.removeItem('redirectAfterLogin');
        router.push(redirectPath);
      }
    }, 100); // Small delay to allow Zustand to hydrate from localStorage

    return () => clearTimeout(timer);
  }, [session, router, checkSession]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpModalVisible && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpModalVisible, otpTimer]);

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      const success = await login(values.email, values.password);
      
      if (success) {
        setEmail(values.email);
        setOtpModalVisible(true);
        setOtpTimer(180);
        setOtpAttempts(0);
        message.success('OTP sent to your email');
      } else {
        message.error('Invalid email or password');
      }
    } catch (error) {
      message.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (values: { otp: string }) => {
    if (otpAttempts >= 3) {
      message.error('Too many failed attempts. Please contact support@wondersys.com');
      return;
    }

    setLoading(true);
    try {
      const success = await verifyOtp(email, values.otp);
      
      if (success) {
        message.success('Login successful!');
        setOtpModalVisible(false);
        // Redirect to stored path or default to dashboard
        const redirectPath = sessionStorage.getItem('redirectAfterLogin') || '/dashboard';
        sessionStorage.removeItem('redirectAfterLogin');
        router.push(redirectPath);
      } else {
        const newAttempts = otpAttempts + 1;
        setOtpAttempts(newAttempts);
        
        if (newAttempts >= 3) {
          message.error('Too many failed attempts. Please contact support@wondersys.com');
          setOtpModalVisible(false);
        } else {
          message.error(`Invalid code. ${3 - newAttempts} attempts remaining.`);
        }
      }
    } catch (error) {
      message.error('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = () => {
    setOtpTimer(180);
    setOtpAttempts(0);
    message.success('New code sent to your email');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="bg-white rounded-2xl shadow-2xl p-12 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center items-center mb-4">
            <Image 
              src="/logo.png" 
              alt="Wondersys Logo" 
              width={200} 
              height={39}
              priority
              className="object-contain mx-auto"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Wondersys ERP</h1>
          <p className="text-gray-600">Digital Factory ERP System</p>
        </div>

        <Form
          form={form}
          name="login"
          onFinish={handleLogin}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Please enter a valid email address' },
            ]}
          >
            <Input
              prefix={<UserOutlined className="text-gray-400" />}
              placeholder="Email Address"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Password is required' },
              { min: 6, message: 'Password must be at least 6 characters' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-gray-400" />}
              placeholder="Password"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <div className="flex justify-between items-center">
              <Checkbox>Remember me</Checkbox>
              <span className="text-gray-500 text-sm">
                Forgot Password? Contact your administrator
              </span>
            </div>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="h-12 text-lg font-semibold"
            >
              Login
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center text-sm text-gray-500 mt-6">
          Need help? Contact:{' '}
          <a href="mailto:support@wondersys.com" className="text-blue-600">
            support@wondersys.com
          </a>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-xs text-gray-600 font-semibold mb-2">Demo Credentials:</p>
          <p className="text-xs text-gray-600">
            Super Admin: superadmin@wondersys.com / Wonder@123
          </p>
          <p className="text-xs text-gray-600">
            Tenant Admin: admin@acmeplastics.com / Acme@123
          </p>
          <p className="text-xs text-gray-600 mt-1">OTP: 123456</p>
        </div>
      </div>

      {/* OTP Verification Modal */}
      <Modal
        title={
          <div className="text-center">
            <div className="text-2xl mb-2">🔒</div>
            <h3 className="text-xl font-semibold">Two-Factor Authentication</h3>
          </div>
        }
        open={otpModalVisible}
        onCancel={() => setOtpModalVisible(false)}
        footer={null}
        width={400}
        centered
      >
        <div className="text-center mb-6">
          <p className="text-gray-600">
            Enter the 6-digit code sent to
          </p>
          <p className="font-semibold text-gray-800">{email}</p>
        </div>

        <Form
          form={otpForm}
          onFinish={handleOtpVerify}
          layout="vertical"
        >
          <Form.Item
            name="otp"
            rules={[
              { required: true, message: 'Please enter OTP' },
              { len: 6, message: 'OTP must be 6 digits' },
              { pattern: /^\d+$/, message: 'OTP must contain only numbers' },
            ]}
          >
            <Input
              placeholder="Enter 6-digit code"
              maxLength={6}
              size="large"
              className="text-center text-2xl tracking-widest"
              autoComplete="off"
            />
          </Form.Item>

          <div className="text-center mb-4">
            <p className="text-sm text-gray-600">
              Code expires in:{' '}
              <span className={`font-semibold ${otpTimer < 60 ? 'text-red-500' : 'text-gray-800'}`}>
                {formatTime(otpTimer)}
              </span>
            </p>
          </div>

          <div className="text-center mb-6">
            {otpTimer > 0 ? (
              <button
                type="button"
                onClick={handleResendOtp}
                className="text-sm text-blue-600 hover:text-blue-700 disabled:text-gray-400"
                disabled={otpTimer > 150}
              >
                Didn&apos;t receive? Resend Code
              </button>
            ) : (
              <p className="text-sm text-red-500">Code has expired. Please request a new code.</p>
            )}
          </div>

          <div className="flex gap-3">
            <Button onClick={() => setOtpModalVisible(false)} block>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Verify
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

