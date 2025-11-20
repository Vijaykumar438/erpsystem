'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Result, Button } from 'antd';
import { HomeOutlined } from '@ant-design/icons';

export default function SettingsPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard after a brief moment
    const timer = setTimeout(() => {
      router.replace('/dashboard');
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Result
        status="404"
        title="404"
        subTitle="Settings page is not available. Redirecting to dashboard..."
        extra={
          <Button type="primary" icon={<HomeOutlined />} onClick={() => router.push('/dashboard')}>
            Go to Dashboard
          </Button>
        }
      />
    </div>
  );
}

// Original settings page code - commented out for future use
/*
'use client';

import { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Button, Switch, Divider, message, Spin } from 'antd';
import {
  SaveOutlined,
  BellOutlined,
  GlobalOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/lib/store/authStore';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import SettingsTutorial from '@/components/tutorial/SettingsTutorial';

export default function SettingsPage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const { session } = useAuthStore();
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    if (!tenantLoading && tenantId) {
      fetchSettings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading]);

  const fetchSettings = async () => {
    if (!tenantId) return;
    setFetching(true);
    try {
      const response = await api.get(`/api/settings?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        form.setFieldsValue(data.data);
      } else {
        // Fallback to defaults
        form.setFieldsValue({
          companyName: session?.user?.tenantName || 'Wondersys',
          timezone: 'Asia/Kolkata',
          dateFormat: 'DD/MM/YYYY',
          currency: 'INR',
          notifications: true,
          emailNotifications: true,
          lowStockAlerts: true,
          productionAlerts: true,
        });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
      // Fallback to defaults
      form.setFieldsValue({
        companyName: session?.user?.tenantName || 'Wondersys',
        timezone: 'Asia/Kolkata',
        dateFormat: 'DD/MM/YYYY',
        currency: 'INR',
        notifications: true,
        emailNotifications: true,
        lowStockAlerts: true,
        productionAlerts: true,
      });
    } finally {
      setFetching(false);
    }
  };

  const handleSave = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }
    setLoading(true);
    try {
      const response = await api.post(`/api/settings?tenantId=${tenantId}`, values);
      const data = await response.json();
      if (data.success) {
        message.success('Settings saved successfully');
      } else {
        message.error(data.message || 'Failed to save settings');
      }
    } catch (error) {
      message.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  if (isTutorialMode) {
    return <SettingsTutorial />;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Settings</h1>

      <div className="max-w-4xl">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
        >
          <Card title={<><SettingOutlined /> General Settings</>} className="mb-6">
            <Form.Item
              name="companyName"
              label="Company Name"
              rules={[{ required: true, message: 'Company name is required' }]}
            >
              <Input placeholder="Company name" />
            </Form.Item>

            <Form.Item
              name="timezone"
              label="Timezone"
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
                  { value: 'America/New_York', label: 'America/New_York (EST)' },
                  { value: 'Europe/London', label: 'Europe/London (GMT)' },
                ]}
              />
            </Form.Item>

            <div className="grid grid-cols-2 gap-4">
              <Form.Item
                name="dateFormat"
                label="Date Format"
              >
                <Select
                  options={[
                    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="currency"
                label="Currency"
              >
                <Select
                  options={[
                    { value: 'INR', label: '₹ INR - Indian Rupee' },
                    { value: 'USD', label: '$ USD - US Dollar' },
                    { value: 'EUR', label: '€ EUR - Euro' },
                  ]}
                />
              </Form.Item>
            </div>
          </Card>

          <Card title={<><BellOutlined /> Notification Settings</>} className="mb-6">
            <Form.Item
              name="notifications"
              label="Enable Notifications"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item
              name="emailNotifications"
              label="Email Notifications"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item
              name="lowStockAlerts"
              label="Low Stock Alerts"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item
              name="productionAlerts"
              label="Production Alerts"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </Card>

          <Form.Item className="mb-0">
            <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />} size="large">
              Save Settings
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
*/
