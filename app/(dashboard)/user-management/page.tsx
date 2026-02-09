'use client';

import { useState, useEffect, Suspense } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Tag, Space, Dropdown, notification } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  LockOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useSearchParams } from 'next/navigation';
import { User, Tenant } from '@/lib/types';
import { useAuthStore } from '@/lib/store/authStore';
import { useTenantStore } from '@/lib/store/tenantStore';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import UserManagementTutorial from '@/components/tutorial/UserManagementTutorial';
import { Alert } from 'antd';

function UserManagementContent() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [resetPasswordModalOpen, setResetPasswordModalOpen] = useState(false);
  const [resettingPasswordFor, setResettingPasswordFor] = useState<User | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [resetPasswordForm] = Form.useForm();
  const [form] = Form.useForm();
  const { session } = useAuthStore();
  const { selectedTenantId } = useTenantStore();
  const { isTutorialMode } = useTutorialStore();
  const searchParams = useSearchParams();
  const tenantIdFromUrl = searchParams.get('tenantId');

  // Fetch tenants for super admin to display tenant names
  useEffect(() => {
    const fetchTenants = async () => {
      if (session?.user?.role === 'super_admin' && session) {
        try {
          const response = await api.get('/api/super-admin/tenants');
          const data = await response.json();
          if (data.success && data.data) {
            setTenants(data.data);
          }
        } catch (error) {
          console.error('Failed to load tenants', error);
        }
      }
    };
    fetchTenants();
  }, [session?.user?.role, session]);

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled or session hasn't hydrated yet
    if (isTutorialMode) return;
    if (!session?.user) return;

    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantIdFromUrl, selectedTenantId, session?.user?.role, isTutorialMode]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Determine tenantId based on user role:
      // 1. If tenantId is in URL (from tenant management), use it (highest priority)
      // 2. For super_admin: use selectedTenantId from tenant store
      // 3. For tenant_admin: use their session tenantId (required)
      const isSuperAdmin = session?.user?.role === 'super_admin';
      const tenantId = tenantIdFromUrl || (isSuperAdmin ? selectedTenantId : session?.user?.tenantId);
      
      // Security check: tenant_admin must have a tenantId
      if (!isSuperAdmin && !tenantId) {
        message.error('Unable to determine tenant. Please contact support.');
        setUsers([]);
        setLoading(false);
        return;
      }
      
      // Super admin can fetch all users if no tenant selected, but we prefer to show a message
      if (isSuperAdmin && !tenantId) {
        message.warning('Please select a tenant to view users');
        setUsers([]);
        setLoading(false);
        return;
      }
      
      const url = tenantId ? `/api/users?tenantId=${tenantId}` : '/api/users';
      
      const response = await api.get(url);
      const data = await response.json();
      if (data.success) {
        setUsers(data.data || []);
      } else {
        message.error(data.message || 'Failed to load users');
      }
    } catch (error) {
      message.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    form.setFieldsValue({ status: 'active' });
    setModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    // Don't set password field when editing
    const { password, ...userWithoutPassword } = user;
    form.setFieldsValue(userWithoutPassword);
    setModalOpen(true);
  };

  const handleResetPassword = (user: User) => {
    setResettingPasswordFor(user);
    resetPasswordForm.resetFields();
    setResetPasswordModalOpen(true);
  };

  const handleResetPasswordSubmit = async (values: any) => {
    if (!resettingPasswordFor) return;

    setLoading(true);
    try {
      const response = await api.put(`/api/users/${resettingPasswordFor.userId}`, {
        password: values.newPassword,
      });

      const data = await response.json();
      if (data.success) {
        message.success('Password reset successfully');
        setResetPasswordModalOpen(false);
        resetPasswordForm.resetFields();
        setResettingPasswordFor(null);
      } else {
        message.error(data.message || 'Failed to reset password');
      }
    } catch (error) {
      message.error('Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (user: User) => {
    // Prevent deletion of super admin users
    if (user.role === 'super_admin') {
      message.error('Super Admin users cannot be deleted');
      return;
    }

    // Prevent self-deletion
    if (user.email === session?.user?.email) {
      message.error('You cannot delete your own account');
      return;
    }

    Modal.confirm({
      title: 'Delete User',
      content: `Are you sure you want to delete user ${user.fullName}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          const response = await api.delete(`/api/users/${user.userId}`);
          const data = await response.json();
          if (data.success) {
            message.success('User deleted successfully');
            fetchUsers();
          } else {
            message.error(data.message || 'Failed to delete user');
          }
        } catch (error) {
          message.error('Failed to delete user');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const userData: any = {
        fullName: values.fullName,
        email: values.email,
        role: values.role,
        status: values.status,
        mfaPin: values.mfaPin || undefined,
      };

      // Only include password if provided (for create or when admin wants to change it)
      if (values.password) {
        userData.password = values.password;
      }

      // Determine tenantId for new users:
      // 1. If tenantId is in URL (from tenant management), use it (highest priority)
      // 2. For super_admin: use selectedTenantId from tenant store
      // 3. For tenant_admin: use their session tenantId (required)
      if (!editingUser) {
        const isSuperAdmin = session?.user?.role === 'super_admin';
        userData.tenantId = tenantIdFromUrl || (isSuperAdmin ? selectedTenantId : session?.user?.tenantId);
        
        // Security check: tenant_admin must have a tenantId
        if (!isSuperAdmin && !userData.tenantId) {
          message.error('Unable to determine tenant. Please contact support.');
          setLoading(false);
          return;
        }
        
        // Warn super admin if no tenant is selected
        if (isSuperAdmin && !userData.tenantId) {
          message.warning('Please select a tenant from the header dropdown before adding a user');
          setLoading(false);
          return;
        }
      }

      const url = editingUser
        ? `/api/users/${editingUser.userId}`
        : '/api/users';
      
      const response = editingUser
        ? await api.put(url, userData)
        : await api.post(url, userData);

      const data = await response.json();
      if (data.success) {
        message.success(`User ${editingUser ? 'updated' : 'created'} successfully`);
        setModalOpen(false);
        form.resetFields();
        fetchUsers();
      } else {
        // Check if this is a duplicate email error (409 status or specific message)
        if (response.status === 409 || data.message?.toLowerCase().includes('email already exists')) {
          notification.warning({
            message: 'Email Already Exists',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  {data.message || 'This email address is already registered in the system.'}
                </div>
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Suggestions:</div>
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                    <li>Use a different email address</li>
                    <li>Check if the user already exists in the system</li>
                    <li>If updating, ensure you're editing the correct user</li>
                    <li>Contact system administrator if you believe this is an error</li>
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
        } else {
          message.error(data.message || 'Operation failed');
        }
      }
    } catch (error) {
      message.error('Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      super_admin: 'red',
      tenant_admin: 'purple',
      operator: 'blue',
      viewer: 'default',
    };
    return colors[role] || 'default';
  };

  const getActionMenuItems = (user: User): MenuProps['items'] => [
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit User',
      onClick: () => handleEdit(user),
    },
    {
      key: 'reset',
      icon: <LockOutlined />,
      label: 'Reset Password',
      onClick: () => handleResetPassword(user),
    },
    { type: 'divider' },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete User',
      danger: true,
      onClick: () => handleDelete(user),
      disabled: user.email === session?.user?.email || user.role === 'super_admin',
    },
  ];

  const columns: ColumnsType<User> = [
    {
      title: 'User ID',
      dataIndex: 'userId',
      key: 'userId',
      width: 100,
    },
    {
      title: 'Full Name',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a, b) => a.fullName.localeCompare(b.fullName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={getRoleColor(role)}>
          {role.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Super Admin', value: 'super_admin' },
        { text: 'Tenant Admin', value: 'tenant_admin' },
        { text: 'Operator', value: 'operator' },
        { text: 'Viewer', value: 'viewer' },
      ],
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '✅ Active' : '⏸️ Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => dayjs(date).format('MMM DD, YYYY'),
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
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
    return <UserManagementTutorial />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          Add User
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={users}
          rowKey="userId"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} users`,
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingUser ? 'Edit User' : 'Add New User'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          {!editingUser && (() => {
            const isSuperAdmin = session?.user?.role === 'super_admin';
            const targetTenantId = tenantIdFromUrl || (isSuperAdmin ? selectedTenantId : session?.user?.tenantId);
            const targetTenant = tenants.find(t => t.tenantId === targetTenantId);
            const tenantName = targetTenant?.tenantName || session?.user?.tenantName;
            
            if (isSuperAdmin && !targetTenantId) {
              return (
                <Alert
                  message="No Tenant Selected"
                  description="Please select a tenant from the dropdown in the header before adding a user."
                  type="warning"
                  showIcon
                  className="mb-4"
                />
              );
            }
            
            if (targetTenantId) {
              return (
                <Alert
                  message={`User will be added to: ${tenantName || targetTenantId}`}
                  description={isSuperAdmin ? "You can change the tenant selection from the header dropdown." : "This user will belong to your tenant."}
                  type="info"
                  showIcon
                  className="mb-4"
                />
              );
            }
            
            return null;
          })()}
          
          <Form.Item
            name="fullName"
            label="Full Name"
            rules={[
              { required: true, message: 'Name is required' },
              { min: 3, max: 100, message: 'Name must be 3-100 characters' },
            ]}
          >
            <Input placeholder="Enter full name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input placeholder="user@company.com" disabled={!!editingUser} />
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Role is required' }]}
          >
            <Select
              options={[
                { value: 'tenant_admin', label: 'Tenant Admin' },
                { value: 'operator', label: 'Operator' },
                { value: 'viewer', label: 'Viewer' },
              ]}
            />
          </Form.Item>

          {!editingUser && (
            <>
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: 'Password is required' },
                  { min: 8, message: 'Password must be at least 8 characters' },
                ]}
              >
                <Input.Password placeholder="Enter password" />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="Confirm Password"
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Please confirm password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="Confirm password" />
              </Form.Item>
            </>
          )}

          {editingUser && (
            <Form.Item
              name="password"
              label="Change Password (Optional)"
              tooltip="Leave blank to keep current password. Enter new password to change it."
              rules={[
                { min: 8, message: 'Password must be at least 8 characters' },
              ]}
            >
              <Input.Password placeholder="Enter new password (optional)" />
            </Form.Item>
          )}

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="active">Active</Select.Option>
              <Select.Option value="inactive">Inactive</Select.Option>
            </Select>
          </Form.Item>

          {/* MFA PIN: only shown for super_admin users (no tenant) */}
          {editingUser && !editingUser.tenantId && (
            <Form.Item
              name="mfaPin"
              label="MFA PIN"
              tooltip="MFA PIN for super admin login. Leave blank to keep default (123456)."
            >
              <Input placeholder="Enter MFA PIN (e.g. 123456)" maxLength={10} />
            </Form.Item>
          )}

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                disabled={!editingUser && (() => {
                  // Disable submit button if super admin hasn't selected a tenant
                  const isSuperAdmin = session?.user?.role === 'super_admin';
                  const targetTenantId = tenantIdFromUrl || (isSuperAdmin ? selectedTenantId : session?.user?.tenantId);
                  return isSuperAdmin && !targetTenantId;
                })()}
              >
                {editingUser ? 'Update User' : 'Add User'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        title="Reset Password"
        open={resetPasswordModalOpen}
        onCancel={() => {
          setResetPasswordModalOpen(false);
          resetPasswordForm.resetFields();
          setResettingPasswordFor(null);
        }}
        footer={null}
        width={500}
      >
        {resettingPasswordFor && (
          <div>
            <p className="mb-4 text-gray-600">
              Reset password for <strong>{resettingPasswordFor.fullName}</strong> ({resettingPasswordFor.email})
            </p>
            <Form
              form={resetPasswordForm}
              layout="vertical"
              onFinish={handleResetPasswordSubmit}
            >
              <Form.Item
                name="newPassword"
                label="New Password"
                rules={[
                  { required: true, message: 'New password is required' },
                  { min: 8, message: 'Password must be at least 8 characters' },
                ]}
              >
                <Input.Password placeholder="Enter new password" />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="Confirm New Password"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: 'Please confirm password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="Confirm new password" />
              </Form.Item>

              <Form.Item className="mb-0 mt-6">
                <Space className="w-full justify-end">
                  <Button onClick={() => {
                    setResetPasswordModalOpen(false);
                    resetPasswordForm.resetFields();
                    setResettingPasswordFor(null);
                  }}>
                    Cancel
                  </Button>
                  <Button type="primary" htmlType="submit" loading={loading}>
                    Reset Password
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function UserManagementPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UserManagementContent />
    </Suspense>
  );
}
