'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  CarOutlined, ShoppingOutlined, ToolOutlined,
  UserOutlined, LoginOutlined, ShoppingCartOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function ShippingScheduleTutorial() {
  const router = useRouter();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-blue-600" />
          <div>
            <Title level={2} className="!mb-0">Shipping Schedule - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Shipping Schedule module</Text>
          </div>
        </div>
      </Card>

      {/* ERP User Journey Flowchart */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-blue-500" />
          Your ERP Journey: Where Shipping Schedule Fits
        </Title>
        <Paragraph>
          This flowchart illustrates the typical user journey through the ERP system, highlighting the role of Shipping Schedule.
          Click on any step to navigate to that module (if available).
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
                status: 'finish',
                onClick: () => router.push('/login'),
                style: { cursor: 'pointer' },
              },
              {
                title: 'Dashboard',
                description: 'View overview of all operations',
                icon: <UserOutlined />,
                status: 'finish',
                onClick: () => router.push('/dashboard'),
                style: { cursor: 'pointer' },
              },
              {
                title: 'Setup Products (Required First)',
                description: 'Go to Inventory → Product Master / BOM → Add Product',
                icon: <ShoppingCartOutlined />,
                status: 'finish',
                onClick: () => router.push('/inventory/products'),
                style: { cursor: 'pointer' },
              },
              {
                title: 'Create Customer Order',
                description: 'Create a new customer order',
                icon: <ShoppingCartOutlined />,
                status: 'finish',
                onClick: () => router.push('/orders/customer-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: 'Create Sales Order',
                description: 'Convert approved customer order to sales order',
                icon: <ShoppingOutlined />,
                status: 'finish',
                onClick: () => router.push('/orders/sales-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: 'Production Order',
                description: 'Auto-created when sales order is released',
                icon: <ToolOutlined />,
                status: 'finish',
                onClick: () => router.push('/production/orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: 'Quality Inspection',
                description: 'Inspect produced items',
                icon: <CheckCircleOutlined />,
                status: 'finish',
                onClick: () => router.push('/quality/inspection'),
                style: { cursor: 'pointer' },
              },
              {
                title: 'Shipping Schedule (You are here)',
                description: 'Schedule and dispatch shipments to customers',
                icon: <CarOutlined />,
                status: 'process',
                style: { cursor: 'default', fontWeight: 'bold' },
              },
            ]}
          />
        </div>

        <Alert
          message="Current Step: Shipping Schedule"
          description="You are currently learning about Shipping Schedule. This is the final step in the order fulfillment workflow."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Pre-requisites */}
      <Card className="bg-yellow-50 border-yellow-200">
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Before You Start - Required Setup
        </Title>
        <Paragraph>
          Before creating a shipping schedule, you need to have completed or in-production sales orders. Without these, you cannot create shipping schedules.
        </Paragraph>

        <List
          bordered
          dataSource={[
            {
              step: '1. Complete Sales Order Workflow',
              description: 'Ensure sales order is completed or in production. Sales orders must go through: Pending → Approved → Released → In Production → Completed',
              link: '/orders/sales-orders',
            },
            {
              step: '2. Quality Inspection (Recommended)',
              description: 'Complete quality inspection for produced items to ensure only good quality items are shipped',
              link: '/quality/inspection',
            },
            {
              step: '3. Bottle IDs Generated (Optional)',
              description: 'If using bottle traceability, ensure bottle IDs are generated during production',
              link: '/traceability',
            },
            {
              step: '4. Return to Shipping Schedule',
              description: 'Now you can create a shipping schedule from the completed/in-production sales order',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" className="w-full">
                <Text strong>{item.step}</Text>
                <Text>{item.description}</Text>
                {item.link && (
                  <Button type="link" onClick={() => router.push(item.link)}>
                    <LinkOutlined /> Go to {item.link.includes('sales-orders') ? 'Sales Orders' : item.link.includes('inspection') ? 'Quality Inspection' : 'Traceability'}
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
          What is Shipping Schedule?
        </Title>
        <Paragraph>
          The <strong>Shipping Schedule</strong> module manages the final step of order fulfillment - scheduling and tracking shipments 
          to customers. It links completed sales orders to physical shipments, tracks vehicle and driver information, and monitors 
          delivery status from dispatch to POD (Proof of Delivery) receipt.
        </Paragraph>
        <Alert
          message="Key Purpose"
          description="Shipping Schedule ensures proper coordination of logistics, tracks bottle-level traceability (if enabled), and provides visibility into delivery status. It automatically updates timestamps when shipments are dispatched or delivered."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* How to Create a Shipping Schedule */}
      <Card>
        <Title level={3}>
          <CarOutlined className="mr-2 text-green-500" />
          How to Create a New Shipping Schedule
        </Title>
        <Paragraph>
          Follow these steps to create a new shipping schedule:
        </Paragraph>
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: `Click "Create Shipping Schedule" Button`,
              description: 'Located at the top right of the Shipping Schedule page',
              status: 'finish',
            },
            {
              title: 'Select Sales Order',
              description: 'Choose a completed or in-production sales order from the dropdown. Only these statuses are shown.',
              status: 'finish',
            },
            {
              title: 'Auto-Filled Fields',
              description: 'Customer Order ID, Product Code, and Quantity are automatically filled from the selected sales order',
              status: 'finish',
            },
            {
              title: 'Enter Dispatch Date & Time',
              description: 'Select when the shipment will be dispatched (defaults to current date/time)',
              status: 'finish',
            },
            {
              title: 'Enter Expected Delivery Date (Optional)',
              description: 'Select when the shipment is expected to be delivered',
              status: 'finish',
            },
            {
              title: 'Enter Vehicle Information',
              description: 'Enter Vehicle Number (e.g., TN-01-AB-1234), Driver Name, and Driver Contact',
              status: 'finish',
            },
            {
              title: 'Enter Destination',
              description: 'Enter the complete delivery address',
              status: 'finish',
            },
            {
              title: 'Enter Quantity to Ship',
              description: 'Quantity is auto-filled from sales order, but you can ship less if needed',
              status: 'finish',
            },
            {
              title: 'Select Bottle IDs (Optional)',
              description: 'If using traceability, select or enter bottle IDs being shipped (comma-separated)',
              status: 'finish',
            },
            {
              title: 'Add Shipping Notes (Optional)',
              description: 'Add any special instructions or notes for shipping',
              status: 'finish',
            },
            {
              title: `Click "Save" or "Dispatch Now"`,
              description: `"Save" creates with "Planned" status. "Dispatch Now" creates with "In Transit" status and sets dispatch timestamp immediately.`,
              status: 'finish',
            },
          ]}
        />
      </Card>

      {/* Form Fields */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-cyan-500" />
          Create/Edit Shipping Schedule Form - Field Details
        </Title>
        <Paragraph>
          When you click &quot;Create Shipping Schedule&quot; or edit an existing shipment, a form appears. Here&apos;s what each field does:
        </Paragraph>

        <Divider orientation="left">Required Fields</Divider>
        <List
          bordered
          dataSource={[
            {
              field: 'Sales Order Selection',
              description: 'The completed or in-production sales order this shipment is based on',
              validation: 'Required, only completed/in_production sales orders shown',
              tip: 'When you select a sales order, Customer Order ID, Product Code, and Quantity are automatically filled',
            },
            {
              field: 'Customer Order ID',
              description: 'Customer order ID (read-only, auto-filled from sales order)',
              validation: 'Auto-filled, cannot be edited',
            },
            {
              field: 'Product Code',
              description: 'Product code being shipped (read-only, auto-filled from sales order)',
              validation: 'Auto-filled, cannot be edited',
            },
            {
              field: 'Dispatch Date & Time',
              description: 'When the shipment will be dispatched',
              validation: 'Required, defaults to current date/time',
              tip: 'You can change this to schedule future dispatches',
            },
            {
              field: 'Vehicle Number',
              description: 'License plate or vehicle registration number',
              validation: 'Required, free text (e.g., TN-01-AB-1234)',
            },
            {
              field: 'Driver Name',
              description: 'Name of the driver assigned to this shipment',
              validation: 'Required',
            },
            {
              field: 'Driver Contact',
              description: 'Contact number of the driver',
              validation: 'Required, phone number format (e.g., +91-9876543210)',
            },
            {
              field: 'Destination',
              description: 'Complete delivery address where shipment will be delivered',
              validation: 'Required, multi-line text',
            },
            {
              field: 'Quantity to Ship',
              description: 'Number of units being shipped',
              validation: 'Required, minimum 1, auto-filled from sales order',
              tip: 'You can ship less than the sales order quantity if needed',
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
              field: 'Expected Delivery Date',
              description: 'When the shipment is expected to be delivered',
              validation: 'Optional, can be set later',
              tip: 'Useful for customer communication and delivery tracking',
            },
            {
              field: 'Bottle IDs Shipped',
              description: 'List of bottle IDs being shipped (for traceability)',
              validation: 'Optional, comma-separated or select from traceability',
              tip: 'You can type bottle IDs (comma-separated) or select from available bottle IDs in the system. System suggests bottle IDs from traceability records.',
            },
            {
              field: 'Shipping Notes',
              description: 'Special instructions or notes for shipping team',
              validation: 'Optional, free text',
            },
            {
              field: 'Status',
              description: 'Current status of the shipment. Only visible when editing.',
              validation: 'Only visible when editing',
              options: 'Draft, Planned, In Transit, Delivered, POD Received',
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
      </Card>

      {/* Status Workflow */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-500" />
          Shipping Status Workflow
        </Title>
        <Paragraph>
          Shipping schedules follow a specific status workflow. Understanding this workflow is crucial for tracking deliveries:
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Draft (Initial Status)</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Shipment is created but not yet planned. Can be edited or deleted.
                  </div>
                </div>
              ),
            },
            {
              color: 'cyan',
              children: (
                <div>
                  <Text strong>Planned</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Shipment is scheduled and ready for dispatch. Can be edited or dispatched. Cannot be deleted.
                  </div>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>In Transit (Critical Step)</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    <strong>When status changes to &quot;In Transit&quot;:</strong>
                    <ul className="list-disc ml-4 mt-1">
                      <li>Dispatched At timestamp is automatically set</li>
                      <li>Shipment is on the way to customer</li>
                      <li>Cannot be edited or deleted</li>
                    </ul>
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Delivered</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    <strong>When status changes to &quot;Delivered&quot;:</strong>
                    <ul className="list-disc ml-4 mt-1">
                      <li>Delivered At timestamp is automatically set</li>
                      <li>Shipment has reached the customer</li>
                      <li>Cannot be edited or deleted</li>
                    </ul>
                  </div>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>POD Received</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    Proof of Delivery (POD) document has been received from customer. Final status.
                  </div>
                </div>
              ),
            },
          ]}
        />

        <Alert
          message="Important: Auto-Timestamp Updates"
          description={
            <div>
              <p><strong>When you change status to &quot;In Transit&quot;:</strong></p>
              <ul className="list-disc ml-4 mt-2">
                <li>Dispatched At timestamp is automatically set to current date/time</li>
                <li>This happens automatically - you don&apos;t need to set it manually</li>
              </ul>
              <p className="mt-2"><strong>When you change status to &quot;Delivered&quot;:</strong></p>
              <ul className="list-disc ml-4 mt-2">
                <li>Delivered At timestamp is automatically set to current date/time</li>
                <li>This also happens automatically</li>
              </ul>
            </div>
          }
          type="warning"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Dispatch Now Feature */}
      <Card>
        <Title level={3}>
          <CarOutlined className="mr-2 text-orange-500" />
          Dispatch Now Feature
        </Title>
        <Paragraph>
          When creating a new shipping schedule, you have two options:
        </Paragraph>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircleOutlined className="text-blue-500" />
              <Text strong className="text-blue-600">Save Button</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Creates the shipping schedule with status &quot;Planned&quot;. You can dispatch it later by editing and changing status to &quot;In Transit&quot;.
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>Use when:</strong> You want to schedule a future dispatch
            </Text>
          </Card>

          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <CarOutlined className="text-green-500" />
              <Text strong className="text-blue-600">Dispatch Now Button</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Creates the shipping schedule with status &quot;In Transit&quot; and automatically sets the Dispatched At timestamp to current date/time.
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>Use when:</strong> You want to dispatch immediately
            </Text>
          </Card>
        </div>

        <Alert
          message="Quick Dispatch from Actions Menu"
          description="For shipments with status &quot;Planned&quot;, you can also use the &quot;Dispatch Now&quot; option in the Actions dropdown (three dots) to quickly change status to In Transit without opening the edit form."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* What Happens Next */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-500" />
          What Happens After Creating a Shipping Schedule?
        </Title>
        <Paragraph>
          {`Once you create a shipping schedule, here's what happens next:`}
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Shipping Schedule Created</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Shipment is saved with status "Planned" (or "In Transit" if you clicked "Dispatch Now").`}
                  </div>
                </div>
              ),
            },
            {
              color: 'cyan',
              children: (
                <div>
                  <Text strong>Shipment Prepared</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Logistics team prepares the shipment based on the schedule.`}
                  </div>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Shipment Dispatched</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    When status changes to &quot;In Transit&quot;, Dispatched At timestamp is automatically set. Shipment is on the way.
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Shipment Delivered</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    When status changes to &quot;Delivered&quot;, Delivered At timestamp is automatically set. Customer receives the shipment.
                  </div>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>POD Received</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`When POD (Proof of Delivery) is received from customer, status changes to "POD Received". Order fulfillment is complete.`}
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
          Shipping Schedule Table - Columns Explained
        </Title>
        <Paragraph>
          Each column in the Shipping Schedule table displays specific information. Here&apos;s what each column means:
        </Paragraph>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {[
            {
              column: 'Ship ID',
              description: 'Shipping Schedule ID (e.g., SHIP-1234567890). Auto-generated by the system.',
              format: 'SHIP-XXX format',
            },
            {
              column: 'Sales Order',
              description: 'Sales Order ID this shipment is based on (e.g., SO-001)',
              source: 'Linked to sales_orders table',
            },
            {
              column: 'Customer Order',
              description: 'Customer Order ID (e.g., CO-001). Shows &quot;-&quot; if not linked.',
              source: 'Linked to customer_orders table',
            },
            {
              column: 'Product Code',
              description: 'Product code being shipped. Shows &quot;-&quot; if not specified.',
            },
            {
              column: 'Vehicle',
              description: 'Vehicle number/registration (e.g., TN-01-AB-1234)',
            },
            {
              column: 'Driver',
              description: 'Name of the driver assigned to this shipment',
            },
            {
              column: 'Quantity',
              description: 'Number of units being shipped.',
              validation: 'Minimum 1, formatted with commas',
            },
            {
              column: 'Destination',
              description: 'Delivery address where shipment will be delivered.',
              format: 'Multi-line text, truncated with ellipsis if long',
            },
            {
              column: 'Dispatch Date',
              description: 'Date and time when shipment was/will be dispatched.',
              format: 'MMM DD, YYYY HH:mm, sortable',
            },
            {
              column: 'Expected Delivery',
              description: 'Expected delivery date and time. Shows &quot;-&quot; if not set.',
              format: 'MMM DD, YYYY HH:mm',
            },
            {
              column: 'Bottles Shipped',
              description: 'Bottle IDs being shipped (for traceability). Shows first 2 IDs, then &quot;+X more&quot; if more exist.',
              format: 'Comma-separated tags',
            },
            {
              column: 'Status',
              description: 'Current status of the shipment.',
              filterable: 'Yes, can filter by status',
              options: 'Draft, Planned, In Transit, Delivered, POD Received',
            },
            {
              column: 'Actions',
              description: 'View, Edit, Dispatch Now, Delete options.',
              restrictions: 'Edit/Delete disabled based on shipment status (e.g., cannot delete "In Transit" or "Delivered" shipments).',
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
              action: 'Create Shipping Schedule Button',
              location: 'Top right of page',
              description: 'Opens the Create Shipping Schedule form modal.',
              icon: 'Plus icon',
            },
            {
              action: 'View Details',
              location: 'Actions dropdown (three dots)',
              description: 'View complete shipment details (coming soon).',
              icon: 'Eye icon',
            },
            {
              action: 'Edit Shipment',
              location: 'Actions dropdown',
              description: 'Edit shipment details. Disabled if status is Delivered or In Transit.',
              restrictions: 'Cannot edit Delivered or In Transit shipments.',
            },
            {
              action: 'Dispatch Now',
              location: 'Actions dropdown (only for Planned status)',
              description: 'Quickly change status to In Transit and set Dispatched At timestamp. Only visible for shipments with status "Planned".',
              restrictions: 'Only available for shipments with status "Planned"',
            },
            {
              action: 'Delete Shipment',
              location: 'Actions dropdown',
              description: 'Permanently delete shipment. Disabled if status is not Draft or Planned.',
              restrictions: `Cannot delete shipments with status "In Transit", "Delivered", or "POD Received".`,
              warning: 'This action cannot be undone!',
            },
            {
              action: 'Table Sorting',
              location: 'Column headers',
              description: 'Click column headers to sort data. Arrows indicate sortable columns.',
              sortable: 'Dispatch Date',
            },
            {
              action: 'Status Filter',
              location: 'Status column header',
              description: 'Filter shipments by status using the filter icon.',
              options: 'Draft, Planned, In Transit, Delivered',
            },
            {
              action: 'Pagination',
              location: 'Bottom of table',
              description: 'Navigate through pages and change items displayed per page.',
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

      {/* Bottle Traceability */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-purple-500" />
          Bottle Traceability Feature
        </Title>
        <Paragraph>
          The Shipping Schedule supports bottle-level traceability, allowing you to track which specific bottles are being shipped.
        </Paragraph>

        <div className="my-4 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-3">
            <div>
              <Text strong>Bottle IDs Shipped Field</Text>
              <Text className="text-sm block ml-4 mt-1">
                This field allows you to enter or select bottle IDs that are being shipped in this shipment.
              </Text>
            </div>
            <div>
              <Text strong>How to Use:</Text>
              <ul className="list-disc ml-4 mt-1 text-sm">
                <li>Type bottle IDs separated by commas (e.g., BOT-20241108-001, BOT-20241108-002)</li>
                <li>Or select from available bottle IDs - system suggests bottle IDs from traceability records</li>
                <li>You can mix typing and selecting</li>
              </ul>
            </div>
            <div>
              <Text strong>Display in Table:</Text>
              <Text className="text-sm block ml-4 mt-1">
                The table shows first 2 bottle IDs as tags, then &quot;+X more&quot; if more bottle IDs exist.
              </Text>
            </div>
          </div>
        </div>

        <Alert
          message="Why Use Bottle Traceability?"
          description="Bottle traceability helps track individual bottles from production to delivery. This is useful for quality recalls, customer complaints, and compliance requirements."
          type="info"
          showIcon
          className="mt-4"
        />

        <div className="mt-4">
          <Button 
            type="link" 
            icon={<LinkOutlined />}
            onClick={() => router.push('/traceability')}
          >
            View Traceability Records
          </Button>
        </div>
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
              issue: 'Sales Order Dropdown is Empty',
              cause: 'No sales orders are completed or in_production.',
              solution: 'Go to Sales Orders page and ensure some sales orders are completed or in production. Only these statuses appear in the dropdown.',
              link: '/orders/sales-orders',
            },
            {
              issue: 'Cannot Edit Shipment',
              cause: 'Shipment status is "Delivered" or "In Transit".',
              solution: `Shipments with status "Delivered" or "In Transit" cannot be edited. Create a new shipping schedule if needed.`,
            },
            {
              issue: 'Cannot Delete Shipment',
              cause: 'Shipment status is not "Draft" or "Planned".',
              solution: `Only shipments with status "Draft" or "Planned" can be deleted. Shipments that are "In Transit", "Delivered", or "POD Received" cannot be deleted.`,
            },
            {
              issue: 'Bottle IDs Not Showing in Dropdown',
              cause: 'No bottle IDs exist in traceability records, or traceability is not enabled.',
              solution: 'Ensure bottle IDs are generated during production. Go to Traceability page to check if bottle IDs exist.',
              link: '/traceability',
            },
            {
              issue: 'Dispatch Date in Past',
              cause: 'You selected a past date/time for dispatch.',
              solution: 'While you can set past dates, it&apos;s recommended to use current or future dates for accurate tracking.',
            },
            {
              issue: 'Expected Delivery Before Dispatch',
              cause: 'Expected delivery date is set before dispatch date.',
              solution: 'Expected delivery date should be after dispatch date. Adjust the dates accordingly.',
            },
            {
              issue: 'Shipping ID Not Generated',
              cause: 'Database connection issue or tenant not selected.',
              solution: 'Ensure tenant is selected (for super admin) and database is connected. Check API logs.',
            },
            {
              issue: 'Dispatched At Not Set Automatically',
              cause: 'Status change might not have triggered the auto-timestamp update.',
              solution: 'Ensure you&apos;re changing status to "In Transit" through the edit form or "Dispatch Now" action. Refresh the page if needed.',
            },
            {
              issue: 'Delivered At Not Set Automatically',
              cause: 'Status change might not have triggered the auto-timestamp update.',
              solution: 'Ensure you&apos;re changing status to "Delivered" through the edit form. Refresh the page if needed.',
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
                    <strong>Possible Cause:</strong> {item.cause}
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
                            <LinkOutlined /> Go to {item.link.includes('sales-orders') ? 'Sales Orders' : 'Traceability'}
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
            'Always verify sales order is completed or in production before creating shipping schedule',
            'Set realistic expected delivery dates based on distance and transport mode',
            'Enter complete and accurate destination addresses',
            'Verify vehicle number and driver contact information before dispatch',
            'Use bottle traceability for high-value or regulated products',
            'Update status promptly when shipment is dispatched or delivered',
            'Use "Dispatch Now" for immediate dispatches to auto-set timestamps',
            'Add shipping notes for special handling requirements',
            'Monitor shipments regularly to ensure timely delivery',
            'Update to "POD Received" when proof of delivery is confirmed',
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
              <List.Item>Create Shipping Schedule</List.Item>
              <List.Item>Edit Shipment</List.Item>
              <List.Item>Dispatch Now</List.Item>
              <List.Item>Delete Shipment</List.Item>
            </List>
          </Card>
          <Card title="Status Workflow">
            <List>
              <List.Item>Draft → Planned</List.Item>
              <List.Item>Planned → In Transit</List.Item>
              <List.Item>In Transit → Delivered</List.Item>
              <List.Item>Delivered → POD Received</List.Item>
            </List>
          </Card>
          <Card title="Next Steps">
            <List>
              <List.Item>1. Create Shipping Schedule</List.Item>
              <List.Item>2. Prepare Shipment</List.Item>
              <List.Item>3. Dispatch (change to In Transit)</List.Item>
              <List.Item>4. Mark as Delivered</List.Item>
            </List>
          </Card>
        </div>
      </Card>
    </div>
  );
}

