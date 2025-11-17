'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Tag, Space, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  SearchOutlined,
  MoreOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  ApiOutlined,
} from '@ant-design/icons';
import { Tenant } from '@/lib/types';
import { useAuthStore } from '@/lib/store/authStore';
import { api } from '@/lib/utils/api-client';

export default function TenantManagementPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [testingConnection, setTestingConnection] = useState(false);
  const [creatingSchema, setCreatingSchema] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [schemaStatus, setSchemaStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [seedingData, setSeedingData] = useState(false);
  const [seedStatus, setSeedStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [form] = Form.useForm();
  const { session } = useAuthStore();

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/super-admin/tenants');
      const data = await response.json();
      if (data.success) {
        setTenants(data.data || []);
      } else if (response.status === 401) {
        message.error('Please login again - session expired');
      } else {
        message.error(data.message || 'Failed to load tenants');
      }
    } catch (error) {
      message.error('Failed to load tenants');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingTenant(null);
    form.resetFields();
    setConnectionStatus('idle');
    setSchemaStatus('idle');
    setModalOpen(true);
  };

  const handleTestConnection = async () => {
    const values = form.getFieldsValue(['dbHost', 'dbName', 'dbUsername', 'dbPassword', 'dbPort']);
    
    if (!values.dbHost || !values.dbName || !values.dbUsername || !values.dbPassword) {
      message.warning('Please fill all database fields first');
      return;
    }

    setTestingConnection(true);
    setConnectionStatus('idle');

    try {
      const response = await api.post('/api/setup/test-connection', {
        dbHost: values.dbHost,
        dbName: values.dbName,
        dbUsername: values.dbUsername,
        dbPassword: values.dbPassword,
        dbPort: values.dbPort || 3306,
      });

      const data = await response.json();
      
      if (data.success) {
        setConnectionStatus('success');
        message.success('✅ Database connection successful!');
      } else {
        setConnectionStatus('failed');
        message.error(`❌ Connection failed: ${data.message}`);
      }
    } catch (error) {
      setConnectionStatus('failed');
      message.error('Failed to test connection');
    } finally {
      setTestingConnection(false);
    }
  };

  const handleCreateSchema = async () => {
    const values = form.getFieldsValue(['dbHost', 'dbName', 'dbUsername', 'dbPassword', 'dbPort']);
    
    if (connectionStatus !== 'success') {
      message.warning('Please test connection first');
      return;
    }

    setCreatingSchema(true);
    setSchemaStatus('idle');

    try {
      // If editing an existing tenant, use tenantId (preferred method)
      // Otherwise, use direct credentials
      const requestBody = editingTenant?.tenantId
        ? { tenantId: editingTenant.tenantId }
        : {
            dbHost: values.dbHost,
            dbName: values.dbName,
            dbUsername: values.dbUsername,
            dbPassword: values.dbPassword,
            dbPort: values.dbPort || 3306,
          };

      const response = await api.post('/api/setup/init-tenant-db', requestBody);

      const data = await response.json();
      
      if (data.success) {
        setSchemaStatus('success');
        message.success(`✅ Created ${data.tables?.length || 0} tables in database for ${editingTenant?.tenantName || 'tenant'}!`);
      } else {
        setSchemaStatus('failed');
        message.error(`❌ Schema creation failed: ${data.message}`);
      }
    } catch (error) {
      setSchemaStatus('failed');
      message.error('Failed to create schema');
    } finally {
      setCreatingSchema(false);
    }
  };

  const handleSeedData = async () => {
    if (!editingTenant?.tenantId) {
      message.warning('Please select a tenant first');
      return;
    }

    if (schemaStatus !== 'success') {
      message.warning('Please create database schema first');
      return;
    }

    setSeedingData(true);
    setSeedStatus('idle');

    try {
      const response = await api.post('/api/setup/seed-tenant-data', {
        tenantId: editingTenant.tenantId,
      });

      const data = await response.json();
      
      if (data.success) {
        setSeedStatus('success');
        message.success(`✅ Seeded ${data.seeded?.products || 0} products and ${data.seeded?.inventory || 0} inventory items!`);
      } else {
        setSeedStatus('failed');
        message.error(`❌ Seeding failed: ${data.message}`);
      }
    } catch (error) {
      setSeedStatus('failed');
      message.error('Failed to seed data');
    } finally {
      setSeedingData(false);
    }
  };

  const handleEdit = (tenant: Tenant) => {
    setEditingTenant(tenant);
    form.setFieldsValue(tenant);
    setModalOpen(true);
  };

  const handleDelete = (tenant: Tenant) => {
    Modal.confirm({
      title: 'Delete Tenant',
      content: `Are you sure you want to delete ${tenant.tenantName}? This action cannot be undone.`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          const response = await api.delete(`/api/super-admin/tenants/${tenant.tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Tenant deleted successfully');
            fetchTenants();
          } else {
            message.error(data.message || 'Failed to delete tenant');
          }
        } catch (error) {
          message.error('Failed to delete tenant');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const url = editingTenant
        ? `/api/super-admin/tenants/${editingTenant.tenantId}`
        : '/api/super-admin/tenants';
      
      const response = editingTenant
        ? await api.put(url, { ...values })
        : await api.post(url, { ...values, createdBy: session?.user?.email });

      const data = await response.json();
      if (data.success) {
        message.success(`Tenant ${editingTenant ? 'updated' : 'created'} successfully`);
        setModalOpen(false);
        fetchTenants();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save tenant');
    } finally {
      setLoading(false);
    }
  };

  const getActionMenuItems = (tenant: Tenant): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: 'View Details',
      onClick: () => message.info('View details coming soon'),
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit Tenant',
      onClick: () => handleEdit(tenant),
    },
    {
      key: 'users',
      icon: <TeamOutlined />,
      label: 'Manage Users',
      onClick: () => message.info('User management coming soon'),
    },
    {
      key: 'test',
      icon: <ApiOutlined />,
      label: 'Test DB Connection',
      onClick: () => message.info('Connection test coming soon'),
    },
    { type: 'divider' },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Tenant',
      danger: true,
      onClick: () => handleDelete(tenant),
    },
  ];

  const columns: ColumnsType<Tenant> = [
    {
      title: 'Tenant ID',
      dataIndex: 'tenantId',
      key: 'tenantId',
      width: 120,
    },
    {
      title: 'Name',
      dataIndex: 'tenantName',
      key: 'tenantName',
      sorter: (a, b) => a.tenantName.localeCompare(b.tenantName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Contact Person',
      dataIndex: 'contactPerson',
      key: 'contactPerson',
    },
    {
      title: 'Created Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString(),
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'gray'}>
          {status === 'active' ? '✅ Active' : '⏸️ Inactive'}
        </Tag>
      ),
      filters: [
        { text: 'Active', value: 'active' },
        { text: 'Inactive', value: 'inactive' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      render: (_, record) => (
        <Dropdown menu={{ items: getActionMenuItems(record) }} trigger={['click']}>
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Tenant Management</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          Add Tenant
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={tenants}
          rowKey="tenantId"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} tenants`,
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingTenant ? 'Edit Tenant' : 'Add New Tenant'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
          <Form.Item
            name="tenantName"
            label="Tenant Name"
            rules={[
              { required: true, message: 'Tenant name is required' },
              { min: 3, max: 100, message: 'Name must be 3-100 characters' },
            ]}
          >
            <Input placeholder="Enter tenant name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Primary Contact Email"
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input placeholder="contact@company.com" />
          </Form.Item>

          <Form.Item name="contactPerson" label="Contact Person Name">
            <Input placeholder="John Doe" />
          </Form.Item>

          <Form.Item name="phone" label="Phone Number">
            <Input placeholder="+1-234-567-8900" />
          </Form.Item>

          <h3 className="text-lg font-semibold mb-4 mt-6">Database Configuration</h3>
          <Form.Item
            name="dbHost"
            label="Database Host/IP"
            rules={[{ required: true, message: 'DB host is required' }]}
            initialValue="localhost"
          >
            <Input placeholder="e.g., sql12.freesqldatabase.com" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="dbName"
              label="Database Name"
              rules={[{ required: true, message: 'DB name is required' }]}
            >
              <Input placeholder="e.g., sql12808213" />
            </Form.Item>

            <Form.Item
              name="dbPort"
              label="Port"
              initialValue={3306}
            >
              <InputNumber className="w-full" placeholder="3306" min={1} max={65535} />
            </Form.Item>
          </div>

          <Form.Item
            name="dbUsername"
            label="Database Username"
            rules={[{ required: true, message: 'DB username is required' }]}
          >
            <Input placeholder="db_user" />
          </Form.Item>

          <Form.Item
            name="dbPassword"
            label="Database Password"
            rules={[{ required: true, message: 'DB password is required' }]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>

          {/* Test Connection & Create Schema Buttons */}
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <div className="flex gap-3">
              <Button
                icon={<ApiOutlined />}
                onClick={handleTestConnection}
                loading={testingConnection}
                disabled={creatingSchema}
                className={
                  connectionStatus === 'success' 
                    ? 'border-green-500 text-green-600'
                    : connectionStatus === 'failed'
                    ? 'border-red-500 text-red-600'
                    : ''
                }
              >
                {connectionStatus === 'success' ? '✅ Connected' : 
                 connectionStatus === 'failed' ? '❌ Failed' :
                 'Test Connection'}
              </Button>

              <Button
                type="primary"
                icon={<ApiOutlined />}
                onClick={handleCreateSchema}
                loading={creatingSchema}
                disabled={connectionStatus !== 'success' || schemaStatus === 'success'}
                className={schemaStatus === 'success' ? 'bg-green-500' : ''}
              >
                {schemaStatus === 'success' ? '✅ Schema Created' :
                 creatingSchema ? 'Creating Tables...' :
                 'Create Database Schema'}
              </Button>

              <Button
                type="default"
                onClick={handleSeedData}
                loading={seedingData}
                disabled={schemaStatus !== 'success' || seedStatus === 'success'}
                className={seedStatus === 'success' ? 'bg-green-500' : ''}
              >
                {seedStatus === 'success' ? '✅ Data Seeded' :
                 seedingData ? 'Seeding Data...' :
                 'Seed Initial Data'}
              </Button>
            </div>
            
            {connectionStatus === 'success' && (
              <div className="mt-3 text-sm text-green-600">
                ✓ Connection verified. Ready to create schema.
              </div>
            )}
            
            {schemaStatus === 'success' && (
              <div className="mt-3 text-sm text-green-600">
                ✓ All tables created successfully. Database is ready!
              </div>
            )}
            
            {connectionStatus === 'failed' && (
              <div className="mt-3 text-sm text-red-600">
                ✗ Connection failed. Please check credentials.
              </div>
            )}
          </div>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true }]}
            initialValue="active"
          >
            <Select>
              <Select.Option value="active">Active</Select.Option>
              <Select.Option value="inactive">Inactive</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingTenant ? 'Update Tenant' : 'Create Tenant'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

