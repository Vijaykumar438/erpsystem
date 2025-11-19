'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Tag, Space, Dropdown, notification } from 'antd';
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
  DatabaseOutlined,
} from '@ant-design/icons';
import { Tenant } from '@/lib/types';
import { useAuthStore } from '@/lib/store/authStore';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import TenantManagementTutorial from '@/components/tutorial/TenantManagementTutorial';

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
  const [viewDetailsModalOpen, setViewDetailsModalOpen] = useState(false);
  const [viewingTenant, setViewingTenant] = useState<Tenant | null>(null);
  const [testingConnectionFromDropdown, setTestingConnectionFromDropdown] = useState(false);
  const [connectionTestResult, setConnectionTestResult] = useState<{ status: 'idle' | 'success' | 'failed'; message: string }>({ status: 'idle', message: '' });
  const [populatingData, setPopulatingData] = useState(false);
  const [populateStatus, setPopulateStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [populateResult, setPopulateResult] = useState<any>(null);
  const [form] = Form.useForm();
  const { session } = useAuthStore();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    fetchTenants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTutorialMode]);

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

  const showConnectionErrorNotification = (errorData: { message: string; errorCode?: string }) => {
    const getTroubleshootingTips = (errorCode?: string) => {
      switch (errorCode) {
        case 'ECONNREFUSED':
          return [
            'Verify the database host and port are correct',
            'Ensure the database server is running',
            'Check if the port is not blocked by firewall',
            'Try connecting from another machine to verify network connectivity',
          ];
        case 'ER_ACCESS_DENIED_ERROR':
          return [
            'Verify the username and password are correct',
            'Check if the user has proper permissions',
            'Ensure the user exists in the database',
            'Try connecting with a different user account',
          ];
        case 'ER_BAD_DB_ERROR':
          return [
            'Verify the database name is correct',
            'Check if the database exists',
            'Create the database if it does not exist',
            'Ensure you have permission to access this database',
          ];
        case 'ETIMEDOUT':
        case 'ENOTFOUND':
          return [
            'Verify the hostname or IP address is correct',
            'Check network connectivity to the database server',
            'Ensure DNS resolution is working (if using hostname)',
            'Try using IP address instead of hostname',
          ];
        default:
          return [
            'Verify all connection parameters are correct',
            'Check database server logs for more details',
            'Ensure the database server is accessible',
            'Contact database administrator if issue persists',
          ];
      }
    };

    const tips = getTroubleshootingTips(errorData.errorCode);

    notification.error({
      message: 'Database Connection Failed',
      description: (
        <div>
          <div style={{ marginBottom: '12px', color: '#262626' }}>
            {errorData.message}
          </div>
          {errorData.errorCode && (
            <div style={{ marginBottom: '12px', fontSize: '12px', color: '#8c8c8c' }}>
              <strong>Error Code:</strong> {errorData.errorCode}
            </div>
          )}
          <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
            <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Troubleshooting Tips:</div>
            <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
              {tips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      ),
      placement: 'topRight',
      duration: 0, // Don't auto-close
      style: {
        width: 500,
      },
    });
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
        showConnectionErrorNotification({
          message: data.message || 'Connection failed',
          errorCode: data.errorCode,
        });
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
        
        // Check if we have detailed table information
        if (data.missingTables && data.missingTables.length > 0) {
          const createdCount = data.createdTables?.length || 0;
          const missingCount = data.missingTables.length;
          const totalRequired = data.requiredCount || (createdCount + missingCount);
          
          const createdList = data.createdTables && data.createdTables.length > 0 ? (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '6px' }}>Created Tables ({createdCount}):</div>
              <div style={{ fontSize: '12px', color: '#52c41a', maxHeight: '150px', overflowY: 'auto' }}>
                {data.createdTables.map((table: string, index: number) => (
                  <div key={index} style={{ padding: '2px 0' }}>✓ {table}</div>
                ))}
              </div>
            </div>
          ) : null;
          
          const missingList = (
            <div>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '6px' }}>Missing Tables ({missingCount}):</div>
              <div style={{ fontSize: '12px', color: '#ff4d4f', maxHeight: '150px', overflowY: 'auto' }}>
                {data.missingTables.map((table: string, index: number) => (
                  <div key={index} style={{ padding: '2px 0' }}>✗ {table}</div>
                ))}
              </div>
            </div>
          );

          notification.error({
            message: 'Schema Creation Partially Failed',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  {data.message || 'Some tables were not created successfully'}
                </div>
                <div style={{ marginBottom: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                  <strong>Progress:</strong> {createdCount} of {totalRequired} tables created
                </div>
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
                  {createdList}
                  {missingList}
                </div>
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                  Please check database permissions and try again. Missing tables need to be created manually or the schema creation process needs to be retried.
                </div>
              </div>
            ),
            placement: 'topRight',
            duration: 0, // Don't auto-close
            style: {
              width: 500,
            },
          });
        } else {
          // Generic error without table details
          notification.error({
            message: 'Schema Creation Failed',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  {data.message || 'Failed to initialize tenant database'}
                </div>
                {data.error && (
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '12px' }}>
                    <strong>Error Code:</strong> {data.error}
                  </div>
                )}
                <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                  Please check database connection and permissions, then try again.
                </div>
              </div>
            ),
            placement: 'topRight',
            duration: 0, // Don't auto-close
            style: {
              width: 500,
            },
          });
        }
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
        
        // Check if there are any errors during seeding
        const seeded = data.seeded || {};
        const productsCount = seeded.products || 0;
        const inventoryCount = seeded.inventory || 0;
        const errors = seeded.errors || [];
        
        if (errors.length > 0) {
          // Partial success with errors
          const errorList = errors.map((error: string, index: number) => (
            <div key={index} style={{ padding: '4px 0', borderBottom: index < errors.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
              <div style={{ fontSize: '12px', color: '#ff4d4f' }}>{error}</div>
            </div>
          ));

          notification.warning({
            message: 'Data Seeding Completed with Errors',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  Seeding completed, but some items failed to seed.
                </div>
                <div style={{ marginBottom: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                  <strong>Successfully Seeded:</strong>
                </div>
                <div style={{ marginBottom: '12px', fontSize: '13px', color: '#52c41a' }}>
                  ✓ Products: {productsCount}<br />
                  ✓ Inventory Items: {inventoryCount}
                </div>
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Errors ({errors.length}):</div>
                  <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {errorList}
                  </div>
                </div>
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                  Some items may already exist or have validation errors. Please review the errors above.
                </div>
              </div>
            ),
            placement: 'topRight',
            duration: 0, // Don't auto-close
            style: {
              width: 500,
            },
          });
        } else {
          // Complete success
          message.success(`✅ Seeded ${productsCount} products and ${inventoryCount} inventory items!`);
        }
      } else {
        setSeedStatus('failed');
        notification.error({
          message: 'Data Seeding Failed',
          description: (
            <div>
              <div style={{ marginBottom: '12px', color: '#262626' }}>
                {data.message || 'Failed to seed tenant data'}
              </div>
              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                Please check database connection and permissions, then try again.
              </div>
            </div>
          ),
          placement: 'topRight',
          duration: 0, // Don't auto-close
          style: {
            width: 500,
          },
        });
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

  const handleViewDetails = async (tenant: Tenant) => {
    try {
      const response = await api.get(`/api/super-admin/tenants/${tenant.tenantId}`);
      const data = await response.json();
      if (data.success) {
        setViewingTenant(data.data);
        setViewDetailsModalOpen(true);
      } else {
        message.error(data.message || 'Failed to load tenant details');
      }
    } catch (error) {
      message.error('Failed to load tenant details');
    }
  };

  const handleTestConnectionFromDropdown = async (tenant: Tenant) => {
    if (!tenant.dbHost || !tenant.dbName || !tenant.dbUsername || !tenant.dbPassword) {
      message.warning('Database credentials not configured for this tenant');
      return;
    }

    setTestingConnectionFromDropdown(true);
    setConnectionTestResult({ status: 'idle', message: '' });

    try {
      const response = await api.post('/api/setup/test-connection', {
        dbHost: tenant.dbHost,
        dbName: tenant.dbName,
        dbUsername: tenant.dbUsername,
        dbPassword: tenant.dbPassword,
        dbPort: tenant.dbPort || 3306,
      });

      const data = await response.json();
      
      if (data.success) {
        setConnectionTestResult({ status: 'success', message: 'Database connection successful!' });
        message.success('✅ Database connection successful!');
      } else {
        setConnectionTestResult({ status: 'failed', message: data.message || 'Connection failed' });
        showConnectionErrorNotification({
          message: data.message || 'Connection failed',
          errorCode: data.errorCode,
        });
      }
    } catch (error: any) {
      setConnectionTestResult({ status: 'failed', message: error.message || 'Connection failed' });
      message.error('Failed to test connection');
    } finally {
      setTestingConnectionFromDropdown(false);
    }
  };

  const handleManageUsers = (tenant: Tenant) => {
    // Navigate to user management page with tenant filter
    window.location.href = `/user-management?tenantId=${tenant.tenantId}`;
  };

  const handlePopulateTenantData = async (tenant: Tenant) => {
    if (!tenant.tenantId) {
      message.warning('Tenant ID is required');
      return;
    }

    Modal.confirm({
      title: 'Populate Tenant Data',
      width: 600,
      content: (
        <div className="space-y-3">
          <p>This will generate comprehensive test data for <strong>{tenant.tenantName}</strong> including:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Products, Materials, and BOM</li>
            <li>Customer Orders, Sales Orders, Production Orders</li>
            <li>Material Orders, Quality Inspections, Shipping</li>
            <li>OEE, SPC, Operations, Maintenance, SOPs</li>
            <li>Bottle Traceability and Audit Logs</li>
          </ul>
          <p className="text-sm text-gray-600 mt-3">
            <strong>Note:</strong> This will generate 6 months of backdated data. The process may take a few minutes.
          </p>
        </div>
      ),
      okText: 'Yes, Populate Data',
      okType: 'primary',
      cancelText: 'Cancel',
      onOk: async () => {
        setPopulatingData(true);
        setPopulateStatus('idle');
        setPopulateResult(null);

        try {
          const response = await api.post('/api/setup/populate-tenant-data', {
            tenantId: tenant.tenantId,
            clearExisting: false, // Don't clear existing data by default
          });

          const data = await response.json();
          
          if (data.success) {
            setPopulateStatus('success');
            setPopulateResult(data.data);
            message.success(`✅ Data populated successfully! Generated ${data.data?.total || 0} records.`);
          } else {
            setPopulateStatus('failed');
            message.error(`❌ Failed to populate data: ${data.message}`);
          }
        } catch (error: any) {
          setPopulateStatus('failed');
          message.error(`❌ Failed to populate data: ${error.message || 'Unknown error'}`);
        } finally {
          setPopulatingData(false);
        }
      },
    });
  };

  const getActionMenuItems = (tenant: Tenant): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: 'View Details',
      onClick: () => handleViewDetails(tenant),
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
      onClick: () => handleManageUsers(tenant),
    },
    {
      key: 'test',
      icon: <ApiOutlined />,
      label: 'Test DB Connection',
      onClick: () => handleTestConnectionFromDropdown(tenant),
    },
    {
      key: 'populate',
      icon: <DatabaseOutlined />,
      label: 'Populate Tenant Data',
      onClick: () => handlePopulateTenantData(tenant),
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

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <TenantManagementTutorial />;
  }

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

      {/* View Details Modal */}
      <Modal
        title="Tenant Details"
        open={viewDetailsModalOpen}
        onCancel={() => {
          setViewDetailsModalOpen(false);
          setViewingTenant(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setViewDetailsModalOpen(false);
            setViewingTenant(null);
          }}>
            Close
          </Button>,
          viewingTenant && (
            <Button key="edit" type="primary" onClick={() => {
              setViewDetailsModalOpen(false);
              handleEdit(viewingTenant);
            }}>
              Edit Tenant
            </Button>
          ),
        ]}
        width={700}
      >
        {viewingTenant && (
          <div className="mt-4">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500">Tenant ID</label>
                    <p className="font-medium">{viewingTenant.tenantId}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Tenant Name</label>
                    <p className="font-medium">{viewingTenant.tenantName}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Email</label>
                    <p className="font-medium">{viewingTenant.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Contact Person</label>
                    <p className="font-medium">{viewingTenant.contactPerson || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Phone</label>
                    <p className="font-medium">{viewingTenant.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Status</label>
                    <p>
                      <Tag color={viewingTenant.status === 'active' ? 'green' : 'gray'}>
                        {viewingTenant.status === 'active' ? '✅ Active' : '⏸️ Inactive'}
                      </Tag>
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Created Date</label>
                    <p className="font-medium">
                      {new Date(viewingTenant.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Created By</label>
                    <p className="font-medium">{viewingTenant.createdBy || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-4">Database Configuration</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500">Database Host</label>
                    <p className="font-medium">{viewingTenant.dbHost || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Database Name</label>
                    <p className="font-medium">{viewingTenant.dbName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Database Username</label>
                    <p className="font-medium">{viewingTenant.dbUsername || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Database Port</label>
                    <p className="font-medium">{viewingTenant.dbPort || 3306}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm text-gray-500">Database Password</label>
                    <p className="font-medium">••••••••</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

