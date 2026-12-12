'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  DashboardOutlined, InboxOutlined, ShoppingCartOutlined,
  ToolOutlined, LineChartOutlined, TrophyOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function DashboardTutorial() {
  const router = useRouter();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-blue-600" />
          <div>
            <Title level={2} className="!mb-0">Dashboard - User Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the ERP Dashboard</Text>
          </div>
        </div>
      </Card>

      {/* Dashboard Position in Workflow - PROMINENT */}
      <Card className="border-2 border-blue-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <DashboardOutlined className="mr-2 text-blue-500" />
            Dashboard: Your Command Center
          </Title>
          <Tag color="blue" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          The <strong>Dashboard</strong> is your central hub - it shows real-time data from <strong>all modules</strong> in one place. 
          It doesn't create data, but monitors everything happening across your manufacturing process.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-blue-400">
              <DashboardOutlined className="text-5xl text-blue-600 mb-2" />
              <div className="text-xl font-bold text-blue-600">Dashboard</div>
              <div className="text-sm text-gray-600 mt-2">Central Monitoring Hub</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer"
              onClick={() => router.push('/orders/customer-orders')}
            >
              <ShoppingCartOutlined className="text-2xl text-blue-500 mb-2" />
              <Text strong className="text-xs">Customer Orders</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer"
              onClick={() => router.push('/production/orders')}
            >
              <ToolOutlined className="text-2xl text-cyan-500 mb-2" />
              <Text strong className="text-xs">Production</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer"
              onClick={() => router.push('/inventory/management')}
            >
              <InboxOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs">Inventory</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer"
              onClick={() => router.push('/quality/oee')}
            >
              <CheckCircleOutlined className="text-2xl text-orange-500 mb-2" />
              <Text strong className="text-xs">OEE & Quality</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Dashboard Overview"
          description="The Dashboard monitors all modules simultaneously. Click on any KPI card or section to navigate to the detailed page for that module."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* What is Dashboard */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is the Dashboard?
        </Title>
        <Paragraph>
          The <strong>Dashboard</strong> is your command center - a real-time overview of your entire ERP system. 
          It shows key performance indicators (KPIs), production trends, alerts, and quick access to important information 
          all in one place.
        </Paragraph>
        <Alert
          message="Key Features"
          description="The Dashboard shows real-time data from your tenant's MS SQL Server 2022 database. Use the Refresh button to update the latest information. All numbers, charts, and alerts are calculated from your actual database - no dummy data!"
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          Where to Go From Dashboard?
        </Title>
        <Paragraph>
          The Dashboard shows you what needs attention. Click on any section to go to the detailed page:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/orders/customer-orders')}
          >
            <div className="flex items-center gap-3">
              <ShoppingCartOutlined className="text-2xl text-green-600" />
              <div>
                <Text strong>Customer Orders</Text>
                <br />
                <Text type="secondary" className="text-xs">Create new orders</Text>
              </div>
            </div>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/production/orders')}
          >
            <div className="flex items-center gap-3">
              <ToolOutlined className="text-2xl text-blue-600" />
              <div>
                <Text strong>Production Orders</Text>
                <br />
                <Text type="secondary" className="text-xs">Schedule production</Text>
              </div>
            </div>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-orange-300"
            onClick={() => router.push('/inventory/management')}
          >
            <div className="flex items-center gap-3">
              <InboxOutlined className="text-2xl text-orange-600" />
              <div>
                <Text strong>Inventory</Text>
                <br />
                <Text type="secondary" className="text-xs">Manage materials</Text>
              </div>
            </div>
          </Card>
        </div>
      </Card>

      {/* Manual Refresh */}
      <Card>
        <Title level={3}>
          <DashboardOutlined className="mr-2 text-green-500" />
          Manual Refresh Feature
        </Title>
        <Paragraph>
          The Dashboard shows data from your tenant's MS SQL Server 2022 database. Click the <strong>Refresh</strong> button (with reload icon) in the top-right corner 
          to fetch the latest information whenever you need it.
        </Paragraph>
        <List
          bordered
          dataSource={[
            {
              feature: 'Manual Refresh Button',
              description: 'Click the Refresh button to update all dashboard data',
              benefit: 'Get the latest information on-demand when you need it',
            },
            {
              feature: 'Last Updated Timestamp',
              description: 'Shows when data was last refreshed (top right of page)',
              benefit: `Know exactly when the data you're viewing was updated`,
            },
            {
              feature: 'Shift Status',
              description: 'Shows current shift status (active/inactive)',
              benefit: 'Quickly see if production is running',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong>{item.feature}</Text>
                <Text>{item.description}</Text>
                <Text type="secondary" className="text-xs">
                  <strong>Benefit:</strong> {item.benefit}
                </Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Alert Banners */}
      <Card className="bg-yellow-50 border-yellow-200">
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Alert Banners
        </Title>
        <Paragraph>
          Alert banners appear at the top of the Dashboard when action is needed. They are color-coded for urgency.
        </Paragraph>

        <Divider orientation="left">Inventory Alerts (Yellow Banner)</Divider>
        <Alert
          message="Inventory Below Reorder Level"
          description={
            <div>
              <p>This alert appears when one or more inventory items are below their reorder level.</p>
              <p className="mt-2"><strong>What to do:</strong> Click "View Details" to go to Inventory Management and reorder items.</p>
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/inventory/management')}
                className="mt-2"
              >
                Go to Inventory Management
              </Button>
            </div>
          }
          type="warning"
          showIcon
          className="mb-4"
        />

        <Divider orientation="left">Material Shortages (Red Banner)</Divider>
        <Alert
          message="Material Requisition Shortages"
          description={
            <div>
              <p>This alert appears when material requisitions have shortages - meaning required materials are not available.</p>
              <p className="mt-2"><strong>What to do:</strong> Click "View Details" to go to Material Requisition and resolve shortages.</p>
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/production/material-orders')}
                className="mt-2"
              >
                Go to Material Requisition
              </Button>
            </div>
          }
          type="error"
          showIcon
        />
      </Card>

      {/* KPI Cards - Row 1 */}
      <Card>
        <Title level={3}>
          <DashboardOutlined className="mr-2 text-cyan-500" />
          KPI Cards - Row 1 Explained
        </Title>
        <Paragraph>
          The first row of KPI cards shows four key metrics. Click on any card to navigate to the detailed page.
        </Paragraph>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <InboxOutlined className="text-green-500" />
              <Text strong className="text-blue-600">Inventory Items</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Shows the count of active inventory items (items with available quantity {'>'} 0).
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>Data Source:</strong> Counts items from Inventory Management
            </Text>
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                <strong>Trend:</strong> Shows percentage change from last week
              </Text>
            </div>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/inventory/management')}
              >
                View Inventory Management
              </Button>
            </div>
          </Card>

          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingCartOutlined className="text-blue-500" />
              <Text strong className="text-blue-600">Orders In Progress</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Shows the number of customer orders that are currently being processed (submitted, approved, or in production).
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>Includes:</strong> Orders with status: Submitted, Approved, In Production
            </Text>
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                <strong>Also Shows:</strong> Total orders and completed orders count
              </Text>
            </div>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/orders/customer-orders')}
              >
                View Customer Orders
              </Button>
            </div>
          </Card>

          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <ToolOutlined className="text-cyan-500" />
              <Text strong className="text-blue-600">Production Active</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Shows the number of production orders currently running (status: in_progress).
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>Also Shows:</strong> Production Target (planned) and Actual (completed) quantities
            </Text>
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                <strong>Target:</strong> Sum of planned quantities from active production orders
              </Text>
            </div>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/production/orders')}
              >
                View Production Orders
              </Button>
            </div>
          </Card>

          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircleOutlined className="text-green-500" />
              <Text strong className="text-blue-600">OEE (Live)</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              <strong>OEE</strong> = Overall Equipment Effectiveness. Shows real-time production efficiency percentage.
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>Calculation:</strong> Availability × Performance × Quality
            </Text>
            <div className="mt-2 space-y-1">
              <Tag color="green">World Class (≥85%)</Tag>
              <Tag color="lime">Good (70-84%)</Tag>
              <Tag color="orange">Fair (60-69%)</Tag>
              <Tag color="red">Poor ({'<'}60%)</Tag>
            </div>
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                <strong>Color Coding:</strong> Green (≥85%), Yellow (70-84%), Orange (60-69%), Red ({'<'}60%)
              </Text>
            </div>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/quality/oee')}
              >
                View OEE Dashboard
              </Button>
            </div>
          </Card>
        </div>
      </Card>

      {/* KPI Cards - Row 2 */}
      <Card>
        <Title level={3}>
          <DashboardOutlined className="mr-2 text-purple-500" />
          KPI Cards - Row 2 Explained
        </Title>
        <Paragraph>
          The second row shows additional production and quality metrics.
        </Paragraph>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <ToolOutlined className="text-cyan-500" />
              <Text strong className="text-blue-600">Production Target</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Total planned production quantity from all active production orders (draft or in_progress status).
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>What it means:</strong> How much you planned to produce
            </Text>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/production/orders')}
              >
                View Production Orders
              </Button>
            </div>
          </Card>

          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircleOutlined className="text-green-500" />
              <Text strong className="text-blue-600">Production Actual</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Total quantity actually produced from all completed production orders.
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>What it means:</strong> How much you actually produced
            </Text>
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                <strong>Compare with Target:</strong> See if you're meeting production goals
              </Text>
            </div>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/production/orders')}
              >
                View Production Orders
              </Button>
            </div>
          </Card>

          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <WarningOutlined className="text-orange-500" />
              <Text strong className="text-blue-600">Rejection Rate</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Percentage of produced items that were rejected during quality inspection.
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>Calculation:</strong> (Rejected Count / Produced Quantity) × 100
            </Text>
            <div className="mt-2 space-y-1">
              <Tag color="green">Good ({'<'}2%)</Tag>
              <Tag color="orange">Moderate (2-5%)</Tag>
              <Tag color="red">High ({'>'}5%)</Tag>
            </div>
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                <strong>Color Coding:</strong> Green ({'<'}2%), Orange (2-5%), Red ({'>'}5%)
              </Text>
            </div>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/quality/inspection')}
              >
                View Quality Inspections
              </Button>
            </div>
          </Card>

          <Card size="small" className="hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <WarningOutlined className="text-red-500" />
              <Text strong className="text-blue-600">Inventory Alerts</Text>
            </div>
            <Paragraph className="!mb-2 text-sm">
              Number of inventory items that are below their reorder level (low stock).
            </Paragraph>
            <Text type="secondary" className="text-xs">
              <strong>What triggers it:</strong> When available quantity {'<'} reorder level
            </Text>
            <div className="mt-2">
              <Text type="secondary" className="text-xs">
                <strong>Action needed:</strong> Reorder these items to avoid stockouts
              </Text>
            </div>
            <div className="mt-2">
              <Button 
                type="link" 
                size="small" 
                icon={<LinkOutlined />}
                onClick={() => router.push('/inventory/management')}
              >
                View Inventory Management
              </Button>
            </div>
          </Card>
        </div>
      </Card>

      {/* Production Trend Chart */}
      <Card>
        <Title level={3}>
          <LineChartOutlined className="mr-2 text-blue-500" />
          Production Trend Chart (Last 7 Days)
        </Title>
        <Paragraph>
          This chart shows production performance over the last 7 days. It helps you visualize trends and identify patterns.
        </Paragraph>

        <div className="my-6 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-400 border border-dashed"></div>
              <Text strong>Planned (Gray Dashed Line)</Text>
            </div>
            <Text className="text-sm ml-6">
              Shows how much production was planned for each day. This is the target quantity.
            </Text>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500"></div>
              <Text strong>Produced (Blue Line)</Text>
            </div>
            <Text className="text-sm ml-6">
              Shows how much was actually produced each day. Compare with Planned to see if targets are met.
            </Text>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500"></div>
              <Text strong>Good (Green Line)</Text>
            </div>
            <Text className="text-sm ml-6">
              Shows how many items passed quality inspection. This is the usable production.
            </Text>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500"></div>
              <Text strong>Rejected (Red Line)</Text>
            </div>
            <Text className="text-sm ml-6">
              Shows how many items were rejected during quality inspection. Lower is better.
            </Text>
          </div>
        </div>

        <Alert
          message="How to Read the Chart"
          description={
            <div>
              <p><strong>X-Axis (Bottom):</strong> Dates for the last 7 days</p>
              <p><strong>Y-Axis (Left):</strong> Quantity in units</p>
              <p><strong>Hover over points:</strong> See exact values for each day</p>
              <p className="mt-2"><strong>Ideal scenario:</strong> Produced line matches Planned line, Good line is close to Produced, Rejected line is low</p>
            </div>
          }
          type="info"
          showIcon
          className="mt-4"
        />

        <div className="mt-4">
          <Button 
            type="primary" 
            icon={<LinkOutlined />}
            onClick={() => router.push('/reports/production')}
          >
            View Detailed Production Report
          </Button>
        </div>
      </Card>

      {/* Top Products */}
      <Card>
        <Title level={3}>
          <TrophyOutlined className="mr-2 text-yellow-500" />
          Top Products Section
        </Title>
        <Paragraph>
          Shows the top 3 products by total production quantity. Helps you identify your best-selling or most-produced items.
        </Paragraph>

        <List
          bordered
          dataSource={[
            {
              feature: 'Ranking',
              description: 'Products are ranked 1st, 2nd, 3rd by total produced quantity',
              icon: '🥇 🥈 🥉',
            },
            {
              feature: 'Product Name',
              description: 'Shows the product name (from Product Master)',
            },
            {
              feature: 'Quantity & Percentage',
              description: 'Shows total units produced and percentage of total production',
            },
            {
              feature: 'Visual Progress Bar',
              description: 'Bar length represents the percentage - longer bar = higher production',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong>{item.feature}</Text>
                  {item.icon && <span>{item.icon}</span>}
                </div>
                <Text>{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Alert
          message="No Data?"
          description={`If you see "No production data yet", it means no production orders have been completed. Start creating and completing production orders to see top products.`}
          type="info"
          showIcon
          className="mt-4"
        />

        <div className="mt-4">
          <Button 
            type="link" 
            icon={<LinkOutlined />}
            onClick={() => router.push('/inventory/products')}
          >
            View All Products
          </Button>
        </div>
      </Card>

      {/* Low Stock Alerts */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-red-500" />
          Low Stock Alerts Section
        </Title>
        <Paragraph>
          Lists inventory items that are below their reorder level. These need immediate attention to avoid stockouts.
        </Paragraph>

        <div className="my-4 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-3">
            <div>
              <Text strong>🔴 Red Icon = CRITICAL</Text>
              <Text className="text-sm block ml-6">Stock is below 50% of reorder level. Urgent action needed!</Text>
            </div>
            <div>
              <Text strong>🟡 Yellow Icon = LOW</Text>
              <Text className="text-sm block ml-6">Stock is between 50-100% of reorder level. Action needed soon.</Text>
            </div>
            <div>
              <Text strong>🟢 Green Icon = ADEQUATE</Text>
              <Text className="text-sm block ml-6">Stock is above reorder level. No action needed.</Text>
            </div>
          </div>
        </div>

        <List
          bordered
          dataSource={[
            {
              field: 'Material Description',
              description: 'Name of the inventory item',
            },
            {
              field: 'Available / Reorder Level',
              description: 'Shows current stock vs. reorder level (e.g., 50/100 kg means 50 kg available, reorder at 100 kg)',
            },
            {
              field: 'Percentage',
              description: 'How much stock remains as percentage of reorder level',
            },
            {
              field: 'Status Tag',
              description: 'CRITICAL (red) or LOW (orange) tag based on stock level',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong>{item.field}</Text>
                <Text>{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Alert
          message="All Stock Adequate"
          description={`If you see a green checkmark with "All stock levels adequate", congratulations! All inventory items are above their reorder levels.`}
          type="success"
          showIcon
          className="mt-4"
        />

        <div className="mt-4">
          <Button 
            type="primary" 
            icon={<LinkOutlined />}
            onClick={() => router.push('/inventory/reorder')}
          >
            Go to Reorder Module
          </Button>
        </div>
      </Card>

      {/* Recent Orders */}
      <Card>
        <Title level={3}>
          <ShoppingCartOutlined className="mr-2 text-blue-500" />
          Recent Orders Section
        </Title>
        <Paragraph>
          Shows the 5 most recent customer orders, sorted by order date (newest first).
        </Paragraph>

        <List
          bordered
          dataSource={[
            {
              field: 'Order ID',
              description: 'Unique identifier for the order (e.g., CO-001)',
            },
            {
              field: 'Customer Name',
              description: 'Name of the customer who placed the order',
            },
            {
              field: 'Total Amount',
              description: 'Total order value in Rupees (₹)',
            },
            {
              field: 'Status Badge',
              description: 'Current order status: Approved (green), In Production (blue), Pending (orange)',
            },
            {
              field: 'Time Ago',
              description: `Relative time when order was placed (e.g., "2 hours ago", "3 days ago")`,
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong>{item.field}</Text>
                <Text>{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />

        <div className="mt-4">
          <Button 
            type="link" 
            icon={<LinkOutlined />}
            onClick={() => router.push('/orders/customer-orders')}
          >
            View All Customer Orders
          </Button>
        </div>
      </Card>

      {/* Active Production Orders */}
      <Card>
        <Title level={3}>
          <ToolOutlined className="mr-2 text-cyan-500" />
          Active Production Orders Table
        </Title>
        <Paragraph>
          Shows all production orders that are currently running (status: in_progress). This gives you real-time visibility 
          into what's being produced right now.
        </Paragraph>

        <div className="my-4 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-3">
            <div>
              <Text strong>PO-ID Column</Text>
              <Text className="text-sm block ml-4">Production Order ID (e.g., PO-001)</Text>
            </div>
            <div>
              <Text strong>Product Column</Text>
              <Text className="text-sm block ml-4">Product name being produced</Text>
            </div>
            <div>
              <Text strong>Progress Column</Text>
              <Text className="text-sm block ml-4">
                Shows "Produced / Planned" (e.g., 450/1000) and a visual progress bar
              </Text>
              <Text className="text-xs text-gray-500 block ml-4 mt-1">
                Progress bar fills from left to right as production completes
              </Text>
            </div>
            <div>
              <Text strong>Status Column</Text>
              <Text className="text-sm block ml-4">Always shows "ACTIVE" tag (blue) for running orders</Text>
            </div>
          </div>
        </div>

        <Alert
          message="Empty Table?"
          description={`If the table is empty, it means no production orders are currently running. Start a production order and change its status to "in_progress" to see it here.`}
          type="info"
          showIcon
          className="mt-4"
        />

        <div className="mt-4">
          <Button 
            type="link" 
            icon={<LinkOutlined />}
            onClick={() => router.push('/production/orders')}
          >
            View All Production Orders
          </Button>
        </div>
      </Card>

      {/* Clickable Actions */}
      <Card>
        <Title level={3}>
          <LinkOutlined className="mr-2 text-indigo-500" />
          Clickable Actions & Navigation
        </Title>
        <Paragraph>
          Most elements on the Dashboard are clickable and will take you to detailed pages for more information.
        </Paragraph>

        <List
          bordered
          dataSource={[
            {
              element: 'KPI Cards',
              action: 'Click any KPI card to navigate to the related page',
              examples: [
                'Inventory Items → Inventory Management',
                'Orders In Progress → Customer Orders',
                'Production Active → Production Orders',
                'OEE → OEE Dashboard',
              ],
            },
            {
              element: 'Alert Banners',
              action: `Click "View Details" button to go to the page where you can resolve the issue`,
            },
            {
              element: 'Production Trend Chart',
              action: `Click "View Details →" to see detailed production reports`,
              destination: '/reports/production',
            },
            {
              element: 'Top Products',
              action: `Click "View All →" to see all products in Product Master`,
              destination: '/inventory/products',
            },
            {
              element: 'Low Stock Alerts',
              action: `Click "View Reorder Module →" to manage reorders`,
              destination: '/inventory/reorder',
            },
            {
              element: 'Recent Orders',
              action: `Click "View All Orders →" to see all customer orders`,
              destination: '/orders/customer-orders',
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Text strong>{item.element}</Text>
                  {item.destination && (
                    <Button 
                      type="link" 
                      size="small" 
                      icon={<LinkOutlined />}
                      onClick={() => router.push(item.destination)}
                    >
                      Go to Page
                    </Button>
                  )}
                </div>
                <Text>{item.action}</Text>
                {item.examples && (
                  <div className="ml-4">
                    {item.examples.map((ex: string, idx: number) => (
                      <Text key={idx} className="text-xs text-gray-600 block">• {ex}</Text>
                    ))}
                  </div>
                )}
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Data Flow */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-purple-500" />
          Where Does Dashboard Data Come From?
        </Title>
        <Paragraph>
          All Dashboard data is calculated from your actual database. Here's where each metric comes from:
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Customer Orders Data</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Orders In Progress, Total Orders, Completed Orders - from Customer Orders table`}
                  </div>
                </div>
              ),
            },
            {
              color: 'cyan',
              children: (
                <div>
                  <Text strong>Production Orders Data</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Production Active, Production Target, Production Actual, Production Trend Chart - from Production Orders table`}
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Inventory Data</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Inventory Items, Inventory Alerts, Low Stock Alerts - from Inventory table`}
                  </div>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Quality Data</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`OEE (Live), Rejection Rate - from OEE and Quality Inspections tables`}
                  </div>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>Material Requisition Data</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Material Shortage Alerts - from material requisition records`}
                  </div>
                </div>
              ),
            },
            {
              color: 'gray',
              children: (
                <div>
                  <Text strong>Products Data</Text>
                  <div className="text-sm text-gray-600 mt-1">
                    {`Top Products - calculated from Production Orders and Products tables`}
                  </div>
                </div>
              ),
            },
          ]}
        />

        <Alert
          message="Real-Time Data"
          description="All calculations happen in real-time when you load the Dashboard. The system queries your tenant's MS SQL Server 2022 database and calculates KPIs on-the-fly. No cached or stale data!"
          type="success"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Troubleshooting */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-red-500" />
          Common Issues & Troubleshooting
        </Title>

        <List
          bordered
          dataSource={[
            {
              issue: 'All KPIs Show Zero',
              cause: 'No data in the database yet, or tenant not selected (for super_admin)',
              solution: 'Ensure tenant is selected (super_admin) or create some data (orders, inventory, production orders)',
            },
            {
              issue: 'Dashboard Not Showing Latest Data',
              cause: 'Data might be stale, or refresh button was not clicked',
              solution: 'Click the Refresh button in the top-right corner to fetch the latest data from the database.',
            },
            {
              issue: 'Production Trend Chart Shows All Zeros',
              cause: 'No production orders created in the last 7 days',
              solution: 'Create production orders and set dates within the last 7 days. Complete some orders to see data.',
            },
            {
              issue: `Top Products Shows "No production data yet"`,
              cause: 'No production orders have been completed',
              solution: `Complete some production orders (change status to "completed") to see top products`,
            },
            {
              issue: 'OEE Shows 0%',
              cause: 'No OEE data recorded yet, or no production orders completed',
              solution: 'Complete production orders and ensure OEE data is being recorded (from SCADA system or manual entry)',
            },
            {
              issue: 'Inventory Alerts Not Showing',
              cause: 'All inventory items are above reorder level, or no inventory items exist',
              solution: 'Check Inventory Management. Alerts only show when items are below reorder level.',
            },
            {
              issue: 'Recent Orders Empty',
              cause: 'No customer orders have been created',
              solution: 'Create customer orders in Customer Orders page to see them here',
            },
            {
              issue: 'Active Production Orders Table Empty',
              cause: `No production orders are currently in "in_progress" status`,
              solution: `Start a production order by changing its status to "in_progress" in Production Orders page`,
            },
          ]}
          renderItem={(item: any) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-red-600">{item.issue}</Text>
                <div>
                  <Text type="secondary" className="text-xs">
                    <strong>Possible Cause:</strong> {item.cause}
                  </Text>
                </div>
                <Alert
                  message="Solution"
                  description={item.solution}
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
          Best Practices for Using Dashboard
        </Title>
        <List
          bordered
          dataSource={[
            'Check Dashboard first thing in the morning to see overnight production status',
            'Monitor OEE regularly - aim for ≥85% (World Class)',
            'Keep rejection rate below 2% for good quality performance',
            'Respond to inventory alerts immediately to avoid stockouts',
            'Review Production Trend Chart weekly to identify patterns',
            'Click on KPI cards to drill down into details when needed',
            'Use Top Products to identify your best-performing products',
            `Check Active Production Orders to see what's running right now`,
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
          <Card size="small" title="KPI Cards">
            <List size="small">
              <List.Item>8 total KPI cards</List.Item>
              <List.Item>All cards are clickable</List.Item>
              <List.Item>Manual refresh button available</List.Item>
            </List>
          </Card>
          <Card size="small" title="Charts & Sections">
            <List size="small">
              <List.Item>Production Trend (7 days)</List.Item>
              <List.Item>Top 3 Products</List.Item>
              <List.Item>Low Stock Alerts</List.Item>
              <List.Item>Recent Orders (5)</List.Item>
            </List>
          </Card>
          <Card size="small" title="Actions">
            <List size="small">
              <List.Item>Click cards → Detail pages</List.Item>
              <List.Item>Click alerts → Resolve issues</List.Item>
              <List.Item>View Details → Reports</List.Item>
            </List>
          </Card>
        </div>
      </Card>
    </div>
  );
}

