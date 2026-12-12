'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  SafetyOutlined, SearchOutlined, FilterOutlined,
  EyeOutlined, HistoryOutlined, CalendarOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

export default function AuditLogTutorial() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-indigo-600" />
          <div>
            <Title level={2} className="!mb-0">Audit Log - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Audit Log for tracking system activities</Text>
          </div>
        </div>
      </Card>

      {/* Overview */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-indigo-500" />
          What is the Audit Log?
        </Title>
        <Paragraph>
          The <strong>Audit Log</strong> page provides a complete chronological record of all significant actions and changes 
          made within the ERP system. Every create, update, delete, login, and logout action is automatically recorded with 
          details about who performed it, when it happened, and what changed.
        </Paragraph>
        <Alert
          message="Complete Transparency"
          description={`This creates a transparent audit trail for compliance, security, and troubleshooting purposes. Every action in the system is tracked automatically.`}
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Purpose in ERP Lifecycle */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-blue-500" />
          Purpose in ERP Lifecycle
        </Title>
        <Paragraph>
          The Audit Log is not part of the manufacturing workflow itself, but it provides visibility and accountability throughout the entire ERP lifecycle by:
        </Paragraph>
        <List
          bordered
          dataSource={[
            'Tracking Changes: Recording every modification to orders, production, inventory, and other critical data',
            'Security Monitoring: Identifying who accessed the system and when',
            'Compliance: Maintaining records required for regulatory compliance and quality audits',
            'Troubleshooting: Helping identify when and why issues occurred',
            'Accountability: Providing clear records of who made what changes',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Table Columns */}
      <Card>
        <Title level={3}>
          <EyeOutlined className="mr-2 text-blue-500" />
          Understanding the Audit Log Table
        </Title>
        <Divider />
        
        <Space direction="vertical" size="large" className="w-full">
          <div>
            <Title level={4}>Timestamp</Title>
            <Paragraph>
              Exact date and time when the action occurred.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'Format: MMM DD, YYYY HH:mm:ss (e.g., "Dec 25, 2024 14:30:45")',
                'Default sorted by newest first (descending)',
                'Helps identify the sequence of events and when issues occurred',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>User</Title>
            <Paragraph>
              Email address of the user who performed the action.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'Identifies who made each change',
                'Useful for tracking user activity',
                'Helps identify unauthorized access',
                'Understanding who made specific changes',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>Action</Title>
            <Paragraph>
              Type of action performed, displayed as a colored tag.
            </Paragraph>
            <Space direction="vertical" size="small">
              <Tag color="green">CREATE</Tag>
              <Text type="secondary">New records were created (new orders, products, users, etc.)</Text>
              <Tag color="blue">UPDATE</Tag>
              <Text type="secondary">Existing records were modified (status changes, quantity updates, etc.)</Text>
              <Tag color="red">DELETE</Tag>
              <Text type="secondary">Records were removed from the system</Text>
              <Tag color="purple">LOGIN</Tag>
              <Text type="secondary">User logged into the system</Text>
              <Tag>LOGOUT</Tag>
              <Text type="secondary">User logged out of the system</Text>
            </Space>
          </div>

          <div>
            <Title level={4}>Entity Type</Title>
            <Paragraph>
              The type of record that was affected.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'CustomerOrder: Changes to customer orders',
                'SalesOrder: Changes to sales orders',
                'ProductionOrder: Changes to production orders',
                'MaterialOrder: Changes to material requisitions',
                'Quality: Quality inspection records',
                'Inventory: Inventory changes',
                'User: User account changes',
                'Tenant: Tenant configuration changes',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>Entity ID</Title>
            <Paragraph>
              The unique identifier of the specific record that was changed.
            </Paragraph>
            <Alert
              message="Use Case"
              description={`Use this ID to find the specific order, product, or record in its respective page.`}
              type="info"
              showIcon
              className="mt-2"
            />
          </div>

          <div>
            <Title level={4}>Old Value & New Value</Title>
            <Paragraph>
              Shows what changed in the record.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'Old Value: Previous value before the change (for UPDATE actions)',
                'New Value: New value after the change (for CREATE and UPDATE actions)',
                'Format: JSON representation of the data',
                'Long values are truncated with ellipsis (...)',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>IP Address</Title>
            <Paragraph>
              The IP address from which the action was performed.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'Security monitoring',
                'Identifying suspicious access patterns',
                'Geographic tracking of access',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>
        </Space>
      </Card>

      {/* How to Use */}
      <Card>
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-500" />
          How to Use
        </Title>
        <Divider />
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Viewing Audit Logs',
              description: (
                <div>
                  <Paragraph className="mb-2">
                    1. Navigate to Audit Log from the main menu
                  </Paragraph>
                  <Paragraph className="mb-2">
                    2. The table loads automatically showing the most recent 100 audit records
                  </Paragraph>
                  <Paragraph>
                    3. Records are sorted by newest first by default
                  </Paragraph>
                </div>
              ),
              icon: <HistoryOutlined />,
            },
            {
              title: 'Filtering by Date Range',
              description: (
                <div>
                  <Paragraph className="mb-2">
                    1. Click the Date Range Picker in the top right
                  </Paragraph>
                  <Paragraph className="mb-2">
                    2. Select a start date and end date
                  </Paragraph>
                  <Paragraph className="mb-2">
                    3. The table automatically filters to show only logs within that period
                  </Paragraph>
                  <Paragraph>
                    Useful for reviewing activity for a specific day or week, investigating issues, or generating reports.
                  </Paragraph>
                </div>
              ),
              icon: <CalendarOutlined />,
            },
            {
              title: 'Filtering by Action Type',
              description: (
                <div>
                  <Paragraph className="mb-2">
                    1. Click the Action Type dropdown (next to the date picker)
                  </Paragraph>
                  <Paragraph className="mb-2">
                    2. Select an action type: All Actions, Create, Update, or Delete
                  </Paragraph>
                  <Paragraph>
                    3. The table filters to show only selected action types
                  </Paragraph>
                </div>
              ),
              icon: <FilterOutlined />,
            },
            {
              title: 'Filtering by Entity Type',
              description: (
                <div>
                  <Paragraph className="mb-2">
                    1. Click the filter icon in the Entity Type column header
                  </Paragraph>
                  <Paragraph className="mb-2">
                    2. Select one or more entity types to filter
                  </Paragraph>
                  <Paragraph>
                    3. The table shows only changes to those entity types
                  </Paragraph>
                </div>
              ),
              icon: <SearchOutlined />,
            },
          ]}
        />
      </Card>

      {/* Common Use Cases */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Common Use Cases
        </Title>
        <Space direction="vertical" size="middle" className="w-full">
          <Alert
            message="Investigating a Missing Order"
            description={
              <div>
                <Paragraph className="mb-2">1. Filter by Entity Type: "CustomerOrder"</Paragraph>
                <Paragraph className="mb-2">2. Filter by Action: "Delete" (if you suspect deletion) or "Update" (if status changed)</Paragraph>
                <Paragraph className="mb-2">3. Use Date Range to narrow to the relevant time period</Paragraph>
                <Paragraph className="mb-2">4. Look for the order ID in Entity ID column</Paragraph>
                <Paragraph>5. Review Old Value and New Value to understand what happened</Paragraph>
              </div>
            }
            type="info"
            showIcon
          />
          <Alert
            message="Tracking User Activity"
            description={
              <div>
                <Paragraph className="mb-2">1. Filter by User email or scan the User column</Paragraph>
                <Paragraph className="mb-2">2. Review all actions performed by that user</Paragraph>
                <Paragraph className="mb-2">3. Check timestamps to see activity patterns</Paragraph>
                <Paragraph>4. Review IP addresses for security concerns</Paragraph>
              </div>
            }
            type="info"
            showIcon
          />
          <Alert
            message="Compliance Audit"
            description={
              <div>
                <Paragraph className="mb-2">1. Set Date Range to the audit period (e.g., last quarter)</Paragraph>
                <Paragraph className="mb-2">2. Export or review all CREATE, UPDATE, and DELETE actions</Paragraph>
                <Paragraph className="mb-2">3. Document who made changes and when</Paragraph>
                <Paragraph>4. Review Old Value and New Value for significant modifications</Paragraph>
              </div>
            }
            type="info"
            showIcon
          />
        </Space>
      </Card>

      {/* Best Practices */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Best Practices
        </Title>
        <List
          bordered
          dataSource={[
            'Regular Reviews: Periodically review audit logs for unusual activity',
            'Date Range Filtering: Always use date ranges when investigating specific issues',
            'Entity Type Filtering: Filter by entity type to focus on specific areas',
            'Monitor Deletions: Pay special attention to DELETE actions',
            'Track Status Changes: Use UPDATE filters to monitor status transitions',
            'Security Checks: Regularly review LOGIN actions for unauthorized access',
            'Compliance Documentation: Export audit logs for compliance reporting',
          ]}
          renderItem={(item) => (
            <List.Item>
              <Text>{item}</Text>
            </List.Item>
          )}
        />
      </Card>

      {/* Troubleshooting */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-red-500" />
          Troubleshooting
        </Title>
        <Space direction="vertical" size="middle" className="w-full">
          <Alert
            message="No Records Showing"
            description={`Check your date range filter - it might be set to a future date. Verify you have proper permissions to view audit logs. Try removing all filters to see if records exist.`}
            type="warning"
            showIcon
          />
          <Alert
            message="Missing Expected Records"
            description={`Some actions might not trigger audit logs. The record might have been created before audit logging was enabled. Check if filters are excluding the records you're looking for.`}
            type="warning"
            showIcon
          />
          <Alert
            message="Can't Find a Specific Change"
            description={`Try filtering by Entity Type first. Use the Entity ID to search if you know it. Expand the date range if you're unsure of the exact time. Check both CREATE and UPDATE actions.`}
            type="warning"
            showIcon
          />
        </Space>
      </Card>

      {/* Integration */}
      <Card>
        <Title level={3}>
          <LinkOutlined className="mr-2 text-blue-500" />
          Integration with Other Pages
        </Title>
        <List
          bordered
          dataSource={[
            'Related to Specific Records: Use the Entity ID from audit log to navigate to the actual record',
            'Settings Page: Your timezone setting affects how timestamps are displayed',
            'User Management: Audit logs show which users performed actions',
          ]}
          renderItem={(item) => (
            <List.Item>
              <LinkOutlined className="text-blue-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Summary */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-600" />
          Summary
        </Title>
        <Paragraph>
          The Audit Log provides complete transparency and accountability for all system activities. By tracking who did what, 
          when, and what changed, it supports security, compliance, troubleshooting, and process improvement. Use the filtering 
          capabilities to focus on specific time periods, action types, or entity types to efficiently investigate issues and 
          monitor system activity.
        </Paragraph>
      </Card>
    </div>
  );
}


