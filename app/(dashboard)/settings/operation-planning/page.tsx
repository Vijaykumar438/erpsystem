'use client';

import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, InputNumber, Popconfirm, Result, Select, Space, Spin, message } from 'antd';
import { DeleteOutlined, SaveOutlined, SettingOutlined } from '@ant-design/icons';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';

const TABLE_OPTIONS = [
  { value: 'shipping_schedules', label: 'Shipping Schedules' },
  { value: 'quality_inspections', label: 'Quality Inspections' },
  { value: 'oee', label: 'OEE Records' },
  { value: 'bottle_traceability', label: 'Bottle Traceability' },
  { value: 'operations', label: 'Operations' },
  { value: 'material_orders', label: 'Material Requisition' },
  { value: 'production_orders', label: 'Production Orders' },
  { value: 'sales_orders', label: 'Sales Orders' },
  { value: 'customer_orders', label: 'Customer Orders' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'scada_data', label: 'SCADA Data' },
  { value: 'operation_planning_settings', label: 'Operation Planning Settings' },
];

export default function OperationPlanningSettingsPage() {
  const [form] = Form.useForm();
  const [deleteForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [hasSavedRecord, setHasSavedRecord] = useState(false);
  const { tenantId, isLoading: tenantLoading, isTenantAdmin, isSuperAdmin } = useTenantId();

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
      const response = await api.get(`/api/settings/operation-planning?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        form.setFieldsValue({
          baseBottleMinutes: data.data?.baseBottleMinutes ?? 4,
          perBallSeconds: data.data?.perBallSeconds ?? 1,
        });
        setHasSavedRecord(Boolean(data.data?.id));
      } else {
        message.error(data.message || 'Failed to load operation planning settings');
      }
    } catch {
      message.error('Failed to load operation planning settings');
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
      const response = await api.post('/api/settings/operation-planning', {
        tenantId,
        baseBottleMinutes: values.baseBottleMinutes,
        perBallSeconds: values.perBallSeconds,
      });
      const data = await response.json();
      if (data.success) {
        message.success('Operation planning settings saved successfully');
        setHasSavedRecord(true);
        fetchSettings();
      } else {
        message.error(data.message || 'Failed to save operation planning settings');
      }
    } catch {
      message.error('Failed to save operation planning settings');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }
    setLoading(true);
    try {
      const response = await api.delete(`/api/settings/operation-planning?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        message.success('Operation planning settings reset to defaults');
        form.setFieldsValue({ baseBottleMinutes: 4, perBallSeconds: 1 });
        setHasSavedRecord(false);
      } else {
        message.error(data.message || 'Failed to delete operation planning settings');
      }
    } catch {
      message.error('Failed to delete operation planning settings');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSelectedTables = async () => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    const tables = deleteForm.getFieldValue('tables') || [];
    if (!Array.isArray(tables) || tables.length === 0) {
      message.error('Please select at least one table');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/settings/operation-planning/clear-records', {
        tenantId,
        tables,
      });
      const data = await response.json();
      if (data.success) {
        message.success('Selected table records deleted successfully');
        deleteForm.resetFields();
        if (tables.includes('operation_planning_settings')) {
          form.setFieldsValue({ baseBottleMinutes: 4, perBallSeconds: 1 });
          setHasSavedRecord(false);
        }
      } else {
        message.error(data.message || 'Failed to delete selected table records');
      }
    } catch {
      message.error('Failed to delete selected table records');
    } finally {
      setLoading(false);
    }
  };

  if (!isTenantAdmin && !isSuperAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Result status="403" title="403" subTitle="Only Tenant Admin and Super Admin can manage operation planning settings." />
      </div>
    );
  }

  if (fetching || tenantLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Operation Planning</h1>
      <div className="max-w-3xl">
        <Alert
          type="info"
          className="mb-6"
          showIcon
          message="Global Tenant Defaults"
          description="These values are used for all products when calculating operation planned time. Bottle quantity comes from the production order and total balls per bottle comes from BOM quantity per unit."
        />

        <Card title={<><SettingOutlined /> Planning Defaults</>}>
          <Form form={form} layout="vertical" onFinish={handleSave}>
            <div className="grid grid-cols-2 gap-4">
              <Form.Item
                name="baseBottleMinutes"
                label="Base Time Per Bottle (Minutes)"
                rules={[{ required: true, message: 'Base bottle time is required' }]}
              >
                <InputNumber className="w-full" min={0} step={0.01} placeholder="4" />
              </Form.Item>

              <Form.Item
                name="perBallSeconds"
                label="Time Per Ball (Seconds)"
                rules={[{ required: true, message: 'Per-ball time is required' }]}
              >
                <InputNumber className="w-full" min={0} step={0.01} placeholder="1" />
              </Form.Item>
            </div>

            <Form.Item className="mb-0 mt-6">
              <Space>
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                  Save Settings
                </Button>
                <Popconfirm
                  title="Reset operation planning settings?"
                  description="This deletes the saved tenant record and falls back to defaults: 4 minutes per bottle and 1 second per ball."
                  onConfirm={handleDelete}
                  okText="Yes, Reset"
                  cancelText="Cancel"
                  disabled={!hasSavedRecord}
                >
                  <Button danger icon={<DeleteOutlined />} disabled={!hasSavedRecord || loading}>
                    Delete Saved Record
                  </Button>
                </Popconfirm>
              </Space>
            </Form.Item>
          </Form>
        </Card>

        <Card title="Delete Selected Table Records" className="mt-6">
          <Alert
            type="warning"
            showIcon
            className="mb-4"
            message="Admin-only destructive action"
            description="This deletes all records from the selected tables in the current tenant database. Child tables should be selected together with parent tables to avoid dependency errors."
          />

          <Form form={deleteForm} layout="vertical">
            <Form.Item
              name="tables"
              label="Select Tables"
              rules={[{ required: true, message: 'Please select at least one table' }]}
            >
              <Select
                mode="multiple"
                placeholder="Select tables whose records should be deleted"
                options={TABLE_OPTIONS}
              />
            </Form.Item>

            <Form.Item className="mb-0 mt-6">
              <Popconfirm
                title="Delete records from selected tables?"
                description="This removes all rows from the selected tables for the current tenant."
                onConfirm={handleDeleteSelectedTables}
                okText="Yes, Delete Records"
                cancelText="Cancel"
              >
                <Button danger icon={<DeleteOutlined />} loading={loading}>
                  Delete Selected Records
                </Button>
              </Popconfirm>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  );
}