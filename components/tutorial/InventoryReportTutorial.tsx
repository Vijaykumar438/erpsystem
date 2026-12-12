'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, BarChartOutlined, PieChartOutlined,
  LoginOutlined, DownloadOutlined, InboxOutlined,
  AlertOutlined, DatabaseOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function InventoryReportTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-green-600" />
          <div>
            <Title level={2} className="!mb-0">Inventory Report - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to analyzing inventory performance and generating inventory reports</Text>
          </div>
        </div>
      </Card>

      {/* Inventory Report: Analytics & Reporting - PROMINENT */}
      <Card className="border-2 border-green-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-green-500" />
            Inventory Report: Analytics & Insights
          </Title>
          <Tag color="green" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Inventory Report is an <strong>analytics and reporting module</strong> - it analyzes inventory data to show 
          total inventory value, stock levels by category, low stock alerts, and inventory trends. Use this to understand 
          inventory status, identify materials needing attention, and plan inventory management.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-green-400">
              <BarChartOutlined className="text-5xl text-green-600 mb-2" />
              <div className="text-xl font-bold text-green-600">Inventory Report</div>
              <div className="text-sm text-gray-600 mt-2">Analytics & Reporting Module</div>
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
              <Text type="secondary" className="text-xs">Report analyzes inventory data</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300 bg-green-50"
            >
              <BarChartOutlined className="text-2xl text-green-600 mb-2" />
              <Text strong className="text-xs block">Inventory Report</Text>
              <Text type="secondary" className="text-xs">Analyze inventory status</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-orange-300"
              onClick={() => router.push('/inventory/reorder')}
            >
              <InboxOutlined className="text-2xl text-orange-500 mb-2" />
              <Text strong className="text-xs block">Reorder Module</Text>
              <Text type="secondary" className="text-xs">Low stock items need reordering</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Analytics & Reporting Module"
          description="Inventory Report analyzes inventory data to show: total inventory value, stock levels by category, low stock and critical items, and inventory distribution. Use this to understand inventory status, identify materials needing immediate attention, and plan inventory management strategies."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Reviewing Inventory Report?
        </Title>
        <Paragraph>
          After analyzing inventory status, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/inventory/reorder')}
          >
            <div className="flex items-center gap-3">
              <InboxOutlined className="text-3xl text-green-600" />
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

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/inventory/management')}
          >
            <div className="flex items-center gap-3">
              <DatabaseOutlined className="text-3xl text-blue-600" />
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
        </div>
      </Card>

      {/* Prerequisites */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Prerequisites
        </Title>
        <Alert
          message="Before using Inventory Report, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Inventory items created and managed',
            'Stock levels recorded (available quantities, reorder levels)',
            'Material costs recorded (cost per unit)',
            'Access to inventory data',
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
          What is Inventory Report?
        </Title>
        <Paragraph>
          The Inventory Report provides comprehensive analytics and insights into inventory performance. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'View inventory metrics and KPIs (Total Items, Low Stock Items, Critical Items, Total Inventory Value)',
            'Analyze inventory distribution by category',
            'View inventory value by category',
            'Identify low stock items that need reordering',
            'Monitor critical items that are below 50% of reorder level',
            'Track total inventory value',
            'Export reports for external use',
            'Support inventory planning and decision-making',
            'Generate compliance and management reports',
            'Track inventory performance over time',
            'Identify inventory optimization opportunities',
            'Monitor stock levels and reorder needs',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Summary Metrics */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Summary Metrics
        </Title>
        
        <List
          dataSource={[
            {
              metric: 'Total Items',
              description: 'Total number of inventory items in the system. Represents all materials, components, and products tracked in inventory.',
              color: 'blue',
            },
            {
              metric: 'Low Stock Items',
              description: 'Number of inventory items where available quantity is below the reorder level. These items need to be reordered soon.',
              color: 'orange',
            },
            {
              metric: 'Critical Items',
              description: 'Number of inventory items where available quantity is below 50% of reorder level. These items are critically low and need immediate attention.',
              color: 'red',
            },
            {
              metric: 'Total Inventory Value',
              description: (
                <div>
                  <Text>Total monetary value of all inventory, calculated as sum of (Cost Per Unit × Available Quantity) for all items.</Text>
                  <br />
                  <Text type="secondary">Displayed in Rupees (₹). Helps understand the financial value of inventory holdings.</Text>
                </div>
              ),
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color || 'green'}>
                    <Text strong>{item.metric}</Text>
                  </Tag>
                </Space>
                {typeof item.description === 'string' ? (
                  <Text type="secondary">{item.description}</Text>
                ) : (
                  item.description
                )}
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Charts */}
      <Card>
        <Title level={3}>
          <BarChartOutlined className="mr-2 text-green-500" />
          Understanding the Charts
        </Title>
        
        <Divider orientation="left">Stock by Category (Bar Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Bar chart showing number of items by category.',
            },
            {
              element: 'X-Axis (Category)',
              description: 'Shows inventory categories (e.g., Raw Material, Packaging, Components, etc.). Categories are dynamically extracted from actual inventory data.',
            },
            {
              element: 'Y-Axis (Number of Items)',
              description: 'Shows the count of items in each category.',
            },
            {
              element: 'Blue Bars',
              description: 'Each bar represents the number of items in that category. Height indicates item count.',
            },
            {
              element: 'Dynamic Categories',
              description: 'Categories are automatically extracted from inventory data. All categories present in inventory are shown.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Inventory Value by Category (Pie Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Pie chart showing inventory value distribution by category.',
            },
            {
              element: 'Category Segments',
              description: 'Each segment represents a category, with size proportional to inventory value.',
            },
            {
              element: 'Color Coding',
              description: 'Different colors for each category segment (blue, green, orange, red).',
            },
            {
              element: 'Labels',
              description: 'Each segment shows category name and inventory value in Rupees (₹).',
            },
            {
              element: 'Value Calculation',
              description: 'Value for each category = Sum of (Cost Per Unit × Available Quantity) for all items in that category.',
            },
            {
              element: 'Tooltip',
              description: 'Hover over segments to see exact values and percentages.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Low Stock Items Table */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Understanding Low Stock Items Table
        </Title>
        
        <Alert
          message="Low Stock Alert"
          description="The Low Stock Items table shows all inventory items that are below their reorder level and need attention."
          type="warning"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              column: 'Material Code',
              description: 'Unique identifier for the inventory item/material.',
            },
            {
              column: 'Description',
              description: 'Description or name of the inventory item.',
            },
            {
              column: 'Current Stock',
              description: (
                <div>
                  <Text>Current available quantity of the item.</Text>
                  <br />
                  <Text type="secondary">Color-coded:</Text>
                  <br />
                  <Tag color="red">Red & Bold</Tag> if below 50% of reorder level (Critical)
                  <br />
                  <Tag color="orange">Orange</Tag> if below reorder level but above 50% (Low)
                </div>
              ),
            },
            {
              column: 'Reorder Level',
              description: 'The minimum stock level at which the item should be reordered. When current stock falls below this level, reorder is needed.',
            },
            {
              column: 'Status',
              description: (
                <div>
                  <Text>Status tag indicating stock severity:</Text>
                  <br />
                  <Tag color="red" icon={<AlertOutlined />}>CRITICAL</Tag> - Below 50% of reorder level (immediate action needed)
                  <br />
                  <Tag color="orange" icon={<WarningOutlined />}>LOW</Tag> - Below reorder level (reorder soon)
                </div>
              ),
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Stock Status Levels */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Stock Status Levels
        </Title>
        
        <Alert
          message="Stock Status Classification"
          description="Inventory items are classified into different status levels based on their current stock relative to reorder level."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              status: 'Normal Stock',
              condition: 'Available Quantity ≥ Reorder Level',
              description: 'Stock is at or above reorder level. No immediate action needed.',
              action: 'Continue monitoring. Reorder when stock approaches reorder level.',
            },
            {
              status: 'Low Stock',
              condition: 'Available Quantity < Reorder Level AND ≥ 50% of Reorder Level',
              description: 'Stock is below reorder level but not critically low. Reorder should be planned soon.',
              action: 'Plan reorder. Check lead time and place order before stock becomes critical.',
            },
            {
              status: 'Critical Stock',
              condition: 'Available Quantity < 50% of Reorder Level',
              description: 'Stock is critically low. Immediate reorder is required to avoid stockout.',
              action: 'Urgent reorder required. Expedite order if possible. Monitor closely.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-green-600">{item.status}:</Text>
                <Text type="secondary">Condition: {item.condition}</Text>
                <Text type="secondary">Description: {item.description}</Text>
                <Text type="secondary" className="font-semibold">Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Data Calculations */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Understanding Data Calculations
        </Title>
        
        <Alert
          message="Real-Time Calculations"
          description="All metrics and charts are calculated dynamically from actual inventory data."
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              calculation: 'Total Items',
              formula: 'Count of all inventory records',
              description: 'Simply counts the number of inventory item records in the database.',
            },
            {
              calculation: 'Low Stock Items',
              formula: 'Count of items where availableQty < reorderLevel',
              description: 'Filters inventory items and counts those below reorder level.',
            },
            {
              calculation: 'Critical Items',
              formula: 'Count of items where availableQty < (reorderLevel × 0.5)',
              description: 'Filters inventory items and counts those below 50% of reorder level.',
            },
            {
              calculation: 'Total Inventory Value',
              formula: 'Sum of (costPerUnit × availableQty) for all items',
              description: 'Calculates total monetary value by multiplying cost per unit with available quantity for each item and summing.',
            },
            {
              calculation: 'Category Item Count',
              formula: 'Count of items grouped by category',
              description: 'Groups inventory items by category and counts items in each category.',
            },
            {
              calculation: 'Category Value',
              formula: 'Sum of (costPerUnit × availableQty) for items in each category',
              description: 'Calculates total value for each category by summing item values within that category.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.calculation}:</Text>
                <br />
                <Text type="secondary">Formula: {item.formula}</Text>
                <br />
                <Text type="secondary">Description: {item.description}</Text>
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* How to Use */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-green-500" />
          How to Use Inventory Report
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Review Summary Metrics',
              description: 'Check the summary cards to get an overview of inventory status: total items, low stock items, critical items, and total inventory value.',
            },
            {
              title: 'Analyze Stock by Category',
              description: 'Review the bar chart to see how many items are in each category. Helps understand inventory distribution.',
            },
            {
              title: 'Review Inventory Value by Category',
              description: 'Check the pie chart to see inventory value distribution by category. Helps identify high-value categories.',
            },
            {
              title: 'Review Low Stock Items',
              description: 'Check the Low Stock Items table to see items that need reordering. Pay special attention to Critical items.',
            },
            {
              title: 'Take Action',
              description: 'For low stock and critical items, plan reorders. Check lead times and place orders before stockouts occur.',
            },
            {
              title: 'Export Report (Optional)',
              description: 'Click the Export Excel button to download the inventory report for external use or documentation.',
            },
          ]}
        />
      </Card>

      {/* Interpreting the Data */}
      <Card>
        <Title level={3}>
          <BarChartOutlined className="mr-2 text-green-500" />
          Interpreting the Data
        </Title>
        
        <Alert
          message="Key Insights"
          description="Inventory Report data provides valuable insights into inventory status and helps identify areas for improvement."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'High Number of Low Stock Items',
              indicators: 'Low Stock Items count is high relative to Total Items',
              interpretation: 'Many items are below reorder level, indicating potential inventory management issues or high consumption.',
              action: 'Review reorder levels - they may be set too high. Check consumption rates. Plan bulk reorders.',
            },
            {
              scenario: 'Critical Items Present',
              indicators: 'Critical Items count > 0',
              interpretation: 'Some items are critically low and at risk of stockout. Immediate action is required.',
              action: 'Urgently reorder critical items. Expedite orders if possible. Review why stock became critical.',
            },
            {
              scenario: 'High Inventory Value',
              indicators: 'Total Inventory Value is very high',
              interpretation: 'Large amount of capital is tied up in inventory, which may impact cash flow.',
              action: 'Review inventory levels. Consider reducing stock levels for slow-moving items. Optimize reorder quantities.',
            },
            {
              scenario: 'Category Concentration',
              indicators: 'One category dominates in value or items',
              interpretation: 'Inventory is concentrated in one category, which may indicate supply chain risk.',
              action: 'Diversify inventory if possible. Review category balance. Ensure critical categories are well-stocked.',
            },
            {
              scenario: 'No Low Stock Items',
              indicators: 'Low Stock Items = 0',
              interpretation: 'All items are above reorder level, indicating good inventory management.',
              action: 'Maintain current practices. Continue monitoring. Review if reorder levels are optimal.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-green-600">{item.scenario}:</Text>
                <Text type="secondary">Indicators: {item.indicators}</Text>
                <Text type="secondary">Interpretation: {item.interpretation}</Text>
                <Text type="secondary" className="font-semibold">Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Export Functionality */}
      <Card>
        <Title level={3}>
          <DownloadOutlined className="mr-2 text-green-500" />
          Exporting Reports
        </Title>
        
        <Alert
          message="Report Export"
          description="Export functionality allows you to download inventory reports for external use, documentation, or sharing with stakeholders."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              step: 'Click Export Excel Button',
              description: 'Click the blue "Export Excel" button in the top-right corner of the page.',
            },
            {
              step: 'Download Report',
              description: 'The inventory report Excel file will be downloaded to your device. It includes all metrics, charts, and data visible on the page.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-green-600">{item.step}:</Text>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After reviewing Inventory Report data, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Data Analysis</Text>
                  <br />
                  <Text type="secondary">Review metrics and charts to understand inventory status, identify low stock items, and assess inventory value.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Reorder Planning</Text>
                  <br />
                  <Text type="secondary">For low stock and critical items, plan reorders. Check lead times, supplier availability, and order quantities.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Urgent Actions</Text>
                  <br />
                  <Text type="secondary">For critical items, place urgent reorders. Expedite orders if possible. Monitor stock levels closely.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Inventory Optimization</Text>
                  <br />
                  <Text type="secondary">Review reorder levels, optimize stock levels, and improve inventory management practices based on report insights.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Report Sharing</Text>
                  <br />
                  <Text type="secondary">Export and share reports with management, procurement teams, or use for compliance and documentation.</Text>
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
              issue: 'No data in charts',
              solution: 'Ensure inventory items exist in the system. Check that inventory items have been created and have category assigned. Verify data is properly loaded.',
            },
            {
              issue: 'Charts showing zero values',
              solution: 'Check that inventory items have costPerUnit and availableQty values. Ensure categories are properly assigned. Verify data is correctly recorded.',
            },
            {
              issue: 'Total Inventory Value showing zero',
              solution: 'Check that inventory items have costPerUnit values. If cost per unit is not set, value cannot be calculated. Ensure cost data is recorded.',
            },
            {
              issue: 'Low Stock Items table is empty',
              solution: 'This is good! It means all items are above reorder level. If you expect low stock items, check that reorderLevel values are set correctly.',
            },
            {
              issue: 'Categories not showing',
              solution: 'Ensure inventory items have category field populated. Categories are dynamically extracted from inventory data. If no categories exist, chart will be empty.',
            },
            {
              issue: 'Export button not working',
              solution: 'Check browser settings for file downloads. Ensure pop-up blockers are disabled. Try a different browser if issue persists.',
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
            'Review inventory reports regularly (daily, weekly, monthly)',
            'Monitor low stock and critical items closely',
            'Set appropriate reorder levels based on consumption rates and lead times',
            'Plan reorders before items become critical',
            'Review inventory value to optimize capital allocation',
            'Export reports for management review and documentation',
            'Correlate inventory data with production and material requisition reports',
            'Use category analysis to understand inventory distribution',
            'Monitor trends in low stock items over time',
            'Review and adjust reorder levels based on actual consumption',
            'Share reports with procurement teams for planning',
            'Use reports to support inventory optimization decisions',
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

