'use client';

import { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Button, Switch, Divider, message } from 'antd';
import {
  SaveOutlined,
  BellOutlined,
  GlobalOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/lib/store/authStore';

export default function SettingsPage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { session } = useAuthStore();

  useEffect(() => {
    // Load settings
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
  }, [session, form]);

  const handleSave = async (values: any) => {
    setLoading(true);
    try {
      // Mock save
      await new Promise(resolve => setTimeout(resolve, 1000));
      message.success('Settings saved successfully');
    } catch (error) {
      message.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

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
