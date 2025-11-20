'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  SettingOutlined, BellOutlined, GlobalOutlined,
  DollarOutlined, CalendarOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

export default function SettingsTutorial() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-purple-600" />
          <div>
            <Title level={2} className="!mb-0">Settings - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to configuring your personal preferences and system settings</Text>
          </div>
        </div>
      </Card>

      {/* Overview */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-purple-500" />
          What is the Settings Page?
        </Title>
        <Paragraph>
          The <strong>Settings</strong> page allows you to configure your personal preferences and system-wide settings 
          for the ERP application. These settings control how information is displayed, what notifications you receive, 
          and how the system behaves according to your preferences.
        </Paragraph>
        <Alert
          message="Personal Preferences"
          description={`Settings are personal to each user. Each user can configure their own timezone, date format, currency, and notification preferences. These settings enhance your experience throughout the entire ERP lifecycle.`}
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
          Settings are not part of the manufacturing workflow, but they enhance your experience throughout the entire ERP lifecycle by:
        </Paragraph>
        <List
          bordered
          dataSource={[
            'Customizing how dates, times, and currency are displayed across all pages',
            'Controlling which alerts and notifications you receive',
            'Personalizing your company name and regional preferences',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* General Settings */}
      <Card>
        <Title level={3}>
          <SettingOutlined className="mr-2 text-blue-500" />
          General Settings
        </Title>
        <Divider />
        
        <Space direction="vertical" size="large" className="w-full">
          <div>
            <Title level={4}>
              <FileTextOutlined className="mr-2" />
              Company Name
            </Title>
            <Paragraph>
              The name of your company that appears in various places throughout the system.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'This is optional and can be left blank',
                'If not set, the system uses your tenant name as default',
                'Used in reports, exports, and document headers',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>
              <GlobalOutlined className="mr-2" />
              Timezone
            </Title>
            <Paragraph>
              Your local timezone for displaying dates and times throughout the system.
            </Paragraph>
            <Alert
              message="Important"
              description={`All timestamps in the system will be converted to your selected timezone. This is important for coordinating with team members in different regions.`}
              type="info"
              showIcon
              className="mt-2"
            />
            <List
              size="small"
              dataSource={[
                'Default: Asia/Kolkata',
                'All dates and times are converted to your timezone',
                'Important for coordinating across timezones',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>
              <CalendarOutlined className="mr-2" />
              Date Format
            </Title>
            <Paragraph>
              How dates are displayed throughout the application.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'Default: DD/MM/YYYY (e.g., 25/12/2024)',
                'Other common formats: MM/DD/YYYY, YYYY-MM-DD',
                'Affects all date displays: order dates, production dates, delivery dates, etc.',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
            <Alert
              message="Date Format Examples"
              description={
                <div>
                  <div>• <strong>{`DD/MM/YYYY`}</strong>: 25/12/2024 (common in India, UK, Europe)</div>
                  <div>• <strong>{`MM/DD/YYYY`}</strong>: 12/25/2024 (common in USA)</div>
                  <div>• <strong>{`YYYY-MM-DD`}</strong>: 2024-12-25 (ISO format, common in technical systems)</div>
                </div>
              }
              type="info"
              showIcon
              className="mt-2"
            />
          </div>

          <div>
            <Title level={4}>
              <DollarOutlined className="mr-2" />
              Currency
            </Title>
            <Paragraph>
              The currency symbol used for financial displays throughout the system.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'Default: INR (Indian Rupee)',
                'Used in order totals, inventory values, and financial reports',
                'Common options: USD, EUR, GBP, etc.',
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

      {/* Notification Preferences */}
      <Card>
        <Title level={3}>
          <BellOutlined className="mr-2 text-orange-500" />
          Notification Preferences
        </Title>
        <Paragraph>
          These toggle switches control what alerts and notifications you receive:
        </Paragraph>
        <Divider />
        
        <Space direction="vertical" size="large" className="w-full">
          <div>
            <Title level={4}>Enable Notifications (Master Switch)</Title>
            <Paragraph>
              Master switch for all in-app notifications.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'When ON: You receive pop-up notifications for important events',
                'When OFF: All notifications are disabled, regardless of other settings',
                'Recommended: Keep ON to stay informed about critical events',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>Email Notifications</Title>
            <Paragraph>
              Receive email alerts for important events.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'When ON: System sends emails for key activities (order approvals, production completions, etc.)',
                'When OFF: Only in-app notifications are shown',
                `Useful for staying updated when you're not actively using the system`,
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>Low Stock Alerts</Title>
            <Paragraph>
              Notifications when inventory items fall below reorder levels.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                `When ON: You'll be notified when materials reach low stock thresholds`,
                'Helps prevent production delays due to material shortages',
                'Recommended: Keep ON for production managers and inventory staff',
              ]}
              renderItem={(item) => (
                <List.Item>
                  <Text type="secondary">• {item}</Text>
                </List.Item>
              )}
            />
          </div>

          <div>
            <Title level={4}>Production Alerts</Title>
            <Paragraph>
              Notifications related to production activities.
            </Paragraph>
            <List
              size="small"
              dataSource={[
                'When ON: Alerts for production order status changes, quality issues, equipment downtime',
                'Includes: Production started, production completed, quality failures, maintenance schedules',
                'Recommended: Keep ON for production managers and operators',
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
              title: 'Viewing Current Settings',
              description: (
                <div>
                  <Paragraph className="mb-2">
                    1. Navigate to the Settings page from the main menu
                  </Paragraph>
                  <Paragraph className="mb-2">
                    2. The form automatically loads your current settings
                  </Paragraph>
                  <Paragraph>
                    {`3. If you haven't configured settings before, default values are shown`}
                  </Paragraph>
                </div>
              ),
              icon: <InfoCircleOutlined />,
            },
            {
              title: 'Updating Settings',
              description: (
                <div>
                  <Paragraph className="mb-2">
                    {`1. `}<strong>{`Modify any field`}</strong>{` you want to change:`}
                  </Paragraph>
                  <List
                    size="small"
                    dataSource={[
                      `Type in text fields (Company Name, Timezone)`,
                      `Select from dropdowns (Date Format, Currency)`,
                      `Toggle switches for notification preferences`,
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">• {item}</Text>
                      </List.Item>
                    )}
                  />
                  <Paragraph className="mt-2 mb-2">
                    2. <strong>{`Click "Save Settings"`}</strong> button at the top right
                  </Paragraph>
                  <List
                    size="small"
                    dataSource={[
                      'All settings are saved together in one action',
                      `You'll see a success message confirming the save`,
                      'Changes take effect immediately across the application',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">• {item}</Text>
                      </List.Item>
                    )}
                  />
                </div>
              ),
              icon: <SettingOutlined />,
            },
          ]}
        />
      </Card>

      {/* Settings Impact */}
      <Card>
        <Title level={3}>
          <LinkOutlined className="mr-2 text-blue-500" />
          Settings Impact Across the System
        </Title>
        <Paragraph>
          Your settings are applied throughout the entire ERP system:
        </Paragraph>
        <List
          bordered
          dataSource={[
            'Dashboard: Dates, currency, and company name in KPI cards and charts',
            'Order Pages: Date formats in order lists, currency in order totals',
            'Reports: All dates, currency values, and company name in headers',
            'Notifications: Alert banners, pop-up notifications, and email preferences',
            'Audit Log: Timestamps displayed in your selected timezone',
            'All Tables: Date columns formatted according to your preference',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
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
            'Set Your Timezone Correctly: Ensures all dates and times are accurate for your location',
            'Enable Critical Notifications: Keep low stock and production alerts ON to prevent delays',
            'Use Consistent Date Format: Choose a format your entire team understands',
            'Set Company Name: Makes reports and exports more professional',
            'Review Settings Periodically: Update preferences as your needs change',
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
            message="Settings Not Saving"
            description={`Ensure you click the 'Save Settings' button (not just close the page). Check for error messages. Refresh the page and try again. Verify you have proper permissions (all users can save their own settings).`}
            type="warning"
            showIcon
          />
          <Alert
            message="Notifications Not Appearing"
            description={`Check that 'Enable Notifications' is ON. Verify browser notification permissions are allowed. Check specific notification toggles (Low Stock Alerts, Production Alerts). Ensure you're logged in and active in the system.`}
            type="warning"
            showIcon
          />
          <Alert
            message="Dates Showing Incorrectly"
            description={`Verify your timezone setting matches your actual location. Check that date format is set correctly. Refresh the page after saving settings. Clear browser cache if issues persist.`}
            type="warning"
            showIcon
          />
        </Space>
      </Card>

      {/* Related Functionality */}
      <Card>
        <Title level={3}>
          <LinkOutlined className="mr-2 text-blue-500" />
          Related Functionality
        </Title>
        <List
          bordered
          dataSource={[
            'Dashboard: See your settings applied to KPIs and charts',
            'User Management: Other users can set their own personal preferences',
            'Reports: All reports respect your date format, currency, and company name',
            'Audit Log: Timestamps shown in your selected timezone',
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
          The Settings page is your control center for personalizing the ERP experience. By configuring timezone, 
          date format, currency, and notifications, you ensure the system displays information in a way that's most 
          useful for you. These settings enhance your efficiency throughout the entire manufacturing lifecycle, 
          from order creation to final delivery.
        </Paragraph>
      </Card>
    </div>
  );
}


