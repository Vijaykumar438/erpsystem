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
  CheckCircleOutlined,
  SafetyOutlined,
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
  const [validatingSchema, setValidatingSchema] = useState(false);
  const [schemaValidationModalOpen, setSchemaValidationModalOpen] = useState(false);
  const [schemaValidationData, setSchemaValidationData] = useState<any>(null);
  const [updatingSchema, setUpdatingSchema] = useState(false);
  const [executionProgress, setExecutionProgress] = useState<any>(null);
  const [progressPolling, setProgressPolling] = useState<NodeJS.Timeout | null>(null);
  const [form] = Form.useForm();
  const { session } = useAuthStore();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    fetchTenants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTutorialMode]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (progressPolling) {
        clearInterval(progressPolling);
      }
    };
  }, [progressPolling]);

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

  const handleValidateSchema = async () => {
    const values = form.getFieldsValue(['dbHost', 'dbName', 'dbUsername', 'dbPassword', 'dbPort']);
    
    if (connectionStatus !== 'success') {
      message.warning('Please test connection first');
      return;
    }

    setValidatingSchema(true);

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

      const response = await api.post('/api/setup/validate-tenant-schema', requestBody);
      const data = await response.json();
      
      if (data.success) {
        setSchemaValidationData(data);
        setSchemaValidationModalOpen(true);
      } else {
        message.error(data.message || 'Failed to validate schema');
      }
    } catch (error) {
      message.error('Failed to validate schema');
    } finally {
      setValidatingSchema(false);
    }
  };

  const handleApproveSchemaUpdate = async (resumeOperations?: any[]) => {
    if (!schemaValidationData && !resumeOperations) {
      message.warning('No schema validation data available');
      return;
    }

    setUpdatingSchema(true);
    setExecutionProgress(null);

    try {
      // Use operations from validation data if available and not resuming
      const operationsToUse = resumeOperations || schemaValidationData?.operations || [];
      
      if (!resumeOperations && operationsToUse.length === 0) {
        message.warning('No operations to execute. Schema is already up to date.');
        setUpdatingSchema(false);
        return;
      }

      const requestBody = editingTenant?.tenantId
        ? { 
            tenantId: editingTenant.tenantId,
            ...(operationsToUse.length > 0 && { operations: operationsToUse })
          }
        : {
            dbHost: form.getFieldValue('dbHost'),
            dbName: form.getFieldValue('dbName'),
            dbUsername: form.getFieldValue('dbUsername'),
            dbPassword: form.getFieldValue('dbPassword'),
            dbPort: form.getFieldValue('dbPort') || 3306,
            ...(operationsToUse.length > 0 && { operations: operationsToUse })
          };

      const response = await api.post('/api/setup/update-tenant-schema', requestBody);
      const data = await response.json();
      
      if (data.success) {
        setExecutionProgress(data);
        
        if (data.progress.percentage === 100 && data.progress.failed === 0) {
          // All operations completed successfully
          setSchemaStatus('success');
          setSchemaValidationModalOpen(false);
          setSchemaValidationData(null);
          setExecutionProgress(null);
          message.success(data.message || 'Schema updated successfully!');
        } else if (data.canResume) {
          // Some operations failed or are pending - show progress
          message.warning(`${data.progress.completed} completed, ${data.progress.failed} failed. You can retry failed operations.`);
        }
      } else {
        message.error(data.message || 'Failed to update schema');
      }
    } catch (error) {
      message.error('Failed to update schema');
    } finally {
      setUpdatingSchema(false);
    }
  };

  const handleRetryFailed = () => {
    if (!executionProgress) {
      message.warning('No execution progress available');
      return;
    }
    
    const failedOperations = executionProgress.operations?.filter(
      (op: any) => op.status === 'failed'
    ) || [];
    
    if (failedOperations.length === 0) {
      message.info('No failed operations to retry');
      return;
    }

    // Reset failed operations to pending and retry
    const operationsToRetry = failedOperations.map((op: any) => ({
      ...op,
      status: 'pending' as const,
      error: undefined,
    }));

    handleApproveSchemaUpdate(operationsToRetry);
  };

  const handleResumeExecution = () => {
    if (!executionProgress) {
      message.warning('No execution progress available');
      return;
    }
    
    const pendingOperations = executionProgress.operations?.filter(
      (op: any) => op.status === 'pending' || op.status === 'failed'
    ) || [];
    
    if (pendingOperations.length === 0) {
      message.info('No pending or failed operations to resume');
      return;
    }

    // Reset status to pending for resume
    const operationsToResume = pendingOperations.map((op: any) => ({
      ...op,
      status: 'pending' as const,
      error: op.status === 'failed' ? undefined : op.error, // Clear error only for failed ops
    }));

    handleApproveSchemaUpdate(operationsToResume);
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
                disabled={validatingSchema || updatingSchema}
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
                icon={<SafetyOutlined />}
                onClick={handleValidateSchema}
                loading={validatingSchema || updatingSchema}
                disabled={connectionStatus !== 'success' || schemaStatus === 'success'}
                className={schemaStatus === 'success' ? 'bg-green-500' : ''}
              >
                {schemaStatus === 'success' ? '✅ Schema Validated' :
                 validatingSchema ? 'Validating Schema...' :
                 updatingSchema ? 'Updating Schema...' :
                 'Validate & Update Schema'}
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

      {/* Schema Validation & Approval Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <SafetyOutlined className="text-blue-500" />
            <span>Schema Validation & Approval</span>
          </div>
        }
        open={schemaValidationModalOpen}
        onCancel={() => {
          setSchemaValidationModalOpen(false);
          setSchemaValidationData(null);
        }}
        footer={null}
        width={900}
        style={{ top: 20 }}
      >
        {schemaValidationData && (
          <div className="mt-4">
            {/* Summary Section */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-800">Validation Summary</h3>
                <Tag color={schemaValidationData.summary.hasChanges ? 'orange' : 'green'} className="text-sm">
                  {schemaValidationData.summary.hasChanges ? 'Changes Required' : 'Schema Up to Date'}
                </Tag>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Required Tables</div>
                  <div className="text-lg font-semibold">{schemaValidationData.summary.totalRequiredTables}</div>
                </div>
                <div>
                  <div className="text-gray-600">Existing Tables</div>
                  <div className="text-lg font-semibold text-green-600">{schemaValidationData.summary.existingTables}</div>
                </div>
                <div>
                  <div className="text-gray-600">Tables to Create</div>
                  <div className="text-lg font-semibold text-orange-600">{schemaValidationData.summary.missingTables}</div>
                </div>
                <div>
                  <div className="text-gray-600">Columns to Add</div>
                  <div className="text-lg font-semibold text-orange-600">{schemaValidationData.summary.totalColumnsToAdd}</div>
                </div>
              </div>
            </div>

            {schemaValidationData.summary?.hasChanges ? (
              <>
                {/* Current Structure Section */}
                <div className="mb-6">
                  <h3 className="text-md font-semibold mb-3 text-gray-700">Current Database Structure</h3>
                  <div className="border rounded-lg p-4 bg-gray-50 max-h-60 overflow-y-auto">
                    {schemaValidationData.currentStructure && Object.keys(schemaValidationData.currentStructure).length > 0 ? (
                      <div className="space-y-2">
                        {Object.entries(schemaValidationData.currentStructure).map(([tableName, tableInfo]: [string, any]) => (
                          <div key={tableName} className="pb-2 border-b last:border-b-0">
                            <div className="flex items-center gap-2 mb-1">
                              <CheckCircleOutlined className="text-green-500" />
                              <span className="font-medium text-sm">{tableInfo.originalName || tableName}</span>
                              <Tag>{tableInfo.columns?.length || 0} columns</Tag>
                            </div>
                            <div className="ml-6 text-xs text-gray-600">
                              {tableInfo.columns?.slice(0, 5).map((col: any) => col.name).filter(Boolean).join(', ')}
                              {tableInfo.columns?.length > 5 && '...'}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-500 text-sm">No tables found in database</div>
                    )}
                  </div>
                </div>

                {/* Expected Structure Section */}
                <div className="mb-6">
                  <h3 className="text-md font-semibold mb-3 text-gray-700">Expected Structure for ERP Application</h3>
                  <div className="border rounded-lg p-4 bg-blue-50 max-h-60 overflow-y-auto">
                    {schemaValidationData.expectedStructure ? (
                      <div className="space-y-2">
                        {Object.entries(schemaValidationData.expectedStructure).map(([tableName, tableInfo]: [string, any]) => {
                          const exists = schemaValidationData.currentStructure?.[tableName.toLowerCase()]?.exists;
                          return (
                            <div key={tableName} className="pb-2 border-b last:border-b-0">
                              <div className="flex items-center gap-2 mb-1">
                                {exists ? (
                                  <CheckCircleOutlined className="text-green-500" />
                                ) : (
                                  <span className="text-red-500">✗</span>
                                )}
                                <span className={`font-medium text-sm ${exists ? '' : 'text-red-600'}`}>{tableName}</span>
                              <Tag color={exists ? 'green' : 'red'}>
                                {Array.isArray(tableInfo.columns) ? tableInfo.columns.length : 0} columns
                              </Tag>
                              </div>
                              <div className="ml-6 text-xs text-gray-600">
                                {Array.isArray(tableInfo.columns) ? tableInfo.columns.slice(0, 5).join(', ') : ''}
                                {Array.isArray(tableInfo.columns) && tableInfo.columns.length > 5 && '...'}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-gray-500 text-sm">Expected structure data not available</div>
                    )}
                  </div>
                </div>

                {/* Changes to be Made Section */}
                <div className="mb-6">
                  <h3 className="text-md font-semibold mb-3 text-gray-700">Changes to be Made</h3>
                  
                  {/* Tables to Create */}
                  {schemaValidationData.changes?.createTables && schemaValidationData.changes.createTables.length > 0 && (
                    <div className="mb-4 border rounded-lg p-4 bg-orange-50">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-orange-600 font-semibold">CREATE TABLE ({schemaValidationData.changes.createTables.length})</span>
                      </div>
                      <div className="space-y-1">
                        {schemaValidationData.changes.createTables.map((change: any, idx: number) => (
                          <div key={idx} className="text-sm text-gray-700 pl-4">
                            • <code className="bg-white px-2 py-1 rounded text-xs">{change.table}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Columns to Add */}
                  {schemaValidationData.changes?.alterTables && schemaValidationData.changes.alterTables.length > 0 && (
                    <div className="mb-4 border rounded-lg p-4 bg-yellow-50">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-yellow-600 font-semibold">ALTER TABLE ({schemaValidationData.changes.alterTables.length} tables)</span>
                      </div>
                      <div className="space-y-3 max-h-48 overflow-y-auto">
                        {schemaValidationData.changes.alterTables.map((alter: any, idx: number) => (
                          <div key={idx} className="border-l-2 border-yellow-400 pl-3">
                            <div className="font-medium text-sm mb-1">
                              Table: <code className="bg-white px-1 rounded">{alter.table}</code>
                            </div>
                            <div className="text-xs text-gray-600 space-y-1">
                              {alter.columns.map((col: any, colIdx: number) => (
                                <div key={colIdx} className="pl-2">
                                  • Add column: <code className="bg-white px-1 rounded">{col.column}</code>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Warning and Approval - Only show if not executing */}
                {!executionProgress && (
                  <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start gap-2 mb-2">
                      <span className="text-yellow-600 text-lg">⚠️</span>
                      <div>
                        <div className="font-semibold text-yellow-800 mb-1">Important Notice</div>
                        <div className="text-sm text-yellow-700">
                          The following changes will be made to the database:
                          <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>{schemaValidationData.summary?.missingTables || 0} new table(s) will be created</li>
                            <li>{schemaValidationData.summary?.totalColumnsToAdd || 0} column(s) will be added to existing tables</li>
                            <li>Existing data will be preserved</li>
                            <li>This operation cannot be easily undone</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    onClick={() => {
                      setSchemaValidationModalOpen(false);
                      setSchemaValidationData(null);
                      setExecutionProgress(null);
                      if (progressPolling) {
                        clearInterval(progressPolling);
                        setProgressPolling(null);
                      }
                    }}
                    disabled={updatingSchema}
                  >
                    {executionProgress ? 'Close' : 'Cancel'}
                  </Button>
                  {executionProgress && executionProgress.canResume ? (
                    <>
                      <Button
                        onClick={handleRetryFailed}
                        disabled={updatingSchema || executionProgress.progress.failed === 0}
                      >
                        Retry Failed ({executionProgress.progress.failed})
                      </Button>
                      <Button
                        type="primary"
                        onClick={handleResumeExecution}
                        loading={updatingSchema}
                        disabled={executionProgress.progress.pending === 0 && executionProgress.progress.failed === 0}
                      >
                        Resume Execution
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="primary"
                      icon={<CheckCircleOutlined />}
                      onClick={() => handleApproveSchemaUpdate()}
                      loading={updatingSchema}
                      className="bg-blue-600"
                      disabled={executionProgress !== null}
                    >
                      {updatingSchema ? 'Executing...' : 'Approve & Execute Changes'}
                    </Button>
                  )}
                </div>

                {/* Execution Progress Section */}
                {executionProgress && (
                  <div className="mt-6 pt-4 border-t">
                    <h3 className="text-md font-semibold mb-3 text-gray-700">Execution Progress</h3>
                    
                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">
                          {executionProgress.progress.completed} of {executionProgress.progress.total} operations completed
                        </span>
                        <span className="text-sm text-gray-600">
                          {executionProgress.progress.percentage}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${executionProgress.progress.percentage}%` }}
                        ></div>
                      </div>
                      <div className="flex gap-4 mt-2 text-xs text-gray-600">
                        <span>✓ Completed: {executionProgress.progress.completed}</span>
                        <span className="text-red-600">✗ Failed: {executionProgress.progress.failed}</span>
                        <span className="text-yellow-600">⏳ Pending: {executionProgress.progress.pending}</span>
                        {executionProgress.progress.inProgress > 0 && (
                          <span className="text-blue-600">⟳ In Progress: {executionProgress.progress.inProgress}</span>
                        )}
                      </div>
                    </div>

                    {/* Operations List */}
                    <div className="border rounded-lg p-4 bg-gray-50 max-h-96 overflow-y-auto">
                      <div className="space-y-2">
                        {executionProgress.operations && Array.isArray(executionProgress.operations) && executionProgress.operations.length > 0 ? (
                          executionProgress.operations.map((operation: any, idx: number) => {
                          const getStatusIcon = () => {
                            switch (operation.status) {
                              case 'completed':
                                return <CheckCircleOutlined className="text-green-500" />;
                              case 'failed':
                                return <span className="text-red-500">✗</span>;
                              case 'in_progress':
                                return <span className="text-blue-500 animate-spin">⟳</span>;
                              case 'pending':
                                return <span className="text-gray-400">○</span>;
                              default:
                                return <span className="text-gray-400">○</span>;
                            }
                          };

                          const getStatusColor = () => {
                            switch (operation.status) {
                              case 'completed':
                                return 'text-green-600 bg-green-50';
                              case 'failed':
                                return 'text-red-600 bg-red-50';
                              case 'in_progress':
                                return 'text-blue-600 bg-blue-50';
                              case 'pending':
                                return 'text-gray-600 bg-gray-50';
                              default:
                                return 'text-gray-600 bg-gray-50';
                            }
                          };

                          return (
                            <div
                              key={operation.id || idx}
                              className={`p-3 rounded border ${getStatusColor()}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2 flex-1">
                                  {getStatusIcon()}
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-medium text-sm">
                                        {operation.type === 'create_table' ? 'CREATE TABLE' : 'ALTER TABLE'}
                                      </span>
                                      <Tag color={
                                        operation.status === 'completed' ? 'green' :
                                        operation.status === 'failed' ? 'red' :
                                        operation.status === 'in_progress' ? 'blue' : 'default'
                                      }>
                                        {operation.status}
                                      </Tag>
                                    </div>
                                    <div className="text-xs text-gray-700">
                                      <code className="bg-white px-1 rounded">{operation.table}</code>
                                      {operation.column && (
                                        <>
                                          {' → '}
                                          <code className="bg-white px-1 rounded">{operation.column}</code>
                                        </>
                                      )}
                                    </div>
                                    {operation.error && (
                                      <div className="mt-1 text-xs text-red-600">
                                        Error: {operation.error}
                                      </div>
                                    )}
                                    {operation.retryCount && operation.retryCount > 0 && (
                                      <div className="mt-1 text-xs text-gray-500">
                                        Retry attempt: {operation.retryCount}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                {operation.status === 'failed' && (
                                  <Button
                                    size="small"
                                    onClick={() => {
                                      const retryOp = [{ ...operation, status: 'pending', error: undefined }];
                                      handleApproveSchemaUpdate(retryOp);
                                    }}
                                    disabled={updatingSchema}
                                  >
                                    Retry
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })
                        ) : (
                          <div className="text-center text-gray-500 py-4">
                            No operations to display
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <CheckCircleOutlined className="text-5xl text-green-500 mb-4" />
                <div className="text-lg font-semibold text-gray-800 mb-2">Schema is Up to Date</div>
                <div className="text-sm text-gray-600 mb-4">
                  All required tables and columns are present in the database.
                </div>
                <Button
                  type="primary"
                  onClick={() => {
                    setSchemaValidationModalOpen(false);
                    setSchemaValidationData(null);
                    setSchemaStatus('success');
                  }}
                >
                  Close
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

