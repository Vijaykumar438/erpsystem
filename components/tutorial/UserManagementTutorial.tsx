'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, UserOutlined, LockOutlined,
  LoginOutlined, SafetyOutlined, TeamOutlined,
  EditOutlined, DeleteOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function UserManagementTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-blue-600" />
          <div>
            <Title level={2} className="!mb-0">User Management - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to managing users, roles, and permissions in the ERP system</Text>
          </div>
        </div>
      </Card>

      {/* User Management: Admin Module - PROMINENT */}
      <Card className="border-2 border-blue-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-blue-500" />
            User Management: System Administration
          </Title>
          <Tag color="blue" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          User Management is an <strong>admin module</strong> - it manages users, roles, and permissions in the ERP system. 
          Only admins can access this page. Use this to create users, assign roles (Admin, Manager, Operator), set permissions, 
          and manage user access to system features.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-blue-400">
              <UserOutlined className="text-5xl text-blue-600 mb-2" />
              <div className="text-xl font-bold text-blue-600">User Management</div>
              <div className="text-sm text-gray-600 mt-2">Admin Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300 bg-blue-50"
            >
              <UserOutlined className="text-2xl text-blue-600 mb-2" />
              <Text strong className="text-xs block">User Management</Text>
              <Text type="secondary" className="text-xs">Create and manage users</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/settings')}
            >
              <SafetyOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Settings</Text>
              <Text type="secondary" className="text-xs">Configure system settings</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-purple-300"
              onClick={() => router.push('/audit-log')}
            >
              <LockOutlined className="text-2xl text-purple-500 mb-2" />
              <Text strong className="text-xs block">Audit Log</Text>
              <Text type="secondary" className="text-xs">Track user activities</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Admin Module - Admin Access Only"
          description="User Management is accessible only to admins. Use this to create users, assign roles (Admin, Manager, Operator), set permissions, and manage user access. Each role has different permissions - admins have full access, managers have operational access, and operators have limited access."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          {`What's Next After Managing Users?`}
        </Title>
        <Paragraph>
          After managing users, here are related admin pages:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/settings')}
          >
            <div className="flex items-center gap-3">
              <SafetyOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Settings</Text>
                <br />
                <Text type="secondary" className="text-sm">Configure system settings and preferences</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/settings');
              }}
            >
              Go to Settings
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/audit-log')}
          >
            <div className="flex items-center gap-3">
              <LockOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Audit Log</Text>
                <br />
                <Text type="secondary" className="text-sm">Review user activities and system changes</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/audit-log');
              }}
            >
              Go to Audit Log
            </Button>
          </Card>
        </div>
      </Card>

      {/* Prerequisites */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Prerequisites
        </Title>
        <Alert
          message="Before managing users, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Admin or Super Admin access to the system',
            'User information ready (name, email, role)',
            'Understanding of user roles and their permissions',
            'Access to User Management page',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Purpose */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is User Management?
        </Title>
        <Paragraph>
          The User Management module allows administrators to manage users, roles, and access control in the ERP system. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Create new user accounts',
            'Edit user information (name, role, status)',
            'Assign roles to users (Tenant Admin, Operator, Viewer)',
            'Manage user status (Active, Inactive)',
            'Reset user passwords',
            'Delete user accounts (with restrictions)',
            'View all users in the system',
            'Filter users by role',
            'Sort users by name or creation date',
            'Track user creation dates',
            'Ensure proper access control',
            'Maintain security and compliance',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-blue-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* User Roles */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding User Roles
        </Title>
        
        <Alert
          message="Role-Based Access Control"
          description="Users are assigned roles that determine their access level and permissions in the ERP system."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              role: 'Super Admin',
              color: 'red',
              description: 'Highest level of access. Can manage all tenants, users, and system settings. Has full system access.',
              permissions: 'Manage all tenants, all users, system configuration, access all features',
              restrictions: 'Cannot be deleted. Only super admins can manage other super admins.',
            },
            {
              role: 'Tenant Admin',
              color: 'purple',
              description: 'Administrator for a specific tenant. Can manage tenant users, settings, and operations.',
              permissions: 'Manage tenant users, tenant settings, all tenant operations, reports',
              restrictions: 'Limited to their assigned tenant. Cannot access other tenants.',
            },
            {
              role: 'Operator',
              color: 'blue',
              description: 'Operational user who can perform day-to-day operations like creating orders, managing production, etc.',
              permissions: 'Create and manage orders, production operations, inventory operations, quality checks',
              restrictions: 'Cannot manage users or system settings. Limited to operational tasks.',
            },
            {
              role: 'Viewer',
              color: 'default',
              description: 'Read-only access. Can view data and reports but cannot make changes.',
              permissions: 'View all data, reports, dashboards, read-only access to all modules',
              restrictions: 'Cannot create, edit, or delete any data. View-only access.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color}>
                    <Text strong>{item.role.toUpperCase()}</Text>
                  </Tag>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Permissions: {item.permissions}</Text>
                <Text type="secondary">Restrictions: {item.restrictions}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* User Status */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding User Status
        </Title>
        
        <List
          dataSource={[
            {
              status: 'Active',
              color: 'green',
              description: 'User account is active and can log in to the system. User has full access based on their role.',
              action: 'User can log in and use the system normally.',
            },
            {
              status: 'Inactive',
              color: 'red',
              description: 'User account is inactive and cannot log in. User access is temporarily disabled.',
              action: 'User cannot log in. Access is blocked until status is changed to Active.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color}>
                    <Text strong>{item.status.toUpperCase()}</Text>
                  </Tag>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Step-by-Step: Creating a User */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Step-by-Step: Creating a New User
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "Add User"',
              description: `Click the blue "Add User" button in the top-right corner of the page.`,
            },
            {
              title: 'Enter User Information',
              description: (
                <div className="space-y-2">
                  <Text>Fill in user details:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Full Name: Enter the user\'s full name (3-100 characters)',
                      'Email Address: Enter a valid email address (must be unique)',
                      'Role: Select the user\'s role (Tenant Admin, Operator, or Viewer)',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              title: 'Set Password',
              description: (
                <div className="space-y-2">
                  <Text>Set initial password:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Password: Enter password (minimum 8 characters)',
                      'Confirm Password: Re-enter the same password to confirm',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              title: 'Set Status',
              description: 'Select user status: Active (user can log in immediately) or Inactive (user cannot log in).',
            },
            {
              title: 'Save User',
              description: `Click "Add User" to create the user account. The user will be added to the system and can log in (if status is Active).`,
            },
          ]}
        />
      </Card>

      {/* Step-by-Step: Editing a User */}
      <Card>
        <Title level={3}>
          <EditOutlined className="mr-2 text-blue-500" />
          Step-by-Step: Editing a User
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the User',
              description: 'Locate the user you want to edit in the table. You can use filters or sorting to find them easily.',
            },
            {
              title: 'Click Actions Menu',
              description: `Click the three-dot menu (⋯) button in the Actions column for the user you want to edit.`,
            },
            {
              title: 'Select "Edit User"',
              description: `Click "Edit User" from the dropdown menu. The edit modal will open with the user's current information.`,
            },
            {
              title: 'Update Information',
              description: (
                <div className="space-y-2">
                  <Text>Update user details as needed:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Full Name: Can be updated',
                      'Email: Cannot be changed (disabled field)',
                      'Role: Can be changed to a different role',
                      'Status: Can be changed between Active and Inactive',
                      'Password: Optional - leave blank to keep current password, or enter new password to change it',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              title: 'Save Changes',
              description: `Click "Update User" to save the changes. The user information will be updated in the system.`,
            },
          ]}
        />
      </Card>

      {/* Resetting Password */}
      <Card>
        <Title level={3}>
          <LockOutlined className="mr-2 text-blue-500" />
          Resetting User Password
        </Title>
        
        <Alert
          message="Password Reset"
          description="Administrators can reset passwords for any user. This is useful when users forget their passwords or need password changes."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the User',
              description: 'Locate the user whose password you want to reset in the table.',
            },
            {
              title: 'Click Actions Menu',
              description: `Click the three-dot menu (⋯) button in the Actions column.`,
            },
            {
              title: 'Select "Reset Password"',
              description: `Click "Reset Password" from the dropdown menu. The reset password modal will open.`,
            },
            {
              title: 'Enter New Password',
              description: (
                <div className="space-y-2">
                  <Text>Set the new password:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'New Password: Enter the new password (minimum 8 characters)',
                      'Confirm New Password: Re-enter the new password to confirm',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              title: 'Reset Password',
              description: `Click "Reset Password" to update the user's password. The user can now log in with the new password.`,
            },
          ]}
        />

        <Divider />

        <Alert
          message="Password Security"
          description="Passwords must be at least 8 characters long. Encourage users to use strong passwords with a mix of letters, numbers, and special characters."
          type="warning"
          showIcon
        />
      </Card>

      {/* Deleting Users */}
      <Card>
        <Title level={3}>
          <DeleteOutlined className="mr-2 text-red-500" />
          Deleting Users
        </Title>
        
        <Alert
          message="User Deletion Restrictions"
          description="Certain users cannot be deleted for security and system integrity reasons."
          type="warning"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              restriction: 'Super Admin Users',
              description: 'Super Admin users cannot be deleted. This prevents accidental deletion of critical admin accounts.',
              reason: 'Super Admins have system-wide access and are essential for system management.',
            },
            {
              restriction: 'Your Own Account',
              description: 'You cannot delete your own account. This prevents accidental self-deletion.',
              reason: 'Prevents locking yourself out of the system.',
            },
            {
              restriction: 'Other Users',
              description: 'All other users (Tenant Admin, Operator, Viewer) can be deleted by administrators.',
              reason: 'Allows administrators to remove users who no longer need access.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-red-600">{item.restriction}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Reason: {item.reason}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the User',
              description: 'Locate the user you want to delete in the table.',
            },
            {
              title: 'Click Actions Menu',
              description: `Click the three-dot menu (⋯) button in the Actions column.`,
            },
            {
              title: 'Select "Delete User"',
              description: `Click "Delete User" from the dropdown menu. Note: This option is disabled for Super Admins and your own account.`,
            },
            {
              title: 'Confirm Deletion',
              description: 'A confirmation dialog will appear. Review the user information and click "Yes, Delete" to confirm. This action cannot be undone.',
            },
            {
              title: 'User Deleted',
              description: 'The user account will be permanently deleted from the system. The user will no longer be able to log in.',
            },
          ]}
        />
      </Card>

      {/* Table Columns */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Understanding the Table Columns
        </Title>
        
        <List
          dataSource={[
            {
              column: 'User ID',
              description: 'Unique identifier for the user. Auto-generated by the system.',
            },
            {
              column: 'Full Name',
              description: 'Full name of the user. Sortable column - click header to sort alphabetically.',
            },
            {
              column: 'Email',
              description: 'Email address of the user. Used for login and must be unique.',
            },
            {
              column: 'Role',
              description: (
                <div>
                  <Text>User role with color-coded tags:</Text>
                  <br />
                  <Tag color="red">SUPER ADMIN</Tag> - System-wide administrator
                  <br />
                  <Tag color="purple">TENANT ADMIN</Tag> - Tenant administrator
                  <br />
                  <Tag color="blue">OPERATOR</Tag> - Operational user
                  <br />
                  <Tag color="default">VIEWER</Tag> - Read-only user
                  <br />
                  <Text type="secondary">Filterable column - click filter icon to filter by role.</Text>
                </div>
              ),
            },
            {
              column: 'Status',
              description: (
                <div>
                  <Text>User status with color-coded tags:</Text>
                  <br />
                  <Tag color="green">✅ Active</Tag> - User can log in
                  <br />
                  <Tag color="red">⏸️ Inactive</Tag> - User cannot log in
                </div>
              ),
            },
            {
              column: 'Created',
              description: 'Date when the user account was created. Sortable column - click header to sort by date.',
            },
            {
              column: 'Actions',
              description: 'Three-dot menu (⋯) with options: Edit User, Reset Password, Delete User. Click to see available actions.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Form Fields Explained */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Form Fields Explained
        </Title>
        
        <Divider orientation="left">Required Fields (Create User)</Divider>
        <List
          dataSource={[
            {
              field: 'Full Name',
              description: 'User\'s full name. Must be 3-100 characters long. Required for all users.',
            },
            {
              field: 'Email Address',
              description: 'User\'s email address. Must be a valid email format and unique in the system. Used for login. Cannot be changed after creation.',
            },
            {
              field: 'Role',
              description: 'User role: Tenant Admin, Operator, or Viewer. Determines user permissions and access level.',
            },
            {
              field: 'Password',
              description: 'Initial password for the user. Must be at least 8 characters long. Required when creating a new user.',
            },
            {
              field: 'Confirm Password',
              description: 'Re-enter the password to confirm it matches. Must match the password field exactly.',
            },
            {
              field: 'Status',
              description: 'User status: Active (can log in) or Inactive (cannot log in). Defaults to Active.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Optional Fields (Edit User)</Divider>
        <List
          dataSource={[
            {
              field: 'Change Password',
              description: 'Optional field when editing. Leave blank to keep current password. Enter new password (minimum 8 characters) to change it.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-gray-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Security Best Practices */}
      <Card>
        <Title level={3}>
          <SafetyOutlined className="mr-2 text-green-500" />
          Security Best Practices
        </Title>
        
        <Alert
          message="User Security"
          description="Follow these best practices to maintain system security and protect user accounts."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            'Use strong passwords (minimum 8 characters, mix of letters, numbers, special characters)',
            'Never share user passwords',
            'Reset passwords immediately if compromised',
            'Deactivate user accounts when users leave the organization',
            'Review user access regularly',
            'Assign roles based on least privilege principle (minimum access needed)',
            'Keep Super Admin accounts to a minimum',
            'Monitor user activity and access',
            'Delete unused or unnecessary user accounts',
            'Use unique email addresses for each user',
            'Keep user information up-to-date',
            'Train users on password security',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-blue-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          {`After managing users, here's what typically happens:`}
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>User Created</Text>
                  <br />
                  <Text type="secondary">New user account is created with assigned role and status. User receives credentials (if applicable).</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>User Login</Text>
                  <br />
                  <Text type="secondary">User logs in with their email and password. System verifies credentials and role.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Access Granted</Text>
                  <br />
                  <Text type="secondary">User accesses features based on their role and permissions. System enforces access control.</Text>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>User Operations</Text>
                  <br />
                  <Text type="secondary">User performs their assigned tasks in the ERP system according to their role.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Ongoing Management</Text>
                  <br />
                  <Text type="secondary">Administrators continue to manage users: update roles, reset passwords, activate/deactivate accounts as needed.</Text>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Troubleshooting */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Troubleshooting
        </Title>
        
        <List
          dataSource={[
            {
              issue: 'Cannot create user with existing email',
              solution: 'Email addresses must be unique. Check if the email is already in use. Use a different email address or edit the existing user instead.',
            },
            {
              issue: 'Cannot delete Super Admin',
              solution: 'Super Admin users cannot be deleted for security reasons. This is by design. If you need to remove a Super Admin, contact system administrator.',
            },
            {
              issue: 'Cannot delete own account',
              solution: 'You cannot delete your own account to prevent locking yourself out. Have another administrator delete your account if needed.',
            },
            {
              issue: 'Password reset not working',
              solution: 'Ensure the new password meets requirements (minimum 8 characters). Check that both password fields match. Verify user account is active.',
            },
            {
              issue: 'User cannot log in',
              solution: 'Check user status - must be Active. Verify email and password are correct. Check if account exists and is not deleted.',
            },
            {
              issue: 'Role filter not working',
              solution: 'Click the filter icon in the Role column header. Select the role you want to filter by. Clear filter to show all users.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">Issue: {item.issue}</Text>
                <br />
                <Text type="secondary">Solution: {item.solution}</Text>
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Best Practices */}
      <Card>
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-500" />
          Best Practices
        </Title>
        
        <List
          dataSource={[
            'Create users with appropriate roles based on their job functions',
            'Use strong, unique passwords for all user accounts',
            'Keep user information up-to-date (names, emails)',
            'Deactivate user accounts when users leave or are on leave',
            'Review and audit user access regularly',
            'Assign roles using least privilege principle',
            'Use unique email addresses for each user',
            'Reset passwords immediately if security is compromised',
            'Delete unused or unnecessary user accounts',
            'Monitor user activity and access patterns',
            'Train users on security best practices',
            'Keep Super Admin accounts to a minimum',
            'Document user role assignments and changes',
            'Review user permissions periodically',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
}

