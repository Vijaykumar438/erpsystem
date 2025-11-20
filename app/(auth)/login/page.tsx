'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Form, Input, Button, message, Modal } from 'antd';
import { 
  UserOutlined, 
  LockOutlined,
  ShoppingCartOutlined,
  ToolOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  LineChartOutlined,
  SearchOutlined,
  SafetyOutlined,
  RocketOutlined,
  BookOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  GlobalOutlined,
  DatabaseOutlined,
  CloudOutlined,
  CheckOutlined,
  ArrowRightOutlined,
  ExperimentOutlined,
  TrophyOutlined,
  PlayCircleOutlined,
  BulbOutlined
} from '@ant-design/icons';
import { useAuthStore } from '@/lib/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otpForm] = Form.useForm();
  const [email, setEmail] = useState('');
  const [otpTimer, setOtpTimer] = useState(180);
  const [otpAttempts, setOtpAttempts] = useState(0);
  
  const { login, verifyOtp, checkSession, session } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (checkSession()) {
        const redirectPath = sessionStorage.getItem('redirectAfterLogin') || '/dashboard';
        sessionStorage.removeItem('redirectAfterLogin');
        router.push(redirectPath);
      }
    }, 100);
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

  const learningFeatures = [
    {
      icon: <ExperimentOutlined className="text-4xl" />,
      title: 'Hands-On Learning',
      description: 'Practice real-world ERP operations in a safe, simulated environment. Learn by doing, not just reading.',
      gradient: 'from-blue-500 to-cyan-500',
      color: 'blue'
    },
    {
      icon: <ShoppingCartOutlined className="text-4xl" />,
      title: 'Order Management',
      description: 'Master the complete order-to-cash cycle from customer orders to delivery and invoicing.',
      gradient: 'from-purple-500 to-pink-500',
      color: 'purple'
    },
    {
      icon: <ToolOutlined className="text-4xl" />,
      title: 'Production Control',
      description: 'Understand production planning, material requirements, and real-time operations tracking.',
      gradient: 'from-green-500 to-emerald-500',
      color: 'green'
    },
    {
      icon: <InboxOutlined className="text-4xl" />,
      title: 'Inventory Management',
      description: 'Learn inventory optimization, reorder calculations, and BOM management principles.',
      gradient: 'from-orange-500 to-red-500',
      color: 'orange'
    },
    {
      icon: <CheckCircleOutlined className="text-4xl" />,
      title: 'Quality Assurance',
      description: 'Explore SPC monitoring, OEE calculations, and quality control processes used in industry.',
      gradient: 'from-indigo-500 to-blue-500',
      color: 'indigo'
    },
    {
      icon: <LineChartOutlined className="text-4xl" />,
      title: 'Data Analytics',
      description: 'Analyze production metrics, quality trends, and inventory reports to make data-driven decisions.',
      gradient: 'from-pink-500 to-rose-500',
      color: 'pink'
    }
  ];

  const learningOutcomes = [
    { icon: <TrophyOutlined />, text: 'Industry-Ready Skills' },
    { icon: <BulbOutlined />, text: 'Practical Experience' },
    { icon: <BookOutlined />, text: 'Comprehensive Understanding' },
    { icon: <TeamOutlined />, text: 'Collaborative Learning' },
    { icon: <ClockCircleOutlined />, text: 'Self-Paced Learning' },
    { icon: <BookOutlined />, text: 'Career Advancement' }
  ];

  return (
    <div className="min-h-screen flex bg-white overflow-hidden">
      {/* Left Side - Scrollable Educational Content */}
      <div className="hidden lg:flex lg:w-[60%] bg-gradient-to-br from-indigo-50 via-white to-blue-50 overflow-y-auto h-screen">
        <div className="w-full p-16 space-y-20">
          {/* Hero Section */}
          <div>
            <div className="mb-10">
              <Image 
                src="/logo.png" 
                alt="Wondersys Logo" 
                width={240} 
                height={47}
                priority
                className="object-contain"
              />
            </div>
            
            <div className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 border border-indigo-200 rounded-full text-indigo-700 text-sm font-semibold">
                <BookOutlined /> Educational ERP Simulator
              </span>
            </div>

            <h1 className="text-6xl font-extrabold mb-6 leading-tight text-gray-900">
              Master ERP Systems
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Through Real-World Practice
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl">
              Learn enterprise resource planning through hands-on experience. 
              Practice real manufacturing operations, from order management to quality control, 
              in a safe, guided environment designed for students.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center">
                  <ExperimentOutlined className="text-white text-xl" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Hands-On Simulation</div>
                  <div className="text-sm text-gray-600">Real-world scenarios</div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                  <BookOutlined className="text-white text-xl" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Comprehensive Learning</div>
                  <div className="text-sm text-gray-600">All ERP modules covered</div>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                  <TrophyOutlined className="text-white text-xl" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Industry Skills</div>
                  <div className="text-sm text-gray-600">Career-ready knowledge</div>
                </div>
              </div>
            </div>
          </div>

          {/* Learning Features Grid */}
          <div>
            <div className="mb-12">
              <h2 className="text-5xl font-bold text-gray-900 mb-4">What You'll Learn</h2>
              <p className="text-xl text-gray-600">
                Comprehensive ERP modules designed for educational excellence
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              {learningFeatures.map((feature, index) => (
                <div
                  key={index}
                  className="group relative bg-white rounded-2xl p-6 border-2 border-gray-100 hover:border-indigo-200 transition-all duration-300 hover:shadow-xl"
                >
                  <div className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${feature.gradient} mb-4 text-white shadow-lg`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-gray-900 font-bold text-xl mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-50/0 to-blue-50/0 group-hover:from-indigo-50/50 group-hover:to-blue-50/50 transition-all duration-300 pointer-events-none" />
                </div>
              ))}
            </div>
          </div>

          {/* Learning Journey */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-3xl p-10 border-2 border-indigo-100">
            <div className="flex items-center gap-3 mb-6">
              <PlayCircleOutlined className="text-3xl text-indigo-600" />
              <h2 className="text-4xl font-bold text-gray-900">Your Learning Journey</h2>
            </div>
            <p className="text-gray-600 text-lg mb-8">
              Follow the complete manufacturing workflow from start to finish
            </p>
            <div className="space-y-4">
              {[
                { step: '1', title: 'Order Creation', desc: 'Learn how customer orders are processed' },
                { step: '2', title: 'Sales Order Management', desc: 'Understand sales order workflows' },
                { step: '3', title: 'Production Planning', desc: 'Master production order creation' },
                { step: '4', title: 'Material Management', desc: 'Calculate and manage material requirements' },
                { step: '5', title: 'Production Execution', desc: 'Track real-time production operations' },
                { step: '6', title: 'Quality Control', desc: 'Perform quality inspections and SPC analysis' },
                { step: '7', title: 'Shipping & Delivery', desc: 'Manage dispatch and delivery processes' }
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-4 bg-white rounded-xl p-4 border border-gray-100 hover:border-indigo-200 hover:shadow-md transition-all">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                    {item.step}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-gray-900 font-semibold mb-1">{item.title}</h4>
                    <p className="text-gray-600 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Outcomes */}
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-8">Why Students Choose Wondersys</h2>
            <div className="grid grid-cols-3 gap-4">
              {learningOutcomes.map((outcome, index) => (
                <div key={index} className="flex flex-col items-center gap-3 bg-white rounded-xl p-6 border-2 border-gray-100 hover:border-indigo-200 hover:shadow-lg transition-all">
                  <div className="text-3xl text-indigo-600">{outcome.icon}</div>
                  <span className="text-gray-900 font-semibold text-center">{outcome.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Technology & Skills */}
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-8">Skills You'll Develop</h2>
            <div className="grid grid-cols-3 gap-4">
              {[
                { name: 'ERP Fundamentals', desc: 'Core concepts' },
                { name: 'Production Planning', desc: 'Operations management' },
                { name: 'Inventory Control', desc: 'Stock optimization' },
                { name: 'Quality Management', desc: 'SPC & OEE' },
                { name: 'Data Analytics', desc: 'Reporting & insights' },
                { name: 'Process Optimization', desc: 'Workflow efficiency' }
              ].map((skill, index) => (
                <div key={index} className="bg-white rounded-xl p-5 border-2 border-gray-100 text-center hover:border-indigo-200 hover:shadow-md transition-all">
                  <div className="text-gray-900 font-bold text-lg mb-1">{skill.name}</div>
                  <div className="text-gray-600 text-xs">{skill.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Educational Benefits */}
          <div className="bg-gradient-to-r from-indigo-500 to-blue-500 rounded-3xl p-10 text-white">
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <BookOutlined className="text-white text-3xl" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-2xl mb-4">Perfect for Students & Educators</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    'Real-world manufacturing scenarios',
                    'No risk, safe learning environment',
                    'Self-paced learning modules',
                    'Comprehensive tutorial system'
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-2 text-indigo-100">
                      <CheckOutlined className="text-white" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-gray-500 text-sm pb-8">
            <p>© 2024 Wondersys ERP Simulator. Educational Platform.</p>
            <p className="mt-2">
              Need help? Contact{' '}
              <a href="mailto:support@wondersys.com" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                support@wondersys.com
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Sticky Login Form */}
      <div className="w-full lg:w-[40%] flex items-center justify-center p-8 bg-gradient-to-br from-gray-50 to-indigo-50 lg:fixed lg:right-0 lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Image 
              src="/logo.png" 
              alt="Wondersys Logo" 
              width={180} 
              height={35}
              priority
              className="object-contain mx-auto mb-4"
            />
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Wondersys ERP</h1>
            <p className="text-gray-600">Educational ERP Simulator</p>
          </div>

          {/* Desktop Title */}
          <div className="hidden lg:block mb-8">
            <h2 className="text-4xl font-bold text-gray-800 mb-2">Welcome Back</h2>
            <p className="text-gray-600 text-lg">Sign in to continue your learning journey</p>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-10 border border-gray-100">
            <Form
              form={form}
              name="login"
              onFinish={handleLogin}
              layout="vertical"
              size="large"
              className="space-y-6"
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
                  className="h-12"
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
                  className="h-12"
                />
              </Form.Item>

              <Form.Item className="mb-0">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  className="h-14 text-lg font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 border-0 shadow-lg hover:shadow-xl transition-all"
                >
                  Sign In
                </Button>
              </Form.Item>
            </Form>

            <div className="mt-8 p-5 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-100">
              <p className="text-xs text-gray-700 font-semibold mb-3 flex items-center gap-2">
                <span className="text-lg">📋</span> Demo Credentials
              </p>
              <div className="space-y-2 text-xs text-gray-600">
                <p>
                  <span className="font-semibold text-gray-800">Super Admin:</span>
                  <br />
                  <span className="font-mono">superadmin@wondersys.com / Wonder@123</span>
                </p>
                <p>
                  <span className="font-semibold text-gray-800">Tenant Admin:</span>
                  <br />
                  <span className="font-mono">admin@acmeplastics.com / Acme@123</span>
                </p>
                <p className="mt-3 pt-3 border-t border-indigo-200">
                  <span className="font-semibold text-indigo-700">OTP:</span>{' '}
                  <span className="font-mono text-indigo-800 font-bold">123456</span>
                </p>
              </div>
            </div>

            <div className="text-center text-sm text-gray-500 mt-6">
              Need help? Contact{' '}
              <a href="mailto:support@wondersys.com" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                support@wondersys.com
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* OTP Verification Modal */}
      <Modal
        open={otpModalVisible}
        onCancel={() => setOtpModalVisible(false)}
        footer={null}
        width={420}
        centered
        closable={true}
        maskClosable={false}
        className="otp-modal"
        styles={{
          content: {
            padding: '32px',
            borderRadius: '16px',
          }
        }}
      >
        <div className="text-center">
          {/* Icon */}
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500">
              <SafetyOutlined className="text-white text-2xl" />
            </div>
          </div>

          {/* Title */}
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Two-Factor Authentication</h3>
          
          {/* Description */}
          <p className="text-gray-600 mb-1">
            Enter the 6-digit code sent to
          </p>
          <p className="font-semibold text-gray-900 text-base mb-8">{email}</p>

          <Form
            form={otpForm}
            onFinish={handleOtpVerify}
            layout="vertical"
            className="text-left"
          >
            <Form.Item
              name="otp"
              rules={[
                { required: true, message: 'Please enter OTP' },
                { len: 6, message: 'OTP must be 6 digits' },
                { pattern: /^\d+$/, message: 'OTP must contain only numbers' },
              ]}
              className="mb-4"
            >
              <Input
                placeholder="000000"
                maxLength={6}
                size="large"
                className="text-center text-2xl tracking-[0.3em] font-mono h-14 border-2 focus:border-indigo-500"
                autoComplete="off"
                autoFocus
              />
            </Form.Item>

            {/* Timer */}
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600">
                Code expires in:{' '}
                <span className={`font-bold text-base ${otpTimer < 60 ? 'text-red-500' : 'text-indigo-600'}`}>
                  {formatTime(otpTimer)}
                </span>
              </p>
            </div>

            {/* Resend */}
            <div className="text-center mb-6">
              {otpTimer > 0 ? (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={otpTimer > 150}
                  className={`text-sm font-medium transition-colors ${
                    otpTimer > 150 
                      ? 'text-gray-400 cursor-not-allowed' 
                      : 'text-indigo-600 hover:text-indigo-700'
                  }`}
                >
                  Didn&apos;t receive? <span className="underline">Resend Code</span>
                </button>
              ) : (
                <p className="text-sm text-red-500 font-medium">Code has expired. Please request a new code.</p>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <Button 
                onClick={() => setOtpModalVisible(false)} 
                block 
                size="large"
                className="h-11 border-gray-300"
              >
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading} 
                block 
                size="large" 
                className="h-11 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 border-0"
              >
                Verify
              </Button>
            </div>
          </Form>
        </div>
      </Modal>
    </div>
  );
}
