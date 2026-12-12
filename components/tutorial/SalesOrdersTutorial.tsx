'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ShoppingOutlined, ShoppingCartOutlined, ToolOutlined,
  CarOutlined, UserOutlined, LoginOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function SalesOrdersTutorial() {
  const router = useRouter();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-blue-600" />
          <div>
            <Title level={2} className="!mb-0">Sales Orders - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Sales Orders module</Text>
          </div>
        </div>
      </Card>

      {/* Complete Manufacturing Workflow - PROMINENT */}
      <Card className="border-2 border-blue-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-blue-500" />
            Complete Manufacturing Workflow
          </Title>
          <Tag color="blue" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Sales Orders convert approved Customer Orders into orders that trigger production. When you "release" a Sales Order, 
          the system automatically creates a Production Order and Material Requisition.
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
                    <ShoppingCartOutlined className="text-lg" />
                    <span>Customer Orders</span>
                  </div>
                ),
                description: 'Orders come in from customers',
                status: 'finish',
                onClick: () => router.push('/orders/customer-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingOutlined className="text-2xl text-blue-600" />
                    <span className="text-lg font-bold text-blue-600">Sales Orders</span>
                    <Tag color="blue" className="ml-2">CURRENT STEP</Tag>
                  </div>
                ),
                description: 'Convert approved customer orders to sales orders. Release to trigger production!',
                status: 'process',
                icon: <ShoppingOutlined className="text-blue-600" />,
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ToolOutlined className="text-lg" />
                    <span>Production Orders</span>
                  </div>
                ),
                description: 'Auto-created when Sales Order is released',
                status: 'wait',
                onClick: () => router.push('/production/orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <LinkOutlined className="text-lg" />
                    <span>Material Requisitions</span>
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
          message="Step 2 of 6: Sales Orders"
          description="Sales Orders bridge customer orders and production. When you release a Sales Order, production automatically begins - the system creates Production Orders and Material Requisitions for you!"
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          {`What's Next After Sales Orders?`}
        </Title>
        <Paragraph>
          After creating and releasing a Sales Order, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/production/orders')}
          >
            <div className="flex items-center gap-3">
              <ToolOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Production Orders</Text>
                <br />
                <Text type="secondary" className="text-sm">Auto-created when you release Sales Order</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/production/orders');
              }}
            >
              Go to Production Orders
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/production/material-orders')}
          >
            <div className="flex items-center gap-3">
              <LinkOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Material Requisitions</Text>
                <br />
                <Text type="secondary" className="text-sm">Auto-generated when Sales Order is released</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/production/material-orders');
              }}
            >
              Go to Material Requisitions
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
          Before creating a sales order, you need to have approved customer orders. Without approved customer orders, you cannot create sales orders.
        </Paragraph>

        <List
          bordered
          dataSource={[
            {
              step: '1. Create Customer Order',
              description: 'Go to Orders → Customer Orders → Create a new customer order',
              link: '/orders/customer-orders',
            },
            {
              step: '2. Approve Customer Order',
              description: 'Change the customer order status to "Approved"',
            },
            {
              step: '3. Return to Sales Orders',
              description: 'Now you can create a sales order from the approved customer order',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" className="w-full">
                <Text strong>{item.step}</Text>
                <Text>{item.description}</Text>
                {item.link && (
                  <Button type="link" onClick={() => router.push(item.link)}>
                    <LinkOutlined /> Go to Customer Orders
                  </Button>
                )}
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Page Purpose */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is Sales Orders?
        </Title>
        <Paragraph>
          The <strong>Sales Orders</strong> module converts approved customer orders into internal sales orders that trigger production.
          Sales orders link customer requirements to manufacturing operations and automatically create production orders when released.
        </Paragraph>
        <Alert
          message="Key Purpose"
          description={`Sales Orders serve as the bridge between customer orders and production. When a sales order status changes to "Released", it automatically creates a Production Order and associated Material Requisitions based on the product's Bill of Materials (BOM).`}
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* How to Create a Sales Order */}
      <Card>
        <Title level={3}>
          <ShoppingOutlined className="mr-2 text-green-500" />
          How to Create a New Sales Order
        </Title>
        <Paragraph>
          Follow these steps to create a new sales order:
        </Paragraph>
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: `Click "New Sales Order" Button`,
              description: 'Located at the top right of the Sales Orders page',
              status: 'finish',
            },
            {
              title: 'Select Customer Order',
              description: 'Choose an approved customer order from the dropdown. Only approved, submitted, or in_production customer orders are shown.',
              status: 'finish',
            },
            {
              title: 'Auto-Filled Fields',
              description: 'Product Code, Product Description, and Quantity are automatically filled from the selected customer order',
              status: 'finish',
            },
            {
              title: 'Select Product (if needed)',
              description: 'Product is auto-filled, but you can change it if needed',
              status: 'finish',
            },
            {
              title: 'Enter Due Date',
              description: 'Select the date when production should be completed',
              status: 'finish',
            },
            {
              title: 'Select Manufacturing Plant',
              description: 'Choose which plant will manufacture this order (Plant 1 - Chennai, Plant 2 - Bangalore, Plant 3 - Mumbai)',
              status: 'finish',
            },
            {
              title: 'Select Transport Mode',
              description: 'Choose how the product will be shipped (Road, Rail, Air, Sea)',
              status: 'finish',
            },
            {
              title: 'Set Priority',
              description: 'Choose priority level: Low, Normal (default), or High',
              status: 'finish',
            },
            {
              title: 'Add Production Notes (Optional)',
              description: 'Add any special instructions or notes for production',
              status: 'finish',
            },
            {
              title: `Click "Create Sales Order"`,
              description: `Order is created with status "Pending". You can edit it later to change status.`,
              status: 'finish',
            },
          ]}
        />
      </Card>

      {/* Form Fields */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-cyan-500" />
          Create/Edit Sales Order Form - Field Details
        </Title>
        <Paragraph>
          When you click "New Sales Order" or edit an existing order, a form appears. Here's what each field does:
        </Paragraph>

        <Divider orientation="left">Required Fields</Divider>
        <List
          bordered
          dataSource={[
            {
              field: 'Customer Order',
              description: 'The approved customer order this sales order is based on',
              validation: 'Required, only approved/submitted/in_production orders shown',
              tip: 'When you select a customer order, Product Code, Product Description, and Quantity are automatically filled',
            },
            {
              field: 'Product',
              description: 'Product code being ordered',
              validation: 'Required, auto-filled from customer order',
              tip: 'You can change the product if needed, but it should match the customer order',
            },
            {
              field: 'Product Description',
              description: 'Description of the product',
              validation: 'Optional, auto-filled from product master',
            },
            {
              field: 'Quantity',
              description: 'Number of units to produce',
              validation: 'Required, minimum 1, auto-filled from customer order',
            },
            {
              field: 'Due Date',
              description: 'Date when production should be completed',
              validation: 'Required, must be a future date',
              tip: 'This date is used to calculate production timelines',
            },
            {
              field: 'Manufacturing Plant',
              description: 'Which manufacturing facility will produce this order',
              validation: 'Required',
              options: 'Plant 1 - Chennai, Plant 2 - Bangalore, Plant 3 - Mumbai',
            },
            {
              field: 'Transport Mode',
              description: 'How the finished product will be shipped',
              validation: 'Required',
              options: 'Road, Rail, Air, Sea',
            },
            {
              field: 'Priority',
              description: 'Order priority level',
              validation: 'Required, defaults to Normal',
              options: 'Low, Normal, High',
              tip: 'High priority orders may get expedited processing',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong className="text-blue-600">{item.field}</Text>
                  <Tag>Required</Tag>
                </div>
                <Text>{item.description}</Text>
                {item.validation && (
                  <Text type="secondary" className="text-xs">
                    <strong>Validation:</strong> {item.validation}
                  </Text>
                )}
                {item.options && (
                  <Text type="secondary" className="text-xs">
                    <strong>Options:</strong> {item.options}
                  </Text>
                )}
                {item.tip && (
                  <Alert
                    message="Tip"
                    description={item.tip}
                    type="info"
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
              field: 'Production Notes',
              description: 'Special instructions or notes for the production team',
              validation: 'Optional, free text',
            },
            {
              field: 'Status',
              description: 'Current status of the sales order. Only visible when editing.',
              validation: 'Only visible when editing',
              options: 'Pending, Approved, Released, In Production, Completed, Cancelled',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong className="text-gray-600">{item.field}</Text>
                  <Tag color="default">Optional</Tag>
                </div>
                <Text>{item.description}</Text>
                {item.validation && (
                  <Text type="secondary" className="text-xs">
                    <strong>Note:</strong> {item.validation}
                  </Text>
                )}
                {item.options && (
                  <Text type="secondary" className="text-xs">
                    <strong>Options:</strong> {item.options}
                  </Text>
                )}
              </Space>
            </List.Item>
          )}
        />

        <Divider orientation="left">Read-Only Fields (When Editing)</Divider>
        <Alert
          message="Approved By & Approval Date"
          description={
            <div>
              <p>When a sales order is released, these fields are automatically populated:</p>
              <p className="mt-2"><strong>Approved By:</strong> Email of the user who released the order</p>
              <p><strong>Approval Date:</strong> Date and time when the order was released</p>
              <p className="mt-2">These fields are read-only and cannot be edited.</p>
            </div>
          }
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Status Workflow */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-500" />
          Sales Order Status Workflow
        </Title>
        <Paragraph>
          Sales orders follow a specific status workflow. Understanding this workflow is crucial for managing production:
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Pending (Initial Status)</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Order is created but not yet approved. Can be edited, and Tenant Admin or Super Admin can delete it.
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Approved</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Order is approved and ready for release. Can still be edited (except if completed/cancelled).
                  </div>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>Released (Critical Step)</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    <strong>When you change status to "Released":</strong>
                    <ul className="list-disc ml-4 mt-1">
                      <li>Production Order is automatically created</li>
                      <li>Material Requisitions are auto-generated based on BOM</li>
                      <li>Approved By and Approval Date are set</li>
                      <li>Order cannot be deleted (only cancelled)</li>
                    </ul>
                  </div>
                </div>
              ),
            },
            {
              color: 'cyan',
              children: (
                <div>
                  <Text strong>In Production</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Production has started. Order cannot be deleted.
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Completed</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Production is finished. Order cannot be edited or deleted.
                  </div>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Cancelled</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Order is cancelled. Cannot be edited or deleted.
                  </div>
                </div>
              ),
            },
          ]}
        />

        <Alert
          message="Important: Status Change to Released"
          description={
            <div>
              <p><strong>When you change a sales order status to "Released":</strong></p>
              <ul className="list-disc ml-4 mt-2">
                <li>A Production Order is automatically created with the same product and quantity</li>
                <li>Material Requisitions are auto-generated for all materials in the product's BOM</li>
                <li>Material shortages are automatically detected and flagged</li>
                <li>You can view the created Production Order in the Production Orders page</li>
              </ul>
              <p className="mt-2">This is a one-way process - you cannot undo it!</p>
            </div>
          }
          type="warning"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* What Happens Next */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-500" />
          What Happens After Creating a Sales Order?
        </Title>
        <Paragraph>
          {`Once you create a sales order, here's what happens next in the system:`}
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Sales Order Created (Pending Status)</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Order is saved with "Pending" status. You can edit it, and Tenant Admin or Super Admin can delete it.`}
                  </div>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>{`Change Status to "Approved"`}</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`When ready, change status to "Approved" to prepare for release.`}
                  </div>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>{`Release Order (Status: "Released")`}</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    When you change status to "Released", the system automatically:
                    <ul className="list-disc ml-4 mt-1">
                      <li>Creates a Production Order</li>
                      <li>Generates Material Requisitions based on BOM</li>
                      <li>Detects material shortages</li>
                    </ul>
                  </div>
                </div>
              ),
            },
            {
              color: 'cyan',
              children: (
                <div>
                  <Text strong>Production Starts</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Production team starts manufacturing. Sales Order status changes to "In Production".
                  </div>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Quality Inspection</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    After production, items undergo quality inspection.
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
                    {`Order is shipped and delivered. Sales Order status changes to "Completed".`}
                  </div>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Table Columns */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-orange-500" />
          Sales Orders Table - Columns Explained
        </Title>
        <Paragraph>
          Each column in the Sales Orders table displays specific information. Here's what each column means:
        </Paragraph>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {[
            {
              column: 'SO ID',
              description: 'Sales Order ID (e.g., SO-001). Auto-generated by the system.',
              format: 'SO-XXX format',
            },
            {
              column: 'Customer Order',
              description: 'Customer Order ID this sales order is based on (e.g., CO-001)',
              source: 'Linked to customer_orders table',
            },
            {
              column: 'Product',
              description: 'Product name (from products table). Shows product name if available, otherwise product code.',
              source: 'Linked to products table',
            },
            {
              column: 'Quantity',
              description: 'Number of units to produce.',
              validation: 'Minimum 1, sortable',
            },
            {
              column: 'Manufacturing Plant',
              description: 'Which plant will manufacture this order',
              options: 'Plant 1 - Chennai, Plant 2 - Bangalore, Plant 3 - Mumbai',
            },
            {
              column: 'Due Date',
              description: 'Date when production should be completed.',
              format: 'MMM DD, YYYY, sortable',
            },
            {
              column: 'Priority',
              description: 'Order priority level.',
              filterable: 'Yes, can filter by priority (Low, Normal, High)',
              colorCoding: 'Low (gray), Normal (blue), High (orange)',
            },
            {
              column: 'Status',
              description: 'Current status of the sales order.',
              filterable: 'Yes, can filter by status',
              options: 'Pending, Approved, Released, In Production, Completed, Cancelled',
            },
            {
              column: 'Approved By',
              description: 'Email of user who released the order. Shows "-" if not yet released.',
            },
            {
              column: 'Approval Date',
              description: 'Date and time when order was released. Shows "-" if not yet released.',
              format: 'MMM DD, YYYY HH:mm',
            },
            {
              column: 'Actions',
              description: 'View, Edit, Delete options.',
              restrictions: 'Delete is available only to Tenant Admin or Super Admin and is also disabled by order status (for example, cannot delete "In Production" or "Completed" orders).',
            },
          ].map((item, idx) => (
            <Card key={idx} title={item.column} size="small" className="hover:shadow-md transition-shadow">
              <Paragraph className="!mb-1 text-sm">{item.description}</Paragraph>
              {item.validation && (
                <Tag color="orange" className="text-xs">Validation: {item.validation}</Tag>
              )}
              {item.format && (
                <Tag color="blue" className="text-xs">Format: {item.format}</Tag>
              )}
              {item.source && (
                <Tag color="purple" className="text-xs">Source: {item.source}</Tag>
              )}
              {item.filterable && (
                <Tag color="cyan" className="text-xs">Filterable: {item.filterable}</Tag>
              )}
              {item.options && (
                <Tag color="green" className="text-xs">Options: {item.options}</Tag>
              )}
              {item.colorCoding && (
                <Tag color="geekblue" className="text-xs">Colors: {item.colorCoding}</Tag>
              )}
              {item.restrictions && (
                <Tag color="red" className="text-xs">Restrictions: {item.restrictions}</Tag>
              )}
            </Card>
          ))}
        </div>
      </Card>

      {/* Actions & Buttons */}
      <Card>
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-500" />
          Actions & Buttons Explained
        </Title>

        <List
          bordered
          dataSource={[
            {
              action: 'New Sales Order Button',
              location: 'Top right of page',
              description: 'Opens the Create Sales Order form modal.',
              icon: 'Plus icon',
            },
            {
              action: 'View Details',
              location: 'Actions dropdown (three dots)',
              description: 'View complete sales order details (coming soon).',
              icon: 'Eye icon',
            },
            {
              action: 'Edit Order',
              location: 'Actions dropdown',
              description: 'Edit sales order details. Disabled if status is Completed or Cancelled.',
              restrictions: 'Cannot edit Completed or Cancelled orders.',
            },
            {
              action: 'Delete Order',
              location: 'Actions dropdown',
              description: 'Permanently delete sales order. Only Tenant Admin or Super Admin can do this, and it is disabled if status is In Production or Completed.',
              restrictions: `Only Tenant Admin or Super Admin can delete. Orders in "In Production" or "Completed" status cannot be deleted.`,
              warning: 'This action cannot be undone!',
            },
            {
              action: 'Table Sorting',
              location: 'Column headers',
              description: 'Click column headers to sort data. Arrows indicate sortable columns.',
              sortable: 'Quantity, Due Date',
            },
            {
              action: 'Status Filter',
              location: 'Status column header',
              description: 'Filter orders by status using the filter icon.',
              options: 'Pending, Approved, Released, In Production, Completed, Cancelled',
            },
            {
              action: 'Priority Filter',
              location: 'Priority column header',
              description: 'Filter orders by priority using the filter icon.',
              options: 'Low, Normal, High',
            },
            {
              action: 'Pagination',
              location: 'Bottom of table',
              description: 'Navigate through pages and change items displayed per page (10, 25, 50, 100).',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong>{item.action}</Text>
                  {item.location && (
                    <Tag color="blue" className="text-xs">{item.location}</Tag>
                  )}
                </div>
                <Text>{item.description}</Text>
                {item.restrictions && (
                  <Alert
                    message="Restrictions"
                    description={item.restrictions}
                    type="warning"
                    showIcon
                  />
                )}
                {item.warning && (
                  <Alert
                    message="Warning"
                    description={item.warning}
                    type="error"
                    showIcon
                  />
                )}
                {item.sortable && (
                  <Text type="secondary" className="text-xs">
                    <strong>Sortable columns:</strong> {item.sortable}
                  </Text>
                )}
                {item.options && (
                  <Text type="secondary" className="text-xs">
                    <strong>Options:</strong> {item.options}
                  </Text>
                )}
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Edge Cases & Troubleshooting */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-red-500" />
          Edge Cases & Troubleshooting
        </Title>

        <List
          bordered
          dataSource={[
            {
              issue: 'Customer Order Dropdown is Empty',
              cause: 'No customer orders are approved, submitted, or in_production.',
              solution: 'Go to Customer Orders page and approve some orders. Only approved/submitted/in_production customer orders appear in the dropdown.',
              link: '/orders/customer-orders',
            },
            {
              issue: 'Cannot Edit Order',
              cause: 'Order status is "Completed" or "Cancelled".',
              solution: `Orders with status "Completed" or "Cancelled" cannot be edited. Create a new sales order if needed.`,
            },
            {
              issue: 'Cannot Delete Order',
              cause: 'Order status is "In Production" or "Completed".',
              solution: `Only Tenant Admin or Super Admin can delete sales orders. Orders with status "In Production" or "Completed" also cannot be deleted. Cancel the order first if needed.`,
            },
            {
              issue: 'Product Not Auto-Filled',
              cause: 'Selected customer order has a product code that doesn\'t exist in products table.',
              solution: 'Ensure the product exists in Product Master. Go to Inventory → Product Master / BOM to add the product.',
              link: '/inventory/products',
            },
            {
              issue: 'Production Order Not Created After Release',
              cause: 'Product doesn\'t have a BOM configured, or BOM has no active recipes.',
              solution: 'Ensure the product has a BOM with active recipes. Go to Inventory → Product Master / BOM → Manage BOM for the product.',
              link: '/inventory/products',
            },
            {
              issue: 'Material Requisitions Not Generated',
              cause: 'Product BOM is empty or has no active recipes within date range.',
              solution: 'Check the product BOM configuration. Ensure BOM items are marked as "Active Recipe" and dates are valid.',
              link: '/inventory/products',
            },
            {
              issue: 'Sales Order ID Not Generated',
              cause: 'Database connection issue or tenant not selected.',
              solution: 'Ensure tenant is selected (for super admin) and database is connected. Check API logs.',
            },
            {
              issue: 'Status Cannot Be Changed to Released',
              cause: 'Order might be in a state that prevents release, or validation error.',
              solution: 'Check that all required fields are filled. Ensure order is in "Pending" or "Approved" status before releasing.',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong className="text-red-600">{item.issue}</Text>
                </div>
                <div>
                  <Text type="secondary" className="text-xs">
                    <strong>Cause:</strong> {item.cause}
                  </Text>
                </div>
                <Alert
                  message="Solution"
                  description={
                    <div>
                      <Text>{item.solution}</Text>
                      {item.link && (
                        <div className="mt-2">
                          <Button type="link" onClick={() => router.push(item.link)}>
                            <LinkOutlined /> Go to {item.link.includes('customer-orders') ? 'Customer Orders' : 'Product Master'}
                          </Button>
                        </div>
                      )}
                    </div>
                  }
                  type="success"
                  showIcon
                />
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Best Practices */}
      <Card className="bg-green-50 border-green-200">
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-green-600" />
          Best Practices
        </Title>
        <List
          bordered
          dataSource={[
            'Always verify customer order is approved before creating sales order',
            'Set realistic due dates (consider production time and material availability)',
            'Select the correct manufacturing plant based on capacity and location',
            'Use priority levels appropriately - High priority for urgent orders',
            'Add production notes for special requirements or instructions',
            'Verify product has BOM configured before releasing sales order',
            'Check material availability before releasing to avoid shortages',
            'Review sales order details before changing status to "Released"',
            'Monitor released orders to ensure production orders are created',
            'Use status filters to track orders at different stages',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-600 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Quick Reference */}
      <Card>
        <Title level={3}>Quick Reference</Title>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card title="Key Actions">
            <List>
              <List.Item>Create New Sales Order</List.Item>
              <List.Item>Edit Existing Order</List.Item>
              <List.Item>Release Order (Auto-creates Production Order)</List.Item>
              <List.Item>Delete Order</List.Item>
            </List>
          </Card>
          <Card title="Status Workflow">
            <List>
              <List.Item>Pending → Approved</List.Item>
              <List.Item>Approved → Released</List.Item>
              <List.Item>Released → In Production</List.Item>
              <List.Item>In Production → Completed</List.Item>
            </List>
          </Card>
          <Card title="Next Steps">
            <List>
              <List.Item>1. Create Sales Order</List.Item>
              <List.Item>2. Change Status to "Approved"</List.Item>
              <List.Item>3. Release Order (creates Production Order)</List.Item>
              <List.Item>4. Monitor Production</List.Item>
            </List>
          </Card>
        </div>
      </Card>
    </div>
  );
}

