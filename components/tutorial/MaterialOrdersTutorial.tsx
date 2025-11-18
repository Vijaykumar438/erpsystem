'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, ShoppingOutlined, UserOutlined,
  LoginOutlined, ShoppingCartOutlined, ThunderboltOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

export default function MaterialOrdersTutorial() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-purple-600" />
          <div>
            <Title level={2} className="!mb-0">Material Orders - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Material Orders module</Text>
          </div>
        </div>
      </Card>

      {/* ERP User Journey Flowchart */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-purple-500" />
          Your ERP Journey: Where Material Orders Fit
        </Title>
        <Paragraph>
          This flowchart illustrates the typical user journey through the ERP system, highlighting the role of Material Orders.
        </Paragraph>

        <div className="my-6 p-6 bg-gray-50 rounded-lg">
          <Steps
            direction="vertical"
            size="small"
            items={[
              {
                title: 'Login',
                description: 'Login to the ERP system',
                icon: <LoginOutlined />,
              },
              {
                title: 'Customer Orders',
                description: 'Create customer orders with product requirements',
                icon: <ShoppingCartOutlined />,
                status: 'finish',
              },
              {
                title: 'Sales Orders',
                description: 'Convert customer orders to sales orders and approve',
                icon: <ShoppingOutlined />,
                status: 'finish',
              },
              {
                title: 'Production Orders',
                description: 'Create production orders from approved sales orders',
                icon: <ToolOutlined />,
                status: 'finish',
              },
              {
                title: 'Material Orders',
                description: 'Auto-generated from BOM based on production orders',
                icon: <ThunderboltOutlined />,
                status: 'process',
              },
              {
                title: 'Issue Materials',
                description: 'Issue materials from inventory to production',
                icon: <CheckCircleOutlined />,
              },
              {
                title: 'Production',
                description: 'Start production with materials available',
                icon: <ToolOutlined />,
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
          message="Before working with Material Orders, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'At least one Production Order created (status: Draft, Scheduled, or In Progress)',
            'BOM (Bill of Materials) configured for the product in the Production Order',
            'Materials added to Inventory Management with available quantities',
            'Production Order must not be Completed or Cancelled',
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
          What is Material Orders?
        </Title>
        <Paragraph>
          The Material Orders module manages raw material requirements for production. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Automatically generate material orders from Production Orders based on BOM',
            'Calculate required material quantities based on production quantity and BOM ratios',
            'Track material requirements vs. available inventory',
            'Identify material shortages before production starts',
            'Issue materials from inventory to production',
            'Automatically deduct inventory when materials are issued',
            'Monitor material consumption and reorder needs',
            'Link material orders to specific production orders for traceability',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-purple-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Auto-Generation Process */}
      <Card>
        <Title level={3}>
          <ThunderboltOutlined className="mr-2 text-purple-500" />
          Auto-Generation from Production Orders
        </Title>
        
        <Alert
          message="How Material Orders are Created"
          description="Material Orders are automatically generated when you create a Production Order, OR you can manually generate them using the Auto-Generate feature."
          type="info"
          showIcon
          className="mb-4"
        />

        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "Auto-Generate from PO"',
              description: 'Click the blue "Auto-Generate from PO" button in the top-right corner of the page.',
            },
            {
              title: 'Select Production Order',
              description: (
                <div>
                  <Text>Choose a Production Order from the dropdown. Only active production orders (not completed or cancelled) are shown.</Text>
                  <Alert
                    message="Note"
                    description="The dropdown shows Production Order ID, Product Code, and Status for easy identification."
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'System Looks Up BOM',
              description: 'The system automatically finds the BOM (Bill of Materials) for the product in the selected Production Order.',
            },
            {
              title: 'Calculates Material Requirements',
              description: (
                <div className="space-y-2">
                  <Text>For each material in the BOM, the system calculates:</Text>
                  <br />
                  <Text strong>Required Quantity = Production Order Planned Quantity × BOM Quantity Per Unit</Text>
                  <br />
                  <Text type="secondary">Example: If producing 100 units and BOM requires 2kg per unit, then 200kg is required.</Text>
                </div>
              ),
            },
            {
              title: 'Checks Inventory Availability',
              description: 'The system checks if sufficient inventory is available for each material.',
            },
            {
              title: 'Creates Material Orders',
              description: (
                <div className="space-y-2">
                  <Text>Creates a Material Order for each BOM item with:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Material Code and Name (from BOM)',
                      'Required Quantity (calculated)',
                      'Unit of Measure (from Inventory)',
                      'Shortage Flag (if inventory is insufficient)',
                      'Status: Draft (ready to be issued)',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <CheckCircleOutlined className="text-green-500 mr-2" />
                        {item}
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              title: 'Material Orders Ready',
              description: 'Material Orders are created and appear in the table. You can now issue materials when ready.',
            },
          ]}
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
              card: 'Total Orders',
              description: 'Total number of material orders in the system (all statuses).',
            },
            {
              card: 'Total Required',
              description: 'Sum of all required quantities across all material orders. This is the total material needed for all production orders.',
            },
            {
              card: 'Total Issued',
              description: 'Sum of all issued quantities. This shows how much material has been issued to production so far.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-purple-600">{item.card}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Shortage Detection */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Material Shortage Detection
        </Title>
        
        <Alert
          message="Automatic Shortage Detection"
          description="The system automatically detects material shortages when creating material orders."
          type="warning"
          showIcon
          className="mb-4"
        />

        <Paragraph>
          When a Material Order is created, the system:
        </Paragraph>
        <List
          dataSource={[
            'Compares required quantity with available inventory',
            'Flags the Material Order with a SHORTAGE tag if inventory is insufficient',
            'Highlights the row in red for easy identification',
            'Shows a warning banner at the top if any shortages are detected',
          ]}
          renderItem={(item) => (
            <List.Item>
              <WarningOutlined className="text-orange-500 mr-2" />
              {item}
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="What to Do When Shortages Are Detected"
          description="If you see shortage flags, you must resolve them before production can start."
          type="error"
          showIcon
          className="mb-4"
        />
        <List
          dataSource={[
            'Check Inventory Management to see current stock levels',
            'Create Purchase Orders for missing materials',
            'Wait for materials to arrive and be added to inventory',
            'Once inventory is sufficient, the shortage flag will be cleared automatically',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-red-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Status Workflow */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-blue-500" />
          Material Order Status Workflow
        </Title>
        <Paragraph>
          Material Orders follow a specific status workflow:
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'gray',
              children: (
                <div>
                  <Tag color="default">DRAFT</Tag>
                  <Text className="ml-2">Initial state when created. Material order is ready but materials not yet issued.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Tag color="processing">PARTIAL</Tag>
                  <Text className="ml-2">Some materials have been issued but not the full required quantity.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Tag color="success">ISSUED</Tag>
                  <Text className="ml-2">Full required quantity has been issued. Inventory is deducted automatically.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Tag color="error">CANCELLED</Tag>
                  <Text className="ml-2">Material order was cancelled. Cannot be issued.</Text>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Issuing Materials */}
      <Card>
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-500" />
          Issuing Materials
        </Title>
        
        <Paragraph>
          When you&apos;re ready to provide materials to production, you can issue them:
        </Paragraph>

        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Review Material Orders',
              description: 'Check the Material Orders table to see which materials need to be issued. Look for Draft or Partial status.',
            },
            {
              title: 'Verify Inventory Availability',
              description: 'Ensure sufficient inventory is available. Check the Shortage column - it should show OK (green tag).',
            },
            {
              title: 'Click "Issue" Action',
              description: 'Click the "Issue" button in the Actions column for the material order you want to issue.',
            },
            {
              title: 'System Issues Materials',
              description: (
                <div className="space-y-2">
                  <Text>The system automatically:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Issues the full required quantity',
                      'Deducts the quantity from inventory',
                      'Updates Material Order status to ISSUED',
                      'Records Issue Date and Issued By (your email)',
                      'Recalculates inventory flags (low stock, shortage, suggested order quantity)',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <CheckCircleOutlined className="text-green-500 mr-2" />
                        {item}
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              title: 'Materials Ready for Production',
              description: 'Once issued, materials are available for production. The Production Order can now start.',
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
              column: 'MO ID',
              description: 'Unique material order identifier (e.g., MO-001, MO-002).',
            },
            {
              column: 'PO ID',
              description: 'The Production Order ID that this material order is linked to.',
            },
            {
              column: 'Material',
              description: 'Material name and description (from BOM and Inventory).',
            },
            {
              column: 'Material Code',
              description: 'Unique code for the material (from Inventory).',
            },
            {
              column: 'Unit',
              description: 'Unit of measure (e.g., kg, liters, pieces).',
            },
            {
              column: 'Required',
              description: 'Total quantity required for production (calculated from BOM and production quantity).',
            },
            {
              column: 'Issued',
              description: 'Quantity that has been issued from inventory to production.',
            },
            {
              column: 'Shortage',
              description: 'Shows OK (green) if inventory is sufficient, or SHORTAGE (red) if insufficient.',
            },
            {
              column: 'Issue Date',
              description: 'Date when materials were issued (if issued).',
            },
            {
              column: 'Issued By',
              description: 'Email of the user who issued the materials.',
            },
            {
              column: 'Status',
              description: 'Current status: Draft, Partial, Issued, or Cancelled.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-purple-600">{item.column}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Auto-Deduction Logic */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Automatic Inventory Deduction
        </Title>
        
        <Alert
          message="When You Issue Materials"
          description="The system automatically manages inventory when materials are issued."
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            'Inventory quantity is reduced by the issued amount',
            'Low stock flag is recalculated based on new inventory level',
            'Shortage quantity is recalculated if inventory falls below required levels',
            'Suggested order quantity is updated based on consumption rate',
            'Consumption rate is calculated from material order history',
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
          <ArrowRightOutlined className="mr-2 text-purple-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After creating and issuing Material Orders, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Materials Issued</Text>
                  <br />
                  <Text type="secondary">Materials are deducted from inventory and ready for production.</Text>
                </div>
              ),
            },
            {
              color: 'processing',
              children: (
                <div>
                  <Text strong>Start Production</Text>
                  <br />
                  <Text type="secondary">Go to Production Orders and change status to IN PROGRESS.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Production Begins</Text>
                  <br />
                  <Text type="secondary">Production uses the issued materials to manufacture products.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Quality Inspection</Text>
                  <br />
                  <Text type="secondary">Produced items go through quality checks.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Complete Production</Text>
                  <br />
                  <Text type="secondary">Production is completed and items are ready for shipping.</Text>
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
              issue: 'No Production Orders in dropdown',
              solution: 'Ensure you have active Production Orders (not completed or cancelled). Only active orders appear in the dropdown.',
            },
            {
              issue: 'BOM not found error',
              solution: 'Configure BOM for the product in the Production Order. Go to Products page and add BOM items.',
            },
            {
              issue: 'Material Orders not generated',
              solution: 'Check that BOM is configured and materials exist in Inventory. The system needs both to generate material orders.',
            },
            {
              issue: 'Cannot issue materials (shortage)',
              solution: 'Resolve material shortages first. Add materials to inventory or create purchase orders. The shortage flag must be cleared before issuing.',
            },
            {
              issue: 'Inventory not deducting',
              solution: 'Ensure you click the Issue button. Inventory is only deducted when status changes to ISSUED. Check that you have sufficient inventory.',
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
            'Always check for shortages before starting production',
            'Issue materials only when ready to start production',
            'Monitor inventory levels regularly to avoid shortages',
            'Use the summary cards to track total material requirements',
            'Review shortage flags and resolve them promptly',
            'Keep BOM updated to ensure accurate material calculations',
            'Issue materials in batches if needed (partial issue is supported)',
            'Verify material codes match between BOM and Inventory',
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

