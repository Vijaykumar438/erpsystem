'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ShoppingCartOutlined, DatabaseOutlined, UserOutlined,
  LoginOutlined, AlertOutlined, PlayCircleOutlined, InboxOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function ReorderModuleTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-amber-600" />
          <div>
            <Title level={2} className="!mb-0">Reorder Module - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Reorder Module for inventory management</Text>
          </div>
        </div>
      </Card>

      {/* Reorder Module: Purchasing Support - PROMINENT */}
      <Card className="border-2 border-amber-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-amber-500" />
            Reorder Module: Purchasing Assistant
          </Title>
          <Tag color="orange" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Reorder Module is your <strong>purchasing assistant</strong> - it monitors inventory levels and alerts you when materials 
          are running low. It automatically identifies materials below reorder level and suggests how much to order to prevent 
          stockouts that would block production.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-lg border-2 border-amber-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-amber-400">
              <WarningOutlined className="text-5xl text-amber-600 mb-2" />
              <div className="text-xl font-bold text-amber-600">Reorder Module</div>
              <div className="text-sm text-gray-600 mt-2">Purchasing Support Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-indigo-300"
              onClick={() => router.push('/inventory/management')}
            >
              <DatabaseOutlined className="text-2xl text-indigo-500 mb-2" />
              <Text strong className="text-xs block">Inventory Management</Text>
              <Text type="secondary" className="text-xs">Monitors stock levels and triggers alerts</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-amber-300 bg-amber-50"
            >
              <WarningOutlined className="text-2xl text-amber-600 mb-2" />
              <Text strong className="text-xs block">Reorder Module</Text>
              <Text type="secondary" className="text-xs">Shows low stock items and suggests order quantities</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
            >
              <CheckCircleOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Purchase & Replenish</Text>
              <Text type="secondary" className="text-xs">Order materials to prevent production shortages</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Purchasing Support Module"
          description="Reorder Module monitors inventory continuously. When materials fall below reorder level, they appear here with suggested order quantities. Use this to proactively order materials before stockouts block production. Critical items (below 50% of reorder level) need immediate attention."
          type="warning"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Using Reorder Module?
        </Title>
        <Paragraph>
          After reviewing reorder suggestions, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/inventory/management')}
          >
            <div className="flex items-center gap-3">
              <DatabaseOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Inventory Management</Text>
                <br />
                <Text type="secondary" className="text-sm">Update inventory after receiving materials</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/inventory/management');
              }}
            >
              Go to Inventory Management
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/dashboard')}
          >
            <div className="flex items-center gap-3">
              <UserOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Dashboard</Text>
                <br />
                <Text type="secondary" className="text-sm">Monitor overall system status and low stock alerts</Text>
              </div>
            </div>
            <Button 
              type="default" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/dashboard');
              }}
            >
              Go to Dashboard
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
          message="Before using the Reorder Module, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Materials added to Inventory Management',
            'Reorder levels set for materials (minimum stock threshold)',
            'Some materials consumed during production (to trigger low stock alerts)',
            'Supplier information added (optional but recommended)',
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
          What is the Reorder Module?
        </Title>
        <Paragraph>
          The Reorder Module is your inventory alert system. It helps you:
        </Paragraph>
        <List
          dataSource={[
            'Monitor materials that are running low on stock',
            'Identify critical items that need immediate attention',
            'Get suggested reorder quantities based on shortage and buffer calculations',
            'View stock levels as percentages of reorder level',
            'Access supplier information and lead times for reordering',
            'Create purchase orders quickly for low stock items',
            'Prevent stockouts by proactively managing inventory',
            'Track which items require immediate action',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-amber-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Summary Cards */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding the Summary Cards
        </Title>
        
        <List
          dataSource={[
            {
              card: 'Low Stock Items',
              icon: <WarningOutlined />,
              color: '#faad14',
              description: 'Total number of materials where current stock is below the reorder level. These items need reordering soon.',
            },
            {
              card: 'Critical Items',
              icon: <AlertOutlined />,
              color: '#f5222d',
              description: 'Materials where current stock is below 50% of reorder level. These require urgent attention to prevent stockouts.',
            },
            {
              card: 'Action Required',
              description: 'Total number of items that need reordering. Same as Low Stock Items count.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Space>
                  {item.icon && <span style={{ color: item.color, fontSize: '20px' }}>{item.icon}</span>}
                  <div>
                    <Text strong className="text-amber-600">{item.card}:</Text> {item.description}
                  </div>
                </Space>
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Stock Severity Levels */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Understanding Stock Severity Levels
        </Title>
        
        <Alert
          message="Automatic Severity Detection"
          description="The system automatically categorizes materials based on current stock vs. reorder level."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              severity: 'Critical',
              tag: <Tag color="red" icon={<AlertOutlined />}>CRITICAL</Tag>,
              condition: 'Current Stock < 50% of Reorder Level',
              description: 'Stock is critically low. Urgent reorder required to prevent stockout. Production may be blocked if materials run out.',
              action: 'Reorder immediately',
            },
            {
              severity: 'Low Stock',
              tag: <Tag color="orange" icon={<WarningOutlined />}>LOW</Tag>,
              condition: 'Current Stock < Reorder Level but ≥ 50% of Reorder Level',
              description: 'Stock is below reorder level but not yet critical. Plan reorder soon to avoid critical situation.',
              action: 'Plan reorder within lead time',
            },
            {
              severity: 'Adequate',
              condition: 'Current Stock ≥ Reorder Level',
              description: 'Stock is sufficient. No action needed. These items do not appear in the Reorder Module.',
              action: 'No action required',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.tag}
                  <Text strong className="text-amber-600">{item.severity}:</Text>
                </Space>
                <Text type="secondary">Condition: {item.condition}</Text>
                <Text>{item.description}</Text>
                <Text strong>Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Suggested Reorder Quantity */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          How Suggested Reorder Quantity is Calculated
        </Title>
        
        <Alert
          message="Smart Reorder Calculation"
          description="The system calculates suggested reorder quantities to bring stock back to a safe level."
          type="success"
          showIcon
          className="mb-4"
        />

        <Paragraph>
          <Text strong>Formula:</Text>
        </Paragraph>
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <Text code className="text-lg">
            Suggested Reorder Qty = Shortage + Buffer
          </Text>
          <br />
          <Text type="secondary" className="ml-4">
            Where:
            <br />
            • Shortage = Reorder Level - Current Stock
            <br />
            • Buffer = 50% of Reorder Level (safety margin)
          </Text>
        </div>

        <Paragraph>
          <Text strong>Example:</Text>
        </Paragraph>
        <List
          dataSource={[
            'Reorder Level: 100 kg',
            'Current Stock: 30 kg',
            'Shortage: 100 - 30 = 70 kg',
            'Buffer: 50% of 100 = 50 kg',
            'Suggested Reorder Qty: 70 + 50 = 120 kg',
          ]}
          renderItem={(item) => (
            <List.Item>
              <Text type="secondary">{item}</Text>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Why Include a Buffer?"
          description="The 50% buffer ensures you have enough stock to cover consumption during lead time and unexpected demand spikes. It brings stock above reorder level to prevent immediate re-triggering of alerts."
          type="info"
          showIcon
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
              column: 'Severity',
              description: 'Visual indicator: CRITICAL (red) or LOW (orange) tag. Sortable column (critical items first).',
            },
            {
              column: 'Material Code',
              description: 'Unique identifier for the material.',
            },
            {
              column: 'Description',
              description: 'Material description for easy identification.',
            },
            {
              column: 'Current Stock',
              description: (
                <div>
                  <Text>Current available quantity. Displayed in:</Text>
                  <br />
                  <Text className="font-bold text-red-600">Red bold</Text> for critical items
                  <br />
                  <Text className="font-semibold text-orange-600">Orange bold</Text> for low stock items
                </div>
              ),
            },
            {
              column: 'Reorder Level',
              description: 'Minimum stock threshold. When current stock falls below this, the item appears in the Reorder Module.',
            },
            {
              column: 'Stock %',
              description: 'Current stock as a percentage of reorder level. Shows how close you are to the threshold (e.g., 30% means stock is at 30% of reorder level).',
            },
            {
              column: 'Suggested Reorder Qty',
              description: (
                <div>
                  <Text>Calculated quantity to order. Includes:</Text>
                  <br />
                  • Shortage (to reach reorder level)
                  <br />
                  • 50% buffer (safety margin)
                </div>
              ),
            },
            {
              column: 'Supplier',
              description: 'Supplier name for this material (if configured in Inventory Management).',
            },
            {
              column: 'Lead Time',
              description: 'Number of days from order placement to material receipt (if configured). Helps plan when to order.',
            },
            {
              column: 'Actions',
              description: 'Create PO button to initiate purchase order creation for this material.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-amber-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Using the Reorder Module */}
      <Card>
        <Title level={3}>
          <PlayCircleOutlined className="mr-2 text-amber-500" />
          How to Use the Reorder Module
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'View Summary Cards',
              description: 'Check the three summary cards at the top to see how many items need attention (Low Stock, Critical, Action Required).',
            },
            {
              title: 'Review Low Stock Items',
              description: (
                <div className="space-y-2">
                  <Text>If items are below reorder level, a table appears showing:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Severity level (Critical or Low)',
                      'Current stock vs. reorder level',
                      'Stock percentage',
                      'Suggested reorder quantity',
                      'Supplier and lead time information',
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
              title: 'Prioritize Critical Items',
              description: 'Sort by Severity to see critical items first. These need immediate attention to prevent stockouts.',
            },
            {
              title: 'Review Suggested Quantities',
              description: 'Check the Suggested Reorder Qty column. This is calculated to bring stock to a safe level (reorder level + 50% buffer).',
            },
            {
              title: 'Check Supplier and Lead Time',
              description: 'Review supplier information and lead times to plan when to place orders. Order critical items immediately.',
            },
            {
              title: 'Create Purchase Orders',
              description: (
                <div className="space-y-2">
                  <Text>Click "Create PO" button for each item to:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Initiate purchase order creation',
                      'Use suggested reorder quantity',
                      'Reference supplier information',
                      'Plan delivery based on lead time',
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
              title: 'Monitor After Reorder',
              description: 'After materials are received and inventory is updated, items will disappear from the Reorder Module when stock exceeds reorder level.'
            },
          ]}
        />
      </Card>

      {/* Empty State */}
      <Card>
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-500" />
          When All Stock Levels Are Adequate
        </Title>
        
        <Alert
          message="Good News!"
          description="If you see a green checkmark with 'All Stock Levels Are Adequate', all materials are above their reorder levels."
          type="success"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            'No items appear in the Reorder Module table',
            'Summary cards show zero for Low Stock and Critical Items',
            'This means all materials have sufficient stock',
            'Continue monitoring - stock levels change as materials are consumed',
            'Items will reappear in the Reorder Module when stock falls below reorder level',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Integration with Inventory */}
      <Card>
        <Title level={3}>
          <LinkOutlined className="mr-2 text-blue-500" />
          Integration with Inventory Management
        </Title>
        
        <List
          dataSource={[
            {
              relationship: 'Reorder Level',
              description: 'Set in Inventory Management. When current stock falls below this level, the item appears in Reorder Module.',
            },
            {
              relationship: 'Current Stock',
              description: 'Automatically updated when materials are issued through Material Requisition. Reorder Module reflects real-time stock levels.',
            },
            {
              relationship: 'Supplier Information',
              description: 'Configured in Inventory Management. Displayed in Reorder Module to help with purchase order creation.',
            },
            {
              relationship: 'Lead Time',
              description: 'Set in Inventory Management. Shown in Reorder Module to help plan when to place orders.',
            },
            {
              relationship: 'Stock Updates',
              description: 'When materials are received and inventory is updated, items automatically disappear from Reorder Module if stock exceeds reorder level.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-amber-600">{item.relationship}:</Text> {item.description}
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
            'Check the Reorder Module daily to catch low stock early',
            'Prioritize critical items - order these immediately to prevent stockouts',
            'Use suggested reorder quantities as a starting point, adjust based on your needs',
            'Consider lead times when planning orders - order critical items well before stock runs out',
            'Set realistic reorder levels in Inventory Management based on consumption patterns',
            'Keep supplier information updated for quick purchase order creation',
            'Monitor stock percentages to understand how close items are to reorder level',
            'Review the Reorder Module after material issues to see updated stock levels',
            'Use the buffer in suggested quantities to maintain safety stock',
            'Create purchase orders promptly for critical items to avoid production delays',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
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
              issue: 'No items showing in Reorder Module',
              solution: 'This is normal if all stock levels are adequate. Items appear automatically when stock falls below reorder level.',
            },
            {
              issue: 'Suggested reorder quantity seems too high',
              solution: 'The calculation includes a 50% buffer. You can adjust the quantity when creating the purchase order based on your needs.',
            },
            {
              issue: 'Critical items not showing',
              solution: 'Critical items are those below 50% of reorder level. If stock is between 50-100% of reorder level, it shows as LOW (not critical).',
            },
            {
              issue: 'Supplier information missing',
              solution: 'Add supplier information in Inventory Management. Go to the material and update the Supplier Name field.',
            },
            {
              issue: 'Items not disappearing after stock update',
              solution: 'Ensure stock is updated in Inventory Management. Items disappear when current stock exceeds reorder level.',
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
    </div>
  );
}

