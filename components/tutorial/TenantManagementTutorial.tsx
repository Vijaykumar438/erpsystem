'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, DatabaseOutlined, TeamOutlined,
  LoginOutlined, SafetyOutlined, ApiOutlined,
  EditOutlined, DeleteOutlined, EyeOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

export default function TenantManagementTutorial() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-red-600" />
          <div>
            <Title level={2} className="!mb-0">Tenant Management - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to managing tenants, database configuration, and multi-tenancy setup</Text>
          </div>
        </div>
      </Card>

      {/* ERP User Journey Flowchart */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-red-500" />
          Your ERP Journey: Where Tenant Management Fits
        </Title>
        <Paragraph>
          This flowchart illustrates the typical user journey through the ERP system, highlighting the role of Tenant Management.
        </Paragraph>

        <div className="my-6 p-6 bg-gray-50 rounded-lg">
          <Steps
            direction="vertical"
            size="small"
            items={[
              {
                title: 'System Setup',
                description: 'ERP system is configured and initialized',
                icon: <ToolOutlined />,
                status: 'finish',
              },
              {
                title: 'Tenant Management',
                description: 'Tenants are created, database connections are configured, and schemas are initialized',
                icon: <DatabaseOutlined />,
                status: 'process',
              },
              {
                title: 'Database Setup',
                description: 'Tenant databases are created and configured with all necessary tables',
                icon: <ApiOutlined />,
              },
              {
              title: 'User Management',
                description: 'Users are created for each tenant',
                icon: <TeamOutlined />,
              },
              {
                title: 'Tenant Operations',
                description: 'Each tenant operates independently with their own data and users',
                icon: <LoginOutlined />,
              },
            ]}
          />
        </div>
      </Card>

      {/* Prerequisites */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Prerequisites
        </Title>
        <Alert
          message="Before managing tenants, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Super Admin access to the system',
            'Tenant information ready (name, email, contact details)',
            'MySQL database credentials for the tenant (host, database name, username, password, port)',
            'Understanding of multi-tenancy architecture',
            'Access to Tenant Management page',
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
          What is Tenant Management?
        </Title>
        <Paragraph>
          The Tenant Management module allows Super Admins to manage tenants in a multi-tenant ERP system. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Create new tenant accounts',
            'Edit tenant information (name, email, contact details)',
            'Configure tenant database connections',
            'Test database connections before saving',
            'Create database schemas (tables) for tenants',
            'Seed initial data (products, inventory) for tenants',
            'View detailed tenant information',
            'Manage users for each tenant',
            'Delete tenant accounts',
            'Monitor tenant status (Active, Inactive)',
            'Track tenant creation dates and creators',
            'Ensure proper data isolation between tenants',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-red-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Multi-Tenancy Architecture */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Multi-Tenancy Architecture
        </Title>
        
        <Alert
          message="SAAS Architecture"
          description="The ERP system uses a multi-tenant architecture where each tenant has its own dedicated MySQL database, ensuring complete data isolation."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              level: 'SAAS Level (Neon PostgreSQL)',
              description: 'Stores tenant metadata, super admin users, and tenant database configurations. Shared across all tenants.',
              data: 'Tenant records, user accounts (super admin), tenant DB configurations',
            },
            {
              level: 'Tenant Level (MySQL)',
              description: 'Each tenant has its own dedicated MySQL database. Stores all operational data for that tenant.',
              data: 'Orders, production, inventory, quality, OEE, products, materials, shipping, etc.',
            },
            {
              level: 'Data Isolation',
              description: 'Complete data isolation between tenants. Each tenant can only access their own data.',
              data: 'Tenant users can only see and manage data in their own database',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-red-600">{item.level}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Data: {item.data}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Tenant Status */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Tenant Status
        </Title>
        
        <List
          dataSource={[
            {
              status: 'Active',
              color: 'green',
              description: 'Tenant account is active and operational. Tenant users can log in and use the system.',
              action: 'Tenant can access the system. All tenant operations are enabled.',
            },
            {
              status: 'Inactive',
              color: 'gray',
              description: 'Tenant account is inactive. Tenant users cannot log in. Access is temporarily disabled.',
              action: 'Tenant cannot access the system. All tenant operations are disabled until status is changed to Active.',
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

      {/* Step-by-Step: Creating a Tenant */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-red-500" />
          Step-by-Step: Creating a New Tenant
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "Add Tenant"',
              description: 'Click the blue "Add Tenant" button in the top-right corner of the page.',
            },
            {
              title: 'Enter Basic Information',
              description: (
                <div className="space-y-2">
                  <Text>Fill in tenant details:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Tenant Name: Enter the tenant company name (3-100 characters, required)',
                      'Primary Contact Email: Enter contact email address (required, must be valid email)',
                      'Contact Person Name: Enter name of primary contact (optional)',
                      'Phone Number: Enter contact phone number (optional)',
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
              title: 'Configure Database Connection',
              description: (
                <div className="space-y-2">
                  <Text>Enter MySQL database credentials:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Database Host/IP: Enter MySQL server hostname or IP (e.g., sql12.freesqldatabase.com, required)',
                      'Database Name: Enter database name (e.g., sql12808213, required)',
                      'Port: Enter database port (default: 3306, optional)',
                      'Database Username: Enter MySQL username (required)',
                      'Database Password: Enter MySQL password (required)',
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
              title: 'Test Database Connection',
              description: 'Click "Test Connection" button to verify database credentials. Wait for success message (✅ Connected) before proceeding.',
            },
            {
              title: 'Create Database Schema',
              description: 'After successful connection test, click "Create Database Schema" to create all necessary tables in the tenant database. Wait for success message (✅ Schema Created).',
            },
            {
              title: 'Seed Initial Data (Optional)',
              description: 'After schema creation, click "Seed Initial Data" to populate the database with sample products and inventory. This is optional but recommended for new tenants.',
            },
            {
              title: 'Set Status',
              description: 'Select tenant status: Active (tenant can use system immediately) or Inactive (tenant cannot access system).',
            },
            {
              title: 'Create Tenant',
              description: 'Click "Create Tenant" to save the tenant. The tenant will be created in the SAAS database and can start using the system.',
            },
          ]}
        />
      </Card>

      {/* Database Configuration */}
      <Card>
        <Title level={3}>
          <DatabaseOutlined className="mr-2 text-red-500" />
          Understanding Database Configuration
        </Title>
        
        <Alert
          message="Database Setup Process"
          description="Each tenant requires a dedicated MySQL database. The setup process involves testing connection, creating schema, and optionally seeding data."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              step: 'Test Connection',
              description: 'Verifies that the database credentials are correct and the database is accessible. Must succeed before creating schema.',
              icon: <ApiOutlined />,
              status: 'Required first step',
            },
            {
              step: 'Create Database Schema',
              description: 'Creates all necessary tables in the tenant database (orders, production, inventory, quality, OEE, products, etc.). Required for tenant operations.',
              icon: <DatabaseOutlined />,
              status: 'Required after connection test',
            },
            {
              step: 'Seed Initial Data',
              description: 'Populates the database with sample products and inventory items. Optional but recommended for new tenants to get started quickly.',
              icon: <CheckCircleOutlined />,
              status: 'Optional, recommended',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.icon}
                  <Text strong className="text-red-600">{item.step}:</Text>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Status: {item.status}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Step-by-Step: Editing a Tenant */}
      <Card>
        <Title level={3}>
          <EditOutlined className="mr-2 text-red-500" />
          Step-by-Step: Editing a Tenant
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the Tenant',
              description: 'Locate the tenant you want to edit in the table. You can use filters or sorting to find them easily.',
            },
            {
              title: 'Click Actions Menu',
              description: 'Click the three-dot menu (⋯) button in the Actions column for the tenant you want to edit.',
            },
            {
              title: 'Select "Edit Tenant"',
              description: 'Click "Edit Tenant" from the dropdown menu. The edit modal will open with the tenant&apos;s current information.',
            },
            {
              title: 'Update Information',
              description: (
                <div className="space-y-2">
                  <Text>Update tenant details as needed:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Basic Information: Can update tenant name, email, contact person, phone',
                      'Database Configuration: Can update database credentials (host, name, username, password, port)',
                      'Status: Can change between Active and Inactive',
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
              title: 'Test Connection (If DB Changed)',
              description: 'If you changed database credentials, click "Test Connection" to verify the new credentials work.',
            },
            {
              title: 'Save Changes',
              description: 'Click "Update Tenant" to save the changes. The tenant information will be updated in the system.',
            },
          ]}
        />
      </Card>

      {/* Viewing Tenant Details */}
      <Card>
        <Title level={3}>
          <EyeOutlined className="mr-2 text-red-500" />
          Viewing Tenant Details
        </Title>
        
        <Alert
          message="Tenant Details View"
          description="The View Details feature shows comprehensive information about a tenant, including basic information and database configuration."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the Tenant',
              description: 'Locate the tenant you want to view in the table.',
            },
            {
              title: 'Click Actions Menu',
              description: 'Click the three-dot menu (⋯) button in the Actions column.',
            },
            {
              title: 'Select "View Details"',
              description: 'Click "View Details" from the dropdown menu. A modal will open showing all tenant information.',
            },
            {
              title: 'Review Information',
              description: (
                <div className="space-y-2">
                  <Text>View tenant details:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Basic Information: Tenant ID, Name, Email, Contact Person, Phone, Status, Created Date, Created By',
                      'Database Configuration: Database Host, Name, Username, Port (password is hidden)',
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
              title: 'Edit or Close',
              description: 'Click "Edit Tenant" to modify the tenant, or click "Close" to return to the table.',
            },
          ]}
        />
      </Card>

      {/* Managing Users for a Tenant */}
      <Card>
        <Title level={3}>
          <TeamOutlined className="mr-2 text-red-500" />
          Managing Users for a Tenant
        </Title>
        
        <Alert
          message="Tenant User Management"
          description="Each tenant can have multiple users. Use the Manage Users feature to create and manage users for a specific tenant."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the Tenant',
              description: 'Locate the tenant whose users you want to manage in the table.',
            },
            {
              title: 'Click Actions Menu',
              description: 'Click the three-dot menu (⋯) button in the Actions column.',
            },
            {
              title: 'Select "Manage Users"',
              description: 'Click "Manage Users" from the dropdown menu. You will be redirected to the User Management page filtered for that tenant.',
            },
            {
              title: 'Manage Users',
              description: 'On the User Management page, you can create, edit, and manage users for the selected tenant. All users created will belong to that tenant.',
            },
          ]}
        />
      </Card>

      {/* Testing Database Connection */}
      <Card>
        <Title level={3}>
          <ApiOutlined className="mr-2 text-red-500" />
          Testing Database Connection
        </Title>
        
        <Alert
          message="Connection Testing"
          description="Always test database connections before creating or updating tenants to ensure credentials are correct."
          type="warning"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              method: 'From Create/Edit Modal',
              description: 'When creating or editing a tenant, fill in database credentials and click "Test Connection" button. Wait for success (✅ Connected) or failure (❌ Failed) message.',
              usage: 'Use this when setting up a new tenant or updating database credentials.',
            },
            {
              method: 'From Actions Menu',
              description: 'Click Actions menu (⋯) for an existing tenant and select "Test DB Connection". The system will test the connection using stored credentials.',
              usage: 'Use this to verify that an existing tenant&apos;s database connection is still working.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-red-600">{item.method}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Usage: {item.usage}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Connection Status Indicators"
          description={
            <div>
              <Tag color="green">✅ Connected</Tag> - Connection successful, credentials are correct
              <br />
              <Tag color="red">❌ Failed</Tag> - Connection failed, check credentials and database availability
            </div>
          }
          type="info"
          showIcon
        />
      </Card>

      {/* Table Columns */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-red-500" />
          Understanding the Table Columns
        </Title>
        
        <List
          dataSource={[
            {
              column: 'Tenant ID',
              description: 'Unique identifier for the tenant. Auto-generated by the system.',
            },
            {
              column: 'Name',
              description: 'Tenant company name. Sortable column - click header to sort alphabetically.',
            },
            {
              column: 'Email',
              description: 'Primary contact email address for the tenant.',
            },
            {
              column: 'Contact Person',
              description: 'Name of the primary contact person for the tenant.',
            },
            {
              column: 'Created Date',
              description: 'Date when the tenant was created. Sortable column - click header to sort by date.',
            },
            {
              column: 'Status',
              description: (
                <div>
                  <Text>Tenant status with color-coded tags:</Text>
                  <br />
                  <Tag color="green">✅ Active</Tag> - Tenant can use the system
                  <br />
                  <Tag color="gray">⏸️ Inactive</Tag> - Tenant cannot access the system
                  <br />
                  <Text type="secondary">Filterable column - click filter icon to filter by status.</Text>
                </div>
              ),
            },
            {
              column: 'Actions',
              description: 'Three-dot menu (⋯) with options: View Details, Edit Tenant, Manage Users, Test DB Connection, Delete Tenant. Click to see available actions.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Form Fields Explained */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-red-500" />
          Form Fields Explained
        </Title>
        
        <Divider orientation="left">Basic Information</Divider>
        <List
          dataSource={[
            {
              field: 'Tenant Name',
              description: 'Company or organization name for the tenant. Must be 3-100 characters. Required field.',
            },
            {
              field: 'Primary Contact Email',
              description: 'Email address for primary contact. Must be a valid email format. Required field. Used for tenant communications.',
            },
            {
              field: 'Contact Person Name',
              description: 'Name of the primary contact person for the tenant. Optional field.',
            },
            {
              field: 'Phone Number',
              description: 'Contact phone number for the tenant. Optional field. Can include country code and formatting.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Database Configuration</Divider>
        <List
          dataSource={[
            {
              field: 'Database Host/IP',
              description: 'MySQL server hostname or IP address (e.g., sql12.freesqldatabase.com, localhost, 192.168.1.100). Required field. Defaults to localhost.',
            },
            {
              field: 'Database Name',
              description: 'Name of the MySQL database for this tenant (e.g., sql12808213, tenant_db). Required field. Must be unique per tenant.',
            },
            {
              field: 'Port',
              description: 'MySQL server port number. Defaults to 3306 (standard MySQL port). Optional field.',
            },
            {
              field: 'Database Username',
              description: 'MySQL username for database access. Required field. Must have appropriate permissions.',
            },
            {
              field: 'Database Password',
              description: 'MySQL password for database access. Required field. Password is masked for security.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Status</Divider>
        <List
          dataSource={[
            {
              field: 'Status',
              description: 'Tenant status: Active (tenant can use system) or Inactive (tenant cannot access system). Defaults to Active. Required field.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Database Setup Workflow */}
      <Card>
        <Title level={3}>
          <DatabaseOutlined className="mr-2 text-red-500" />
          Database Setup Workflow
        </Title>
        
        <Alert
          message="Complete Setup Process"
          description="Follow this workflow to properly set up a tenant with database configuration."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>1. Enter Database Credentials</Text>
                  <br />
                  <Text type="secondary">Fill in all database fields: Host, Database Name, Username, Password, Port.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>2. Test Connection</Text>
                  <br />
                  <Text type="secondary">Click &quot;Test Connection&quot; to verify credentials. Must show ✅ Connected before proceeding.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>3. Create Database Schema</Text>
                  <br />
                  <Text type="secondary">After successful connection test, click &quot;Create Database Schema&quot; to create all necessary tables. Wait for ✅ Schema Created message.</Text>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>4. Seed Initial Data (Optional)</Text>
                  <br />
                  <Text type="secondary">After schema creation, click &quot;Seed Initial Data&quot; to populate with sample products and inventory. Wait for ✅ Data Seeded message.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>5. Set Status and Create Tenant</Text>
                  <br />
                  <Text type="secondary">Set tenant status (Active/Inactive) and click &quot;Create Tenant&quot; to save. Tenant is now ready to use.</Text>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Deleting Tenants */}
      <Card>
        <Title level={3}>
          <DeleteOutlined className="mr-2 text-red-500" />
          Deleting Tenants
        </Title>
        
        <Alert
          message="Tenant Deletion"
          description="Deleting a tenant permanently removes the tenant record from the SAAS database. This action cannot be undone."
          type="warning"
          showIcon
          className="mb-4"
        />
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the Tenant',
              description: 'Locate the tenant you want to delete in the table.',
            },
            {
              title: 'Click Actions Menu',
              description: 'Click the three-dot menu (⋯) button in the Actions column.',
            },
            {
              title: 'Select "Delete Tenant"',
              description: 'Click "Delete Tenant" from the dropdown menu. A confirmation dialog will appear.',
            },
            {
              title: 'Confirm Deletion',
              description: 'Review the tenant information in the confirmation dialog. Click "Yes, Delete" to confirm. This action cannot be undone.',
            },
            {
              title: 'Tenant Deleted',
              description: 'The tenant record will be permanently deleted from the SAAS database. Note: The tenant&apos;s MySQL database is not deleted automatically.',
            },
          ]}
        />

        <Divider />

        <Alert
          message="Important Notes"
          description={
            <div>
              <Text>• Tenant deletion only removes the tenant record from the SAAS database</Text>
              <br />
              <Text>• The tenant&apos;s MySQL database and data are NOT automatically deleted</Text>
              <br />
              <Text>• If you want to delete the database as well, you must do so manually</Text>
              <br />
              <Text>• All users associated with the tenant will lose access</Text>
            </div>
          }
          type="warning"
          showIcon
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-red-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After creating a tenant, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Tenant Created</Text>
                  <br />
                  <Text type="secondary">Tenant record is created in the SAAS database with database configuration. Database schema is created (if done).</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Database Ready</Text>
                  <br />
                  <Text type="secondary">Tenant database is configured with all necessary tables. Initial data is seeded (if done).</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>User Creation</Text>
                  <br />
                  <Text type="secondary">Create users for the tenant using &quot;Manage Users&quot; feature. Assign appropriate roles (Tenant Admin, Operator, Viewer).</Text>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>Tenant Operations</Text>
                  <br />
                  <Text type="secondary">Tenant users log in and start using the ERP system. All operations are isolated to their database.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Ongoing Management</Text>
                  <br />
                  <Text type="secondary">Super Admin continues to manage tenants: update information, test connections, manage users, monitor status as needed.</Text>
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
              issue: 'Connection test fails',
              solution: 'Verify database credentials are correct. Check that database server is accessible. Ensure database name exists. Verify username and password. Check firewall settings if using remote database.',
            },
            {
              issue: 'Schema creation fails',
              solution: 'Ensure connection test succeeded first. Check that database user has CREATE TABLE permissions. Verify database is not locked. Check database storage space.',
            },
            {
              issue: 'Data seeding fails',
              solution: 'Ensure schema creation succeeded first. Verify tenant ID is correct. Check that tables exist in the database. Review error messages for specific issues.',
            },
            {
              issue: 'Cannot edit tenant',
              solution: 'Ensure you have Super Admin access. Check that tenant exists in the system. Verify you are logged in with proper permissions.',
            },
            {
              issue: 'Cannot delete tenant',
              solution: 'Ensure you have Super Admin access. Some tenants may be protected from deletion. Check error messages for specific reasons.',
            },
            {
              issue: 'Manage Users not working',
              solution: 'Verify tenant ID is correct. Check that User Management page is accessible. Ensure tenant exists in the system.',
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
            'Always test database connections before creating tenants',
            'Use strong, unique passwords for database credentials',
            'Keep database credentials secure and confidential',
            'Create database schema immediately after tenant creation',
            'Seed initial data for new tenants to help them get started',
            'Use descriptive tenant names that clearly identify the organization',
            'Keep tenant information up-to-date (email, contact person)',
            'Monitor tenant status and activate/deactivate as needed',
            'Test database connections periodically for existing tenants',
            'Document database credentials securely (not in plain text)',
            'Use unique database names for each tenant',
            'Review tenant access and usage regularly',
            'Keep Super Admin accounts to a minimum',
            'Follow security best practices for database access',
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

