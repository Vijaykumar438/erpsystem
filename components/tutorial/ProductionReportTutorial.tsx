'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, BarChartOutlined, PieChartOutlined,
  LoginOutlined, DownloadOutlined, LineChartOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

export default function ProductionReportTutorial() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-teal-600" />
          <div>
            <Title level={2} className="!mb-0">Production Report - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to analyzing production performance and generating reports</Text>
          </div>
        </div>
      </Card>

      {/* ERP User Journey Flowchart */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-teal-500" />
          Your ERP Journey: Where Production Report Fits
        </Title>
        <Paragraph>
          This flowchart illustrates the typical user journey through the ERP system, highlighting the role of Production Report.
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
                title: 'Production Execution',
                description: 'Create and execute production orders',
                icon: <ToolOutlined />,
                status: 'finish',
              },
              {
                title: 'Data Collection',
                description: 'Production data is collected and stored',
                icon: <CheckCircleOutlined />,
                status: 'finish',
              },
              {
                title: 'Production Report',
                description: 'Analyze production performance and generate reports',
                icon: <BarChartOutlined />,
                status: 'process',
              },
              {
                title: 'Performance Analysis',
                description: 'Identify trends, bottlenecks, and improvement opportunities',
                icon: <LineChartOutlined />,
              },
              {
                title: 'Decision Making',
                description: 'Make data-driven decisions for production optimization',
                icon: <LinkOutlined />,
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
          message="Before using Production Report, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Production orders created and executed',
            'Production data recorded (planned quantities, produced quantities, status)',
            'Date range selected for analysis (if filtering by date)',
            'Access to production order data',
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
          What is Production Report?
        </Title>
        <Paragraph>
          The Production Report provides comprehensive analytics and insights into production performance. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'View production metrics and KPIs (Total Orders, Completed, In Progress, Cancelled)',
            'Analyze production efficiency (planned vs. produced quantities)',
            'Track daily production trends over time',
            'View production distribution by product',
            'Monitor production efficiency trends',
            'Filter data by date range and production line',
            'Export reports for external use',
            'Identify production bottlenecks',
            'Compare planned vs. actual production',
            'Support production planning and decision-making',
            'Generate compliance and management reports',
            'Track production performance over time',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-teal-500 mr-2" />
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
        
        <Divider orientation="left">Order Status Metrics</Divider>
        <List
          dataSource={[
            {
              metric: 'Total Orders',
              description: 'Total number of production orders in the selected period. Includes all statuses (scheduled, in progress, completed, cancelled).',
              color: 'blue',
            },
            {
              metric: 'Completed',
              description: 'Number of production orders that have been completed successfully. Indicates successful production runs.',
              color: 'green',
            },
            {
              metric: 'In Progress',
              description: 'Number of production orders currently being executed. Shows active production workload.',
              color: 'orange',
            },
            {
              metric: 'Cancelled',
              description: 'Number of production orders that were cancelled. Helps identify production issues or planning changes.',
              color: 'red',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color}>
                    <Text strong>{item.metric}</Text>
                  </Tag>
                </Space>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider orientation="left">Production Volume Metrics</Divider>
        <List
          dataSource={[
            {
              metric: 'Total Units Planned',
              description: 'Sum of all planned quantities across all production orders. Represents the production target.',
            },
            {
              metric: 'Total Units Produced',
              description: 'Sum of all produced quantities across all production orders. Represents actual production output.',
            },
            {
              metric: 'Production Efficiency',
              description: (
                <div>
                  <Text>Calculated as (Total Produced / Total Planned) × 100%</Text>
                  <br />
                  <Text type="secondary">Color-coded:</Text>
                  <br />
                  <Tag color="green">Green</Tag> if ≥ 90% (Good efficiency)
                  <br />
                  <Tag color="orange">Orange</Tag> if &lt; 90% (Needs improvement)
                </div>
              ),
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-teal-600">{item.metric}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Filters */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Using Filters
        </Title>
        
        <List
          dataSource={[
            {
              filter: 'Date Range Picker',
              description: 'Select a date range to filter production data. Click the date picker to choose start and end dates. Only production orders within the selected range will be included in the report.',
              usage: 'Use this to analyze production performance for specific time periods (e.g., last week, last month, custom range).',
            },
            {
              filter: 'Production Line Filter',
              description: 'Filter production data by production line (Line 1, Line 2, Line 3, or All Lines). This helps analyze performance for specific production lines.',
              usage: 'Use this to compare performance across different production lines or focus on a specific line.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-teal-600">{item.filter}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Usage: {item.usage}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Filter Impact"
          description="When you apply filters, all metrics, charts, and statistics update automatically to show data for the selected date range and production line."
          type="success"
          showIcon
        />
      </Card>

      {/* Charts */}
      <Card>
        <Title level={3}>
          <BarChartOutlined className="mr-2 text-teal-500" />
          Understanding the Charts
        </Title>
        
        <Divider orientation="left">Daily Production Trend (Bar Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Bar chart showing daily production trends over the last 7 days.',
            },
            {
              element: 'X-Axis (Date)',
              description: 'Shows dates for the last 7 days (formatted as MMM DD, e.g., Jan 15).',
            },
            {
              element: 'Y-Axis (Quantity)',
              description: 'Shows the quantity of units (planned and produced).',
            },
            {
              element: 'Planned Bars (Gray)',
              description: 'Gray bars represent planned quantities for each day. Shows production targets.',
            },
            {
              element: 'Produced Bars (Blue)',
              description: 'Blue bars represent actual produced quantities for each day. Shows actual output.',
            },
            {
              element: 'Comparison',
              description: 'Compare planned vs. produced bars to see if production met targets each day.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-teal-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Production by Product (Pie Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Pie chart showing production distribution by product.',
            },
            {
              element: 'Product Segments',
              description: 'Each segment represents a product, with size proportional to produced quantity.',
            },
            {
              element: 'Color Coding',
              description: 'Different colors for each product segment (orange, blue, green, gray).',
            },
            {
              element: 'Labels',
              description: 'Each segment shows product code and percentage of total production.',
            },
            {
              element: 'Top Products',
              description: 'Shows top 4 products by production volume. Remaining products are grouped as &quot;Others&quot;.',
            },
            {
              element: 'Tooltip',
              description: 'Hover over segments to see exact quantities and percentages.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-teal-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Efficiency Trend (Line Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Line chart showing production efficiency trend over the last 7 days.',
            },
            {
              element: 'X-Axis (Date)',
              description: 'Shows dates for the last 7 days.',
            },
            {
              element: 'Y-Axis (Quantity)',
              description: 'Shows units produced.',
            },
            {
              element: 'Green Line',
              description: 'Represents units produced each day. Helps identify trends and patterns.',
            },
            {
              element: 'Data Points',
              description: 'Each point on the line represents daily production. Connect points show trends.',
            },
            {
              element: 'Trend Analysis',
              description: 'Use this chart to identify increasing, decreasing, or stable production trends.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-teal-600">{item.element}:</Text> {item.description}
              </div>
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
          description="All metrics and charts are calculated dynamically from actual production order data."
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              calculation: 'Total Orders',
              formula: 'Count of all production orders in the dataset',
              description: 'Simply counts the number of production order records.',
            },
            {
              calculation: 'Completed Orders',
              formula: 'Count of orders where status = &quot;completed&quot;',
              description: 'Filters production orders by status and counts completed ones.',
            },
            {
              calculation: 'In Progress Orders',
              formula: 'Count of orders where status = &quot;in_progress&quot;',
              description: 'Filters production orders by status and counts in-progress ones.',
            },
            {
              calculation: 'Cancelled Orders',
              formula: 'Count of orders where status = &quot;cancelled&quot;',
              description: 'Filters production orders by status and counts cancelled ones.',
            },
            {
              calculation: 'Total Units Planned',
              formula: 'Sum of plannedQty from all production orders',
              description: 'Adds up all planned quantities to get total production target.',
            },
            {
              calculation: 'Total Units Produced',
              formula: 'Sum of producedQty from all production orders',
              description: 'Adds up all produced quantities to get total actual output.',
            },
            {
              calculation: 'Production Efficiency',
              formula: '(Total Produced / Total Planned) × 100%',
              description: 'Calculates efficiency as a percentage. Shows how well production met targets.',
            },
            {
              calculation: 'Daily Production Trend',
              formula: 'Groups production orders by date and sums planned/produced quantities per day',
              description: 'Organizes data by day to show daily production patterns.',
            },
            {
              calculation: 'Production by Product',
              formula: 'Groups production orders by productCode and sums produced quantities',
              description: 'Organizes data by product to show production distribution.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-teal-600">{item.calculation}:</Text>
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
          <FileTextOutlined className="mr-2 text-teal-500" />
          How to Use Production Report
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Select Date Range (Optional)',
              description: 'Use the date range picker to filter data for a specific time period. If not selected, all available data is shown.',
            },
            {
              title: 'Select Production Line (Optional)',
              description: 'Use the production line dropdown to filter data for a specific line. Select &quot;All Lines&quot; to see combined data.',
            },
            {
              title: 'Review Summary Metrics',
              description: 'Check the summary cards to get an overview of production status, volumes, and efficiency.',
            },
            {
              title: 'Analyze Daily Production Trend',
              description: 'Review the bar chart to see daily production patterns, compare planned vs. produced, and identify days with low production.',
            },
            {
              title: 'Review Production by Product',
              description: 'Check the pie chart to see which products are being produced most and their distribution.',
            },
            {
              title: 'Analyze Efficiency Trend',
              description: 'Review the line chart to identify production trends, patterns, and efficiency over time.',
            },
            {
              title: 'Export Report (Optional)',
              description: 'Click the Export button to download the report in PDF or Excel format for external use or documentation.',
            },
          ]}
        />
      </Card>

      {/* Interpreting the Data */}
      <Card>
        <Title level={3}>
          <BarChartOutlined className="mr-2 text-teal-500" />
          Interpreting the Data
        </Title>
        
        <Alert
          message="Key Insights"
          description="Production Report data provides valuable insights into production performance and helps identify areas for improvement."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'High Efficiency (≥90%)',
              indicators: 'Production Efficiency shows green and ≥90%',
              interpretation: 'Production is meeting or exceeding targets. Good performance.',
              action: 'Maintain current practices. Share best practices with other lines.',
            },
            {
              scenario: 'Low Efficiency (<90%)',
              indicators: 'Production Efficiency shows orange and <90%',
              interpretation: 'Production is not meeting targets. Produced quantity is less than planned.',
              action: 'Investigate causes: equipment issues, material shortages, operator performance, process bottlenecks.',
            },
            {
              scenario: 'Many In-Progress Orders',
              indicators: 'High number of In Progress orders',
              interpretation: 'Many orders are taking longer than expected or are stuck in progress.',
              action: 'Review order statuses, identify bottlenecks, check for material or equipment issues.',
            },
            {
              scenario: 'High Cancellation Rate',
              indicators: 'Significant number of Cancelled orders',
              interpretation: 'Many orders are being cancelled, indicating planning issues or production problems.',
              action: 'Review cancellation reasons, improve planning accuracy, address root causes.',
            },
            {
              scenario: 'Declining Trend',
              indicators: 'Efficiency trend chart shows decreasing line',
              interpretation: 'Production is declining over time, indicating performance deterioration.',
              action: 'Investigate recent changes, review equipment maintenance, check operator training.',
            },
            {
              scenario: 'Uneven Product Distribution',
              indicators: 'Pie chart shows one product dominating',
              interpretation: 'Production is focused on one or few products, may indicate demand or capacity issues.',
              action: 'Review production planning, balance product mix, optimize resource allocation.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-teal-600">{item.scenario}:</Text>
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
          <DownloadOutlined className="mr-2 text-teal-500" />
          Exporting Reports
        </Title>
        
        <Alert
          message="Report Export"
          description="Export functionality allows you to download production reports for external use, documentation, or sharing with stakeholders."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              step: 'Apply Filters (Optional)',
              description: 'Set date range and production line filters to include only the data you want in the export.',
            },
            {
              step: 'Click Export Button',
              description: 'Click the blue &quot;Export&quot; button in the top-right corner of the page.',
            },
            {
              step: 'Select Format',
              description: 'Choose export format (PDF or Excel) if prompted. PDF is good for reports, Excel for data analysis.',
            },
            {
              step: 'Download Report',
              description: 'The report file will be downloaded to your device. It includes all metrics, charts, and data visible on the page.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-teal-600">{item.step}:</Text>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-teal-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After reviewing Production Report data, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Data Analysis</Text>
                  <br />
                  <Text type="secondary">Review metrics and charts to understand production performance, identify trends, and spot issues.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Root Cause Investigation</Text>
                  <br />
                  <Text type="secondary">If issues are identified (low efficiency, high cancellations, declining trends), investigate root causes.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Corrective Actions</Text>
                  <br />
                  <Text type="secondary">Take actions to address issues: improve planning, optimize processes, address bottlenecks, enhance training.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Monitor Progress</Text>
                  <br />
                  <Text type="secondary">Track improvements over time using the report. Verify that corrective actions are effective.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Report Sharing</Text>
                  <br />
                  <Text type="secondary">Export and share reports with management, stakeholders, or use for compliance and documentation.</Text>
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
              solution: 'Ensure production orders exist for the selected date range and production line. Check that production orders have been created and executed. Verify date range includes production order dates.',
            },
            {
              issue: 'Charts showing zero values',
              solution: 'Check that production orders have plannedQty and producedQty values. Ensure production orders are in the selected date range. Verify production line filter matches order data.',
            },
            {
              issue: 'Efficiency showing 0%',
              solution: 'Check that both Total Planned and Total Produced are greater than zero. If Total Planned is zero, efficiency cannot be calculated. Ensure production orders have planned quantities.',
            },
            {
              issue: 'Date range filter not working',
              solution: 'Ensure production orders have valid startDate values. The filter compares order startDate with selected date range. Check date format and timezone settings.',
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
            'Review production reports regularly (daily, weekly, monthly)',
            'Use date range filters to analyze specific time periods',
            'Compare production efficiency trends over time',
            'Identify and address low-efficiency periods promptly',
            'Use production by product data for capacity planning',
            'Export reports for management review and documentation',
            'Correlate production data with quality and OEE reports',
            'Set targets based on historical production data',
            'Monitor cancellation rates and investigate causes',
            'Use daily trend charts to identify production patterns',
            'Share reports with production teams for awareness',
            'Use reports to support production planning decisions',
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

