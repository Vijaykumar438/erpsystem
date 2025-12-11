'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, ShoppingOutlined, UserOutlined,
  LoginOutlined, ShoppingCartOutlined, DatabaseOutlined, InboxOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function InventoryManagementTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-indigo-600" />
          <div>
            <Title level={2} className="!mb-0">Inventory Management - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Inventory Management module</Text>
          </div>
        </div>
      </Card>

      {/* Inventory Management: Foundation Module - PROMINENT */}
      <Card className="border-2 border-indigo-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-indigo-500" />
            Inventory Management: Foundation of Production
          </Title>
          <Tag color="indigo" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Inventory Management is the <strong>foundation</strong> of your manufacturing process. You need materials in inventory 
          before you can produce anything. This module tracks all raw materials, packaging, and consumables, and automatically 
          updates when materials are issued during production.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg border-2 border-indigo-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-indigo-400">
              <DatabaseOutlined className="text-5xl text-indigo-600 mb-2" />
              <div className="text-xl font-bold text-indigo-600">Inventory Management</div>
              <div className="text-sm text-gray-600 mt-2">Foundation Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-indigo-300"
              onClick={() => router.push('/inventory/products')}
            >
              <FileTextOutlined className="text-2xl text-indigo-500 mb-2" />
              <Text strong className="text-xs block">Products & BOM</Text>
              <Text type="secondary" className="text-xs">Uses materials to create recipes</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300"
              onClick={() => router.push('/production/material-orders')}
            >
              <LinkOutlined className="text-2xl text-blue-500 mb-2" />
              <Text strong className="text-xs block">Material Orders</Text>
              <Text type="secondary" className="text-xs">Checks inventory availability</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/inventory/reorder')}
            >
              <InboxOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Reorder Module</Text>
              <Text type="secondary" className="text-xs">Suggests purchases from inventory</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Foundation Module"
          description="Inventory Management supports the entire manufacturing process. Materials are automatically deducted when issued from Material Orders. Set up materials here first before creating products and starting production."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Setting Up Inventory?
        </Title>
        <Paragraph>
          After adding materials to inventory, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/inventory/products')}
          >
            <div className="flex items-center gap-3">
              <FileTextOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Products & BOM</Text>
                <br />
                <Text type="secondary" className="text-sm">Create products and configure Bill of Materials using your inventory items</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/inventory/products');
              }}
            >
              Go to Products & BOM
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/inventory/reorder')}
          >
            <div className="flex items-center gap-3">
              <InboxOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Reorder Module</Text>
                <br />
                <Text type="secondary" className="text-sm">If materials are low, use Reorder Module to get purchase suggestions</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/inventory/reorder');
              }}
            >
              Go to Reorder Module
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
          message="Before adding materials to inventory, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Material codes identified (unique identifiers for each material)',
            'Material descriptions and categories defined',
            'Unit of measure determined (kg, liters, pieces, etc.)',
            'Reorder levels and max stock levels planned',
            'Supplier information available (optional but recommended)',
            'Cost per unit information (optional)',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Auto-Seeded Raw Materials */}
      <Card className="bg-blue-50 border-blue-200">
        <Title level={3}>
          <DatabaseOutlined className="mr-2 text-blue-600" />
          Auto-Seeded Raw Materials
        </Title>
        <Alert
          message="5 Raw Materials Automatically Created"
          description="When your tenant database is initialized, 5 raw materials are automatically added to inventory and ready to use immediately."
          type="success"
          showIcon
          className="mb-4"
        />
        <Paragraph>
          The system automatically seeds these 5 raw materials when the database schema is created:
        </Paragraph>
        <List
          bordered
          dataSource={[
            { code: 'BTL-EMPTY', name: 'Bottle', qty: '10,000 pieces', reorder: '2,000', supplier: 'Bottle Suppliers Inc' },
            { code: 'BALL-GREEN', name: 'Ball-Green', qty: '5,000 pieces', reorder: '1,000', supplier: 'Ball Manufacturers Ltd' },
            { code: 'BALL-BLUE', name: 'Ball-Blue', qty: '5,000 pieces', reorder: '1,000', supplier: 'Ball Manufacturers Ltd' },
            { code: 'BALL-ORANGE', name: 'Ball-Orange', qty: '5,000 pieces', reorder: '1,000', supplier: 'Ball Manufacturers Ltd' },
            { code: 'CAP-STD', name: 'Bottle Cap', qty: '10,000 pieces', reorder: '2,000', supplier: 'Cap Manufacturers Ltd' },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Tag color="green" className="font-mono">{item.code}</Tag>
                  <Text strong>{item.name}</Text>
                </div>
                <div className="text-xs">
                  <Text type="secondary">Available: {item.qty} | Reorder Level: {item.reorder}</Text>
                  <br />
                  <Text type="secondary">Supplier: {item.supplier}</Text>
                </div>
              </Space>
            </List.Item>
          )}
        />
        <Alert
          message="Ready to Use Immediately"
          description="These 5 raw materials are pre-configured with initial quantities, reorder levels, suppliers, and costs. They are immediately available for use in BOM configurations and production. You can modify their quantities and settings as needed, or add additional materials to inventory."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Purpose */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is Inventory Management?
        </Title>
        <Paragraph>
          The Inventory Management module is the foundation of your material tracking system. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Add and manage all raw materials and packaging items',
            'Track available stock quantities in real-time',
            'Set reorder levels to prevent stockouts',
            'Monitor stock status (Critical Low, Low Stock, Adequate)',
            'Automatically calculate consumption rates from material order history',
            'Auto-detect low stock situations and calculate shortage quantities',
            'Suggest order quantities based on max stock levels and current inventory',
            'Track supplier information and lead times',
            'Monitor material costs per unit',
            'Support Material Orders by providing availability checks',
            'Enable BOM configuration by providing material master data',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-indigo-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Step-by-Step Guide */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-indigo-500" />
          Step-by-Step: Adding a New Material
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "Add Material"',
              description: 'Click the blue "Add Material" button in the top-right corner of the page.',
            },
            {
              title: 'Enter Material Code',
              description: (
                <div>
                  <Text>Enter a unique material code (e.g., MAT-001, RAW-PLASTIC-01).</Text>
                  <Alert
                    message="Important"
                    description="Material codes must be unique. They are used in BOM configuration and Material Orders."
                    type="warning"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Enter Material Description',
              description: 'Enter a clear description of the material (e.g., "High-Density Polyethylene Granules").',
            },
            {
              title: 'Select Category',
              description: (
                <div className="space-y-2">
                  <Text>Choose the material category:</Text>
                  <br />
                  <Tag color="blue">Raw Material</Tag> - Base materials used in production
                  <br />
                  <Tag color="green">Packaging</Tag> - Packaging materials (bottles, caps, labels, etc.)
                </div>
              ),
            },
            {
              title: 'Set Stock Levels',
              description: (
                <div className="space-y-2">
                  <Text strong>Available Quantity:</Text> Current stock on hand
                  <br />
                  <Text strong>Reorder Level:</Text> Minimum stock level before reordering (required)
                  <br />
                  <Text strong>Max Stock Level:</Text> Maximum stock capacity (optional, used for suggested order calculations)
                </div>
              ),
            },
            {
              title: 'Set Unit of Measure',
              description: 'Enter the unit (e.g., kg, liters, pieces, meters). This is used throughout the system.',
            },
            {
              title: 'Add Supplier Information (Optional)',
              description: (
                <div className="space-y-2">
                  <Text strong>Supplier Name:</Text> Name of the supplier
                  <br />
                  <Text strong>Lead Time (Days):</Text> Number of days it takes to receive materials after ordering
                </div>
              ),
            },
            {
              title: 'Set Cost Per Unit (Optional)',
              description: 'Enter the cost per unit in Rupees (₹). Useful for inventory valuation.',
            },
            {
              title: 'Save Material',
              description: 'Click "Add Material" to save. The system will automatically calculate consumption rate, low stock flag, and other metrics.',
            },
          ]}
        />
      </Card>

      {/* Form Fields Explained */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Form Fields Explained
        </Title>
        
        <Divider orientation="left">Required Fields</Divider>
        <List
          dataSource={[
            {
              field: 'Material Code',
              description: 'Unique identifier for the material. Used in BOM and Material Orders. Must be unique.',
            },
            {
              field: 'Material Description',
              description: 'Clear description of what the material is. Helps users identify materials easily.',
            },
            {
              field: 'Category',
              description: 'Material category: Raw Material or Packaging. Used for filtering and organization.',
            },
            {
              field: 'Available Quantity',
              description: 'Current stock on hand. This is the actual quantity available for use.',
            },
            {
              field: 'Reorder Level',
              description: 'Minimum stock level. When available quantity falls below this, low stock flag is triggered.',
            },
            {
              field: 'Unit of Measure',
              description: 'Unit for measuring the material (kg, liters, pieces, meters, etc.). Used consistently across the system.',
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

        <Divider orientation="left">Optional Fields</Divider>
        <List
          dataSource={[
            {
              field: 'Max Stock Level',
              description: 'Maximum stock capacity. Used to calculate suggested order quantities. If not set, suggested orders may not be calculated.',
            },
            {
              field: 'Supplier Name',
              description: 'Name of the supplier for this material. Useful for purchase order creation.',
            },
            {
              field: 'Lead Time (Days)',
              description: 'Number of days from order placement to material receipt. Helps in planning reorders.',
            },
            {
              field: 'Cost Per Unit',
              description: 'Cost per unit in Rupees (₹). Used for inventory valuation and cost calculations.',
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

        <Divider orientation="left">Auto-Calculated Fields (Read-Only)</Divider>
        <List
          dataSource={[
            {
              field: 'Consumption Rate',
              description: 'Automatically calculated from material order history. Shows average consumption per day.',
            },
            {
              field: 'Low Stock Flag',
              description: 'Automatically set to true when available quantity falls below reorder level.',
            },
            {
              field: 'Shortage Quantity',
              description: 'Calculated when stock is below reorder level. Shows how much is needed to reach reorder level.',
            },
            {
              field: 'Suggested Order Quantity',
              description: 'Calculated based on max stock level and current inventory. Suggests how much to order to reach max stock.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Stock Status Indicators */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Understanding Stock Status Indicators
        </Title>
        
        <Alert
          message="Automatic Status Detection"
          description="The system automatically determines stock status based on available quantity vs. reorder level."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              status: 'Adequate',
              icon: '🟢',
              color: 'green',
              condition: 'Available Quantity ≥ Reorder Level',
              description: 'Stock is sufficient. No action needed.',
            },
            {
              status: 'Low Stock',
              icon: '🟡',
              color: 'orange',
              condition: 'Available Quantity < Reorder Level but ≥ 50% of Reorder Level',
              description: 'Stock is below reorder level. Consider reordering soon.',
            },
            {
              status: 'Critical Low',
              icon: '🔴',
              color: 'red',
              condition: 'Available Quantity < 50% of Reorder Level',
              description: 'Stock is critically low. Urgent reorder required.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space>
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <Tag color={item.color} className="mb-2">{item.status}</Tag>
                  <br />
                  <Text strong>Condition:</Text> {item.condition}
                  <br />
                  <Text type="secondary">{item.description}</Text>
                </div>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Low Stock Alert Banner"
          description="If any materials are below reorder level, a warning banner appears at the top of the page showing the count of low stock items."
          type="warning"
          showIcon
          className="mb-4"
        />
      </Card>

      {/* Auto-Calculation Features */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Automatic Calculations
        </Title>
        
        <Alert
          message="Smart Inventory Tracking"
          description="The system automatically calculates several metrics to help you manage inventory efficiently."
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              metric: 'Consumption Rate',
              calculation: 'Calculated from Material Order history. Shows average daily consumption based on past material orders.',
              usage: 'Helps predict when stock will run out and plan reorders.',
            },
            {
              metric: 'Low Stock Flag',
              calculation: 'Automatically set to true when Available Quantity < Reorder Level.',
              usage: 'Triggers alerts and helps identify materials that need reordering.',
            },
            {
              metric: 'Shortage Quantity',
              calculation: 'Shortage Qty = Reorder Level - Available Quantity (if Available Qty < Reorder Level).',
              usage: 'Shows exactly how much material is needed to reach the reorder level.',
            },
            {
              metric: 'Suggested Order Quantity',
              calculation: 'Suggested Qty = Max Stock Level - Available Quantity (if Max Stock Level is set).',
              usage: 'Suggests how much to order to reach maximum stock capacity.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-indigo-600">{item.metric}:</Text>
                <br />
                <Text type="secondary">Calculation: {item.calculation}</Text>
                <br />
                <Text type="secondary">Usage: {item.usage}</Text>
              </div>
            </List.Item>
          )}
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
              column: 'Material Code',
              description: 'Unique identifier for the material. Fixed column on the left for easy reference.',
            },
            {
              column: 'Description',
              description: 'Material description for easy identification.',
            },
            {
              column: 'Category',
              description: 'Material category (Raw Material or Packaging). Filterable column.',
            },
            {
              column: 'Available Stock',
              description: (
                <div>
                  <Text>Current stock on hand with status indicator:</Text>
                  <br />
                  <span className="text-2xl">🟢</span> Adequate
                  <br />
                  <span className="text-2xl">🟡</span> Low Stock
                  <br />
                  <span className="text-2xl">🔴</span> Critical Low
                </div>
              ),
            },
            {
              column: 'Reorder Level',
              description: 'Minimum stock level. When stock falls below this, alerts are triggered.',
            },
            {
              column: 'Stock Status',
              description: 'Visual status tags: Adequate (green), Low Stock (orange), Critical Low (red). Also shows LOW STOCK tag if flag is set. Filterable.',
            },
            {
              column: 'Max Stock',
              description: 'Maximum stock capacity. Used for calculating suggested order quantities.',
            },
            {
              column: 'Consumption Rate',
              description: 'Auto-calculated average daily consumption based on material order history.',
            },
            {
              column: 'Shortage Qty',
              description: 'Shows how much material is needed to reach reorder level (if below reorder level).',
            },
            {
              column: 'Suggested Order',
              description: 'Suggests order quantity to reach max stock level (if max stock is set).',
            },
            {
              column: 'Supplier',
              description: 'Supplier name for this material (if provided).',
            },
            {
              column: 'Cost/Unit',
              description: 'Cost per unit in Rupees (₹). Sortable column.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-indigo-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Inventory Updates */}
      <Card>
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-500" />
          Updating Inventory
        </Title>
        
        <Paragraph>
          When materials are received or consumed, you need to update inventory:
        </Paragraph>

        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "Update Stock"',
              description: 'Click the actions menu (three dots) on any material row and select "Update Stock".',
            },
            {
              title: 'Modify Available Quantity',
              description: (
                <div className="space-y-2">
                  <Text>Update the Available Quantity field:</Text>
                  <br />
                  <Text strong>To add stock:</Text> Increase the quantity (e.g., after receiving a purchase order)
                  <br />
                  <Text strong>To reduce stock:</Text> Decrease the quantity (e.g., after material issue or adjustment)
                </div>
              ),
            },
            {
              title: 'Update Other Fields (Optional)',
              description: 'You can also update reorder level, max stock, supplier info, cost, etc.',
            },
            {
              title: 'Save Changes',
              description: 'Click "Update Inventory". The system will automatically recalculate consumption rate, low stock flag, shortage quantity, and suggested order quantity.',
            },
          ]}
        />

        <Divider />

        <Alert
          message="Automatic Inventory Deduction"
          description="When materials are issued through Material Orders, inventory is automatically deducted. You don't need to manually update stock in that case."
          type="info"
          showIcon
        />
      </Card>

      {/* Integration with Other Modules */}
      <Card>
        <Title level={3}>
          <LinkOutlined className="mr-2 text-blue-500" />
          Integration with Other Modules
        </Title>
        
        <List
          dataSource={[
            {
              module: 'Products & BOM',
              relationship: 'Inventory items are used to configure BOM (Bill of Materials). Materials must exist in inventory before they can be added to BOM.',
            },
            {
              module: 'Material Orders',
              relationship: 'Material Orders check inventory availability and flag shortages. When materials are issued, inventory is automatically deducted.',
            },
            {
              module: 'Production Orders',
              relationship: 'Production Orders generate Material Orders based on BOM, which then check inventory availability. Production can be blocked if materials are insufficient.',
            },
            {
              module: 'Reorder Module',
              relationship: 'Low stock flags and suggested order quantities from Inventory feed into the Reorder Module for purchase planning.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-indigo-600">{item.module}:</Text> {item.relationship}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-indigo-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After setting up inventory, here's what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Configure BOM</Text>
                  <br />
                  <Text type="secondary">Use inventory materials to configure Bill of Materials for products.</Text>
                </div>
              ),
            },
            {
              color: 'processing',
              children: (
                <div>
                  <Text strong>Create Production Orders</Text>
                  <br />
                  <Text type="secondary">Production Orders will generate Material Orders based on BOM.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Issue Materials</Text>
                  <br />
                  <Text type="secondary">Materials are issued from inventory, automatically reducing stock levels.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Monitor Stock Levels</Text>
                  <br />
                  <Text type="secondary">System automatically detects low stock and suggests reorders.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Reorder Materials</Text>
                  <br />
                  <Text type="secondary">Use suggested order quantities to create purchase orders and replenish stock.</Text>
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
              issue: 'Material code already exists',
              solution: 'Material codes must be unique. Use a different code or edit the existing material.',
            },
            {
              issue: 'Consumption rate not calculating',
              solution: 'Consumption rate is calculated from Material Order history. Create and issue Material Orders to generate consumption data.',
            },
            {
              issue: 'Suggested order quantity not showing',
              solution: 'Set Max Stock Level for the material. Suggested order quantity is only calculated when max stock is defined.',
            },
            {
              issue: 'Low stock flag not updating',
              solution: 'Update the Available Quantity. The low stock flag is automatically recalculated when stock changes.',
            },
            {
              issue: 'Cannot add material to BOM',
              solution: 'Ensure the material exists in Inventory Management first. BOM can only use materials that are in inventory.',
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
            'Use consistent material code naming conventions (e.g., MAT-001, RAW-PLASTIC-01)',
            'Set realistic reorder levels based on consumption patterns and lead times',
            'Define max stock levels to enable suggested order quantity calculations',
            'Update inventory regularly when materials are received or consumed',
            'Monitor low stock alerts and reorder promptly to avoid production delays',
            'Keep supplier information updated for easy purchase order creation',
            'Track cost per unit for accurate inventory valuation',
            'Use categories consistently to enable better filtering and reporting',
            'Review consumption rates regularly to optimize reorder levels',
            'Set appropriate lead times to plan reorders effectively',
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

