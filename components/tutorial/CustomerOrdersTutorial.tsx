'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Steps, Timeline } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ShoppingCartOutlined, ShoppingOutlined, ToolOutlined,
  CarOutlined, UserOutlined, LoginOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function CustomerOrdersTutorial() {
  const router = useRouter();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-blue-600" />
          <div>
            <Title level={2} className="!mb-0">Customer Orders - User Guide</Title>
            <Text type="secondary">Learn how to create and manage customer orders in the ERP system</Text>
          </div>
        </div>
      </Card>

      {/* Complete User Journey Flowchart - PROMINENT */}
      <Card className="border-2 border-blue-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <InfoCircleOutlined className="mr-2 text-blue-500" />
            Complete Manufacturing Workflow
          </Title>
          <Tag color="blue" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Customer Orders is the <strong>starting point</strong> of your manufacturing journey. Every order from customers begins here and flows through the entire system.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
          <Steps
            direction="vertical"
            size="default"
            items={[
              {
                title: (
                  <div className="flex items-center gap-2">
                    <LoginOutlined className="text-lg" />
                    <span>Login</span>
                  </div>
                ),
                description: 'Access the ERP system',
                status: 'finish',
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <UserOutlined className="text-lg" />
                    <span>Dashboard</span>
                  </div>
                ),
                description: 'View overview of operations',
                status: 'finish',
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingCartOutlined className="text-lg" />
                    <span>Setup Products (Required First)</span>
                  </div>
                ),
                description: 'Add products in Product Master / BOM before creating orders',
                status: 'finish',
                onClick: () => router.push('/inventory/products'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingCartOutlined className="text-2xl text-blue-600" />
                    <span className="text-lg font-bold text-blue-600">Customer Orders</span>
                    <Tag color="blue" className="ml-2">CURRENT STEP</Tag>
                  </div>
                ),
                description: 'Record orders from customers - This is where all production begins!',
                status: 'process',
                icon: <ShoppingCartOutlined className="text-blue-600" />,
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingOutlined className="text-lg" />
                    <span>Sales Orders</span>
                  </div>
                ),
                description: 'Convert approved customer orders to sales orders',
                status: 'wait',
                onClick: () => router.push('/orders/sales-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ToolOutlined className="text-lg" />
                    <span>Production Orders</span>
                  </div>
                ),
                description: 'Schedule production based on sales orders',
                status: 'wait',
                onClick: () => router.push('/production/orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <LinkOutlined className="text-lg" />
                    <span>Material Orders</span>
                  </div>
                ),
                description: 'Auto-generated material requirements',
                status: 'wait',
                onClick: () => router.push('/production/material-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-lg" />
                    <span>Quality Inspection</span>
                  </div>
                ),
                description: 'Inspect produced items',
                status: 'wait',
                onClick: () => router.push('/quality/inspection'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <CarOutlined className="text-lg" />
                    <span>Shipping</span>
                  </div>
                ),
                description: 'Dispatch to customers',
                status: 'wait',
                onClick: () => router.push('/orders/shipping'),
                style: { cursor: 'pointer' },
              },
            ]}
          />
        </div>

        <Alert
          message="Step 1 of 6: Customer Orders"
          description={`This is the beginning of your manufacturing journey. All production starts with a customer order. After creating and approving orders here, they flow to Sales Orders next.`}
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          {`What's Next After Customer Orders?`}
        </Title>
        <Paragraph>
          After creating and approving customer orders, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/orders/sales-orders')}
          >
            <div className="flex items-center gap-3">
              <ShoppingOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Sales Orders</Text>
                <br />
                <Text type="secondary" className="text-sm">Convert approved customer orders to sales orders</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/orders/sales-orders');
              }}
            >
              Go to Sales Orders
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/inventory/products')}
          >
            <div className="flex items-center gap-3">
              <ShoppingCartOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Product Master</Text>
                <br />
                <Text type="secondary" className="text-sm">If products are missing, add them here first</Text>
              </div>
            </div>
            <Button 
              type="default" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/inventory/products');
              }}
            >
              Go to Product Master
            </Button>
          </Card>
        </div>
      </Card>

      {/* Pre-requisites */}
      <Card className="bg-yellow-50 border-yellow-200">
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Before You Start - Required Setup
        </Title>
        <Paragraph>
          Before creating a customer order, you need to have products set up in the system. Without products, you cannot create orders.
        </Paragraph>

        <List
          bordered
          dataSource={[
            {
              step: '1. Add Products First',
              description: 'Products must exist in the system before you can create customer orders',
              action: 'Go to Inventory → Product Master / BOM',
              link: '/inventory/products',
              icon: <ShoppingCartOutlined />,
            },
            {
              step: '2. Product Information Needed',
              description: 'Each product needs: Product Code, Name, Description, and Price',
              action: 'Fill in all required product fields',
            },
            {
              step: '3. Verify Products',
              description: 'Check that products are active and have correct pricing',
              action: 'Review product list before creating orders',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong className="text-orange-600">{item.step}</Text>
                  {item.icon && item.icon}
                </div>
                <Text>{item.description}</Text>
                <Text type="secondary" className="text-xs">
                  <strong>Action:</strong> {item.action}
                </Text>
                {item.link && (
                  <Button 
                    type="primary" 
                    icon={<LinkOutlined />}
                    onClick={() => router.push(item.link)}
                  >
                    Go to Product Master
                  </Button>
                )}
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* What is Customer Orders */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is Customer Orders?
        </Title>
        <Paragraph>
          <strong>Customer Orders</strong> is where you record incoming orders from customers. This is the starting point 
          of the entire production and fulfillment process in the ERP system.
        </Paragraph>
        <Alert
          message="Key Purpose"
          description={`Customer Orders capture: customer name, product ordered, quantity, pricing, delivery location, and delivery date. Once approved, these orders flow to Sales Orders and then to Production.`}
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Order Status Flow */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-500" />
          Order Status Flow
        </Title>
        <Paragraph>
          Every customer order moves through different statuses. Understanding this flow helps you track order progress.
        </Paragraph>
        
        <div className="my-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex flex-wrap justify-center items-center gap-4">
            {[
              { status: 'Draft', color: 'default', desc: 'Being created' },
              { status: 'Submitted', color: 'processing', desc: 'Sent for approval' },
              { status: 'Approved', color: 'success', desc: 'Ready for production' },
              { status: 'In Production', color: 'warning', desc: 'Being manufactured' },
              { status: 'Completed', color: 'success', desc: 'Delivered' },
            ].map((item, idx) => (
              <div key={item.status} className="flex items-center">
                <div className="text-center">
                  <Tag color={item.color} className="px-4 py-2 text-sm">
                    {item.status}
                  </Tag>
                  <div className="text-xs text-gray-500 mt-1">{item.desc}</div>
                </div>
                {idx < 4 && <ArrowRightOutlined className="mx-4 text-gray-400" />}
              </div>
            ))}
          </div>
          <div className="mt-4 text-center">
            <Tag color="red">Cancelled</Tag>
            <Text type="secondary" className="ml-2 text-xs">
              (can be cancelled from Draft, Submitted, or Approved status)
            </Text>
          </div>
        </div>

        <List
          bordered
          size="small"
          dataSource={[
            {
              status: 'Draft',
              canEdit: 'Yes',
              canDelete: 'Yes',
              description: 'Order is being created. You can edit it freely. Delete is available only to Tenant Admin or Super Admin.',
            },
            {
              status: 'Submitted',
              canEdit: 'Yes',
              canDelete: 'Yes',
              description: 'Order submitted for approval. Can still be edited. Delete is available only to Tenant Admin or Super Admin.',
            },
            {
              status: 'Approved',
              canEdit: 'Limited',
              canDelete: 'No',
              description: 'Order approved. Limited editing. Cannot delete.',
            },
            {
              status: 'In Production',
              canEdit: 'No',
              canDelete: 'No',
              description: 'Order in production. View only. Cannot edit or delete.',
            },
            {
              status: 'Completed',
              canEdit: 'No',
              canDelete: 'No',
              description: 'Order completed and delivered. View only.',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Tag color={item.status === 'Completed' ? 'green' : 'blue'}>
                    {item.status}
                  </Tag>
                  <Text strong>{item.description}</Text>
                </div>
                <Text type="secondary" className="text-xs">
                  Edit: {item.canEdit} | Delete: {item.canDelete}
                </Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* How to Create an Order */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-cyan-500" />
          How to Create a Customer Order
        </Title>
        <Paragraph>
          Follow these steps to create a new customer order:
        </Paragraph>

        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: `Click "New Order" Button`,
              description: 'Located at the top right of the Customer Orders page',
              status: 'finish',
            },
            {
              title: 'Fill in Customer Information',
              description: 'Enter customer name (3-100 characters)',
              status: 'finish',
            },
            {
              title: 'Select Dates',
              description: 'Choose order date (defaults to today) and delivery date (must be on or after order date)',
              status: 'finish',
            },
            {
              title: 'Enter Delivery Location',
              description: `Type delivery address. System remembers locations you've used before and suggests them as you type.`,
              status: 'finish',
            },
            {
              title: 'Select Product',
              description: 'Choose product from dropdown. If empty, you need to add products first (see Pre-requisites above).',
              status: 'finish',
            },
            {
              title: 'Enter Quantity and Price',
              description: 'Enter quantity (1-100,000). Price auto-fills from product, but you can edit it.',
              status: 'finish',
            },
            {
              title: 'Enter Tax Amount',
              description: 'Enter tax amount in Rupees (NOT percentage). For example, if tax is ₹100, enter 100.',
              status: 'finish',
            },
            {
              title: 'Review Total',
              description: 'System automatically calculates: Subtotal = Price × Quantity, Total = Subtotal + Tax',
              status: 'finish',
            },
            {
              title: 'Add Payment Terms',
              description: `Enter payment terms (e.g., "Net 30 days", "50% advance")`,
              status: 'finish',
            },
            {
              title: 'Add Notes (Optional)',
              description: 'Add any internal notes for your reference',
              status: 'finish',
            },
            {
              title: `Click "Create Order"`,
              description: `Order is created with status "Draft". You can edit it later.`,
              status: 'finish',
            },
          ]}
        />
      </Card>

      {/* Form Fields Explained */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-orange-500" />
          Form Fields Explained
        </Title>

        <Divider orientation="left">Required Fields</Divider>
        <List
          bordered
          dataSource={[
            {
              field: 'Customer Name',
              description: 'Name of the customer placing the order',
              tip: 'Use full name or company name. Must be 3-100 characters.',
            },
            {
              field: 'Order Date',
              description: 'Date when the order is placed',
              tip: 'Defaults to today. Cannot be a future date.',
            },
            {
              field: 'Delivery Date',
              description: 'Expected delivery date to the customer',
              tip: 'Must be on or after the order date. Consider production time when setting this.',
            },
            {
              field: 'Delivery Location',
              description: 'Where the order should be delivered',
              tip: `Type the address. System remembers locations you've used and suggests them as you type. This is saved at tenant level, so all users in your organization can see these suggestions.`,
            },
            {
              field: 'Product',
              description: 'Which product the customer is ordering',
              tip: `Select from dropdown. If empty, go to Inventory → Product Master / BOM to add products first.`,
              link: '/inventory/products',
            },
            {
              field: 'Quantity',
              description: 'How many units the customer wants',
              tip: 'Enter a number between 1 and 100,000.',
            },
            {
              field: 'Price (per unit)',
              description: 'Price for each unit in Rupees',
              tip: `Auto-fills from product's standard price, but you can edit it if needed.`,
            },
            {
              field: 'Tax Amount (₹)',
              description: 'Tax amount in Rupees',
              tip: 'Enter the actual tax amount in Rupees, NOT a percentage. For example, if tax is ₹100, enter 100 (not 10%).',
              warning: 'This is in Rupees, not percentage!',
            },
            {
              field: 'Payment Terms',
              description: 'How and when the customer will pay',
              tip: `Examples: "Net 30 days", "50% advance, 50% on delivery", "Cash on delivery"`,
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong className="text-blue-600">{item.field}</Text>
                  {item.link && (
                    <Button 
                      type="link" 
                      icon={<LinkOutlined />}
                      onClick={() => router.push(item.link)}
                    >
                      Add Products
                    </Button>
                  )}
                </div>
                <Text>{item.description}</Text>
                <Text type="secondary" className="text-xs">
                  <strong>Tip:</strong> {item.tip}
                </Text>
                {item.warning && (
                  <Alert
                    message={item.warning}
                    type="warning"
                    showIcon
                  />
                )}
              </Space>
            </List.Item>
          )}
        />

        <Divider orientation="left">Optional Fields</Divider>
        <List
          bordered
          dataSource={[
            {
              field: 'Internal Notes',
              description: 'Private notes for your team',
              tip: 'Only visible to internal users, not customers. Use for special instructions or reminders.',
            },
            {
              field: 'Status',
              description: 'Order status (only when editing)',
              tip: 'Change status when editing an order. Status determines what actions you can take.',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-gray-600">{item.field}</Text>
                <Text>{item.description}</Text>
                <Text type="secondary" className="text-xs">
                  <strong>Tip:</strong> {item.tip}
                </Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider orientation="left">Auto-Calculated Fields</Divider>
        <Alert
          message="Automatic Calculations"
          description={
            <div>
              <p><strong>Subtotal</strong> = Price × Quantity</p>
              <p><strong>Total</strong> = Subtotal + Tax</p>
              <p className="mt-2">{`These are calculated automatically as you type. You don't need to calculate them manually.`}</p>
            </div>
          }
          type="success"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* What Happens After Creating Order */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-500" />
          What Happens After Creating a Customer Order?
        </Title>
        <Paragraph>
          {`Once you create a customer order, here's what happens next in the system:`}
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Order Created (Draft Status)</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Order is saved with "Draft" status. You can edit it, and Tenant Admin or Super Admin can delete it.`}
                  </div>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>{`Change Status to "Submitted"`}</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`When ready, change status to "Submitted" to send for approval.`}
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>{`Approve Order (Status: "Approved")`}</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Once approved, the order is ready to be converted to a Sales Order.
                  </div>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Create Sales Order</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Go to Sales Orders page and create a sales order from this approved customer order.
                  </div>
                  <Button 
                    type="link" 
                    icon={<LinkOutlined />}
                    onClick={() => router.push('/orders/sales-orders')}
                    className="mt-2"
                  >
                    Go to Sales Orders
                  </Button>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>Sales Order Triggers Production</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`When Sales Order status changes to "Released", it automatically creates a Production Order.`}
                  </div>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>Material Orders Auto-Generated</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Production Order automatically generates Material Orders based on the product's Bill of Materials (BOM).`}
                  </div>
                </div>
              ),
            },
            {
              color: 'cyan',
              children: (
                <div>
                  <Text strong>Production & Quality</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Items are produced, inspected for quality, and then prepared for shipping.
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Shipping & Delivery</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Order is shipped and delivered to customer. Customer Order status changes to "Completed".`}
                  </div>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Common Issues */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-red-500" />
          Common Issues & Solutions
        </Title>

        <List
          bordered
          dataSource={[
            {
              issue: 'Product Dropdown is Empty',
              solution: 'You need to add products first. Go to Inventory → Product Master / BOM and add products.',
              action: 'Navigate to Product Master',
              link: '/inventory/products',
            },
            {
              issue: 'Cannot Edit Order',
              solution: `Orders with status "Completed" or "Cancelled" cannot be edited. Create a new order if needed.`,
            },
            {
              issue: 'Cannot Delete Order',
              solution: `Only Tenant Admin or Super Admin can delete customer orders. Orders with status "In Production" or "Completed" also cannot be deleted. Cancel the order first if needed.`,
            },
            {
              issue: 'Delivery Date Error',
              solution: 'Delivery date must be on or after the order date. Select a valid future date.',
            },
            {
              issue: 'Total Amount Looks Wrong',
              solution: 'Check Price × Quantity + Tax. The system calculates this automatically, but verify your inputs.',
            },
            {
              issue: 'Delivery Location Not Saving',
              solution: 'Make sure location is 3-100 characters. The system saves it automatically when you create an order.',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-red-600">{item.issue}</Text>
                <Text>{item.solution}</Text>
                {item.link && (
                  <Button 
                    type="link" 
                    icon={<LinkOutlined />}
                    onClick={() => router.push(item.link)}
                  >
                    {item.action}
                  </Button>
                )}
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card className="bg-green-50 border-green-200">
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-600" />
          Next Steps After Creating Customer Order
        </Title>
        <List
          bordered
          dataSource={[
            {
              step: '1. Review Your Order',
              description: 'Check all details are correct before submitting',
            },
            {
              step: `2. Change Status to "Submitted"`,
              description: 'When ready, change status to submit for approval',
            },
            {
              step: '3. Approve the Order',
              description: `Change status to "Approved" when ready`,
            },
            {
              step: '4. Create Sales Order',
              description: 'Go to Sales Orders page and create a sales order from this approved customer order',
              link: '/orders/sales-orders',
            },
            {
              step: '5. Monitor Production',
              description: 'Track the order through Production Orders, Material Orders, Quality, and Shipping',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong>{item.step}</Text>
                  {item.link && (
                    <Button 
                      type="link" 
                      icon={<LinkOutlined />}
                      onClick={() => router.push(item.link)}
                    >
                      Go to Sales Orders
                    </Button>
                  )}
                </div>
                <Text>{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Quick Tips */}
      <Card>
        <Title level={3}>Quick Tips</Title>
        <List
          bordered
          dataSource={[
            'Always verify product exists before creating order',
            'Set realistic delivery dates (consider production time)',
            'Double-check pricing and tax amounts before submitting',
            'Use descriptive customer names for easy identification',
            'Add internal notes for special requirements',
            `Review order details before changing status to "Approved"`,
            'Keep delivery locations consistent (system remembers them)',
            'Monitor order status regularly to track progress',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-600 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
}
