'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, LineChartOutlined, ClockCircleOutlined,
  ThunderboltOutlined, SafetyOutlined, LoginOutlined, PlayCircleOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function OEEDashboardTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-blue-600" />
          <div>
            <Title level={2} className="!mb-0">OEE Dashboard - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding Overall Equipment Effectiveness (OEE) monitoring</Text>
          </div>
        </div>
      </Card>

      {/* OEE Dashboard: Real-Time Monitoring - PROMINENT */}
      <Card className="border-2 border-blue-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-blue-500" />
            OEE Dashboard: Real-Time Equipment Monitoring
          </Title>
          <Tag color="blue" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          OEE Dashboard monitors <strong>Overall Equipment Effectiveness</strong> in real-time during production. 
          It shows how efficiently your equipment is running by combining Availability, Performance, and Quality into one metric. 
          Use this to identify bottlenecks and improve production efficiency.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border-2 border-blue-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-blue-400">
              <LineChartOutlined className="text-5xl text-blue-600 mb-2" />
              <div className="text-xl font-bold text-blue-600">OEE Dashboard</div>
              <div className="text-sm text-gray-600 mt-2">Real-Time Monitoring Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300"
              onClick={() => router.push('/production/orders')}
            >
              <ToolOutlined className="text-2xl text-blue-500 mb-2" />
              <Text strong className="text-xs block">Production Orders</Text>
              <Text type="secondary" className="text-xs">OEE calculated for each production order</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300 bg-blue-50"
            >
              <LineChartOutlined className="text-2xl text-blue-600 mb-2" />
              <Text strong className="text-xs block">OEE Dashboard</Text>
              <Text type="secondary" className="text-xs">Real-time equipment effectiveness monitoring</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/production/operations')}
            >
              <ClockCircleOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Operations</Text>
              <Text type="secondary" className="text-xs">Operations data feeds OEE calculations</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Real-Time Monitoring Module"
          description="OEE Dashboard monitors production continuously. OEE = Availability × Performance × Quality. World Class OEE is ≥85%. Use this dashboard to identify bottlenecks, track efficiency trends, and improve equipment utilization."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Monitoring OEE?
        </Title>
        <Paragraph>
          After reviewing OEE metrics, here are your next steps:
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
                <Text type="secondary" className="text-sm">Take action to improve production efficiency based on OEE insights</Text>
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
            onClick={() => router.push('/quality/inspection')}
          >
            <div className="flex items-center gap-3">
              <CheckCircleOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Quality Inspection</Text>
                <br />
                <Text type="secondary" className="text-sm">If quality component is low, review quality inspection data</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/quality/inspection');
              }}
            >
              Go to Quality Inspection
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
          message="Before using OEE Dashboard, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Production orders in progress or completed',
            'Real-time production data being collected (from SCADA or manual entry)',
            'Operations data recorded (cycle times, downtime, etc.)',
            'Quality inspection data available',
            'Shift information configured',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Auto-Seeded Shifts */}
      <Card className="bg-blue-50 border-blue-200">
        <Title level={3}>
          <ClockCircleOutlined className="mr-2 text-blue-600" />
          Auto-Seeded Shifts
        </Title>
        <Alert
          message="3 Shifts Automatically Created"
          description="When your tenant database is initialized, 3 shifts are automatically created and ready to use for shift-based OEE tracking."
          type="success"
          showIcon
          className="mb-4"
        />
        <Paragraph>
          The system automatically seeds these 3 shifts when the database schema is created:
        </Paragraph>
        <List
          bordered
          dataSource={[
            { id: 'SHIFT-A', name: 'Shift A', description: 'First shift - typically morning shift' },
            { id: 'SHIFT-B', name: 'Shift B', description: 'Second shift - typically afternoon/evening shift' },
            { id: 'SHIFT-C', name: 'Shift C', description: 'Third shift - typically night shift' },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Tag color="blue" className="font-mono">{item.id}</Tag>
                  <Text strong>{item.name}</Text>
                </div>
                <Text type="secondary" className="text-xs">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
        <Alert
          message="Shift-Based OEE Tracking"
          description="These 3 shifts enable shift-based OEE tracking and reporting. You can monitor equipment effectiveness for each shift separately, helping identify performance patterns across different time periods. Shifts are active by default and ready to use immediately."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Purpose */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is OEE Dashboard?
        </Title>
        <Paragraph>
          Overall Equipment Effectiveness (OEE) is a key performance indicator that measures manufacturing productivity. The OEE Dashboard allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Monitor real-time OEE scores for production lines',
            'Track three key metrics: Availability, Performance, and Quality',
            'View OEE trends over time using interactive charts',
            'Analyze downtime breakdown by reason',
            'Filter OEE data by shift and production line',
            'Compare planned vs. actual production performance',
            'Identify bottlenecks and improvement opportunities',
            'Monitor production orders with their OEE scores',
            'Track shift-specific performance',
            'Generate performance reports for management',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-blue-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Understanding OEE */}
      <Card>
        <Title level={3}>
          <LineChartOutlined className="mr-2 text-blue-500" />
          Understanding OEE
        </Title>
        
        <Alert
          message="OEE Formula"
          description="OEE = Availability × Performance × Quality"
          type="info"
          showIcon
          className="mb-4"
        />

        <Divider orientation="left">The Three Components</Divider>
        <List
          dataSource={[
            {
              component: 'Availability',
              icon: <ClockCircleOutlined className="text-blue-500" />,
              formula: 'Availability = (Operating Time / Planned Production Time) × 100%',
              description: 'Measures how often equipment is running. Accounts for downtime (equipment failures, setup, changeover, material shortages).',
              target: 'Target: ≥ 90%',
            },
            {
              component: 'Performance',
              icon: <ThunderboltOutlined className="text-orange-500" />,
              formula: 'Performance = (Ideal Cycle Time / Actual Cycle Time) × 100%',
              description: 'Measures how fast equipment runs compared to ideal speed. Accounts for minor stoppages, slow cycles, and reduced speed.',
              target: 'Target: ≥ 90%',
            },
            {
              component: 'Quality',
              icon: <SafetyOutlined className="text-green-500" />,
              formula: 'Quality = (Good Units / Total Units) × 100%',
              description: 'Measures how many units meet quality standards. Accounts for defects, rework, and scrap.',
              target: 'Target: ≥ 95%',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.icon}
                  <Text strong className="text-blue-600">{item.component}:</Text>
                </Space>
                <Text code>{item.formula}</Text>
                <Text type="secondary">{item.description}</Text>
                <Text type="secondary" className="font-semibold">{item.target}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Example Calculation"
          description={
            <div>
              <Text>If Availability = 90%, Performance = 85%, Quality = 95%:</Text>
              <br />
              <Text code className="text-lg">OEE = 0.90 × 0.85 × 0.95 = 0.7275 = 72.75%</Text>
            </div>
          }
          type="success"
          showIcon
        />
      </Card>

      {/* OEE Ratings */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding OEE Ratings
        </Title>
        
        <Alert
          message="OEE Rating Scale"
          description="The system uses color-coded ratings to quickly assess OEE performance levels."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              range: '≥ 85%',
              rating: 'World Class',
              color: 'green',
              description: 'Excellent performance. Industry-leading OEE. All three components are performing well.',
              action: 'Maintain current practices. Share best practices with other lines.',
            },
            {
              range: '70% - 84.99%',
              rating: 'Good',
              color: 'green',
              description: 'Good performance. Above average OEE. Minor improvements can push to World Class.',
              action: 'Identify and address specific bottlenecks. Focus on weakest component.',
            },
            {
              range: '60% - 69.99%',
              rating: 'Fair',
              color: 'orange',
              description: 'Average performance. Room for significant improvement. One or more components need attention.',
              action: 'Conduct detailed analysis. Prioritize improvements in weakest component.',
            },
            {
              range: '< 60%',
              rating: 'Poor',
              color: 'red',
              description: 'Below average performance. Immediate action required. Multiple components likely need improvement.',
              action: 'Urgent improvement needed. Root cause analysis required. Consider process redesign.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color} className="text-lg">
                    {item.rating}
                  </Tag>
                  <Text strong className="text-blue-600">{item.range}:</Text>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Current OEE Score */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding the Current OEE Score
        </Title>
        
        <List
          dataSource={[
            {
              element: 'Circular Gauge',
              description: 'Large circular display showing the current OEE percentage. Color-coded border indicates rating (green for World Class/Good, orange for Fair, red for Poor).',
            },
            {
              element: 'OEE Percentage',
              description: 'The calculated OEE value displayed prominently in the center of the gauge.',
            },
            {
              element: 'Rating Tag',
              description: 'Color-coded tag below the gauge showing the performance rating (World Class, Good, Fair, or Poor).',
            },
            {
              element: 'Availability Card',
              description: (
                <div>
                  <Text>Shows availability percentage with:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Progress bar indicating performance level',
                      'Operating Time / Planned Production Time in minutes',
                      'Color-coded (green if ≥90%, orange if <90%)',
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
              element: 'Performance Card',
              description: (
                <div>
                  <Text>Shows performance percentage with:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Progress bar indicating performance level',
                      'Ideal Cycle Time / Actual Cycle Time in seconds',
                      'Color-coded (green if ≥90%, orange if <90%)',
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
              element: 'Quality Card',
              description: (
                <div>
                  <Text>Shows quality percentage with:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Progress bar indicating performance level',
                      'Good Units / Total Units',
                      'Color-coded (green if ≥95%, orange if <95%)',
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
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.element}:</Text> {typeof item.description === 'string' ? item.description : item.description}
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
              filter: 'Shift Filter',
              description: 'Filter OEE data by shift. Select "All Shifts" to view combined data, or select a specific shift to analyze shift-specific performance.',
              usage: 'Use this to compare performance across different shifts and identify shift-specific issues.',
            },
            {
              filter: 'Production Line Filter',
              description: 'Filter OEE data by production line. Select "All Production Lines" to view combined data, or select a specific line (Line 1, Line 2, Line 3).',
              usage: 'Use this to compare performance across different production lines and identify line-specific bottlenecks.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-blue-600">{item.filter}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Usage: {item.usage}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Filter Impact"
          description="When you apply filters, all charts, statistics, and tables update automatically to show data for the selected shift and/or line."
          type="success"
          showIcon
        />
      </Card>

      {/* Charts */}
      <Card>
        <Title level={3}>
          <LineChartOutlined className="mr-2 text-blue-500" />
          Understanding the Charts
        </Title>
        
        <Divider orientation="left">OEE Trend Chart</Divider>
        <List
          dataSource={[
            {
              element: 'Line Chart',
              description: 'Shows OEE trends over time with separate lines for Availability, Performance, Quality, and Overall OEE.',
            },
            {
              element: 'X-Axis (Date)',
              description: 'Shows the date when OEE was calculated (formatted as "MMM DD", e.g., Jan 15).',
            },
            {
              element: 'Y-Axis (Percentage)',
              description: 'Shows the percentage value (0-100%) for each metric.',
            },
            {
              element: 'Legend',
              description: 'Color-coded legend showing which line represents which metric. Click legend items to show/hide specific metrics.',
            },
            {
              element: 'Tooltip',
              description: 'Hover over data points to see exact values for all metrics at that point in time.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Downtime Breakdown Chart</Divider>
        <List
          dataSource={[
            {
              element: 'Bar Chart',
              description: 'Shows downtime breakdown by reason (Setup/Changeover, Minor Stoppage, Material Shortage, Maintenance).',
            },
            {
              element: 'Bar Height',
              description: 'Represents the amount of downtime in minutes for each reason.',
            },
            {
              element: 'Percentage Labels',
              description: 'Shows the percentage of total downtime attributed to each reason.',
            },
            {
              element: 'Color Coding',
              description: 'Different colors for each downtime reason to make it easy to identify the biggest contributors.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Average Statistics */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Average Statistics
        </Title>
        
        <List
          dataSource={[
            {
              stat: 'Average OEE',
              description: 'Average OEE value across all filtered data points. Provides an overall performance indicator.',
            },
            {
              stat: 'Average Availability',
              description: 'Average availability percentage across all filtered data points. Shows typical uptime performance.',
            },
            {
              stat: 'Average Performance',
              description: 'Average performance percentage across all filtered data points. Shows typical speed performance.',
            },
            {
              stat: 'Average Quality',
              description: 'Average quality percentage across all filtered data points. Shows typical quality performance.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.stat}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Filter Impact on Averages"
          description="Average statistics are calculated based on filtered data. When you change shift or line filters, the averages update to reflect only the selected data."
          type="info"
          showIcon
        />
      </Card>

      {/* Production Orders Table */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Understanding the Production Orders Table
        </Title>
        
        <List
          dataSource={[
            {
              column: 'PO ID',
              description: 'Production Order identifier.',
            },
            {
              column: 'Product',
              description: 'Product name associated with the production order.',
            },
            {
              column: 'Planned',
              description: 'Planned quantity for the production order.',
            },
            {
              column: 'Produced',
              description: 'Actual quantity produced.',
            },
            {
              column: 'OEE',
              description: (
                <div>
                  <Text>Overall Equipment Effectiveness percentage for this production order. Color-coded:</Text>
                  <br />
                  <Tag color="green">Green</Tag> World Class (≥85%)
                  <br />
                  <Tag color="green">Green</Tag> Good (70-84.99%)
                  <br />
                  <Tag color="orange">Orange</Tag> Fair (60-69.99%)
                  <br />
                  <Tag color="red">Red</Tag> Poor ({'<'}60%)
                </div>
              ),
            },
            {
              column: 'A%',
              description: 'Availability percentage for this production order.',
            },
            {
              column: 'P%',
              description: 'Performance percentage for this production order.',
            },
            {
              column: 'Q%',
              description: 'Quality percentage for this production order.',
            },
            {
              column: 'Shift ID',
              description: 'Shift identifier associated with the production order. Displayed as a tag if available.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* How to Use */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          How to Use OEE Dashboard
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'View Current OEE',
              description: 'Check the large circular gauge at the top to see the current OEE score and rating.',
            },
            {
              title: 'Review Component Metrics',
              description: 'Examine the three cards (Availability, Performance, Quality) to understand which component is driving OEE.',
            },
            {
              title: 'Apply Filters',
              description: 'Use the Shift and Production Line filters to analyze specific time periods or production lines.',
            },
            {
              title: 'Analyze Trends',
              description: 'Review the OEE Trend chart to identify patterns, improvements, or declines over time.',
            },
            {
              title: 'Review Downtime',
              description: 'Check the Downtime Breakdown chart to identify the biggest causes of downtime.',
            },
            {
              title: 'Check Average Statistics',
              description: 'Review average OEE, Availability, Performance, and Quality to get an overall performance picture.',
            },
            {
              title: 'Review Production Orders',
              description: 'Examine the Production Orders table to see OEE scores for individual orders and identify low-performing orders.',
            },
            {
              title: 'Take Action',
              description: 'Based on the analysis, take corrective actions to improve the weakest component (Availability, Performance, or Quality).',
            },
          ]}
        />
      </Card>

      {/* Interpreting OEE Data */}
      <Card>
        <Title level={3}>
          <LineChartOutlined className="mr-2 text-blue-500" />
          Interpreting OEE Data
        </Title>
        
        <Alert
          message="Key Insights"
          description="OEE data provides valuable insights into manufacturing performance and helps identify improvement opportunities."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'Low Availability',
              indicators: 'Availability < 90%',
              causes: 'Excessive downtime due to equipment failures, long setup times, material shortages, or maintenance issues.',
              actions: 'Focus on reducing downtime: improve preventive maintenance, optimize changeover procedures, ensure material availability.',
            },
            {
              scenario: 'Low Performance',
              indicators: 'Performance < 90%',
              causes: 'Equipment running slower than ideal speed due to minor stoppages, slow cycles, or reduced speed settings.',
              actions: 'Focus on speed optimization: reduce minor stoppages, optimize cycle times, investigate slow-running equipment.',
            },
            {
              scenario: 'Low Quality',
              indicators: 'Quality < 95%',
              causes: 'High defect rate, rework, or scrap due to process issues, material problems, or operator errors.',
              actions: 'Focus on quality improvement: improve process control, enhance quality inspections, provide operator training.',
            },
            {
              scenario: 'Declining Trend',
              indicators: 'OEE decreasing over time',
              causes: 'Gradual deterioration in one or more components, indicating maintenance needs or process drift.',
              actions: 'Investigate root causes, review maintenance schedules, check for process changes.',
            },
            {
              scenario: 'High Downtime',
              indicators: 'Significant downtime in breakdown chart',
              causes: 'One or more downtime reasons dominating (setup, stoppages, material shortage, maintenance).',
              actions: 'Address the biggest downtime contributor first. Implement targeted improvements for the top reason.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-blue-600">{item.scenario}:</Text>
                <Text type="secondary">Indicators: {item.indicators}</Text>
                <Text type="secondary">Causes: {item.causes}</Text>
                <Text type="secondary" className="font-semibold">Actions: {item.actions}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-blue-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After reviewing OEE Dashboard data, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Data Analysis</Text>
                  <br />
                  <Text type="secondary">Review OEE scores, trends, and component metrics to identify performance issues.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Root Cause Investigation</Text>
                  <br />
                  <Text type="secondary">Investigate root causes for low OEE components (downtime reasons, slow cycles, quality issues).</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Corrective Actions</Text>
                  <br />
                  <Text type="secondary">Implement improvements: reduce downtime, optimize speed, improve quality processes.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Monitor Progress</Text>
                  <br />
                  <Text type="secondary">Track OEE improvements over time using trend charts and verify that actions are effective.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Continuous Improvement</Text>
                  <br />
                  <Text type="secondary">Use OEE data to drive continuous improvement initiatives and maintain World Class performance.</Text>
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
              issue: 'No OEE data displayed',
              solution: 'Ensure production orders exist and have associated OEE calculations. OEE data is typically calculated automatically from production and operations data. Check if SCADA integration is working if using automated data collection.',
            },
            {
              issue: 'OEE score seems incorrect',
              solution: 'Verify that Availability, Performance, and Quality calculations are correct. Check that operating time, cycle times, and quality data are accurate. Review the component metrics to identify which one is causing low OEE.',
            },
            {
              issue: 'No shifts in filter dropdown',
              solution: 'Ensure production orders have shift IDs assigned. Shifts are populated from OEE data. If no shift data exists, the filter will only show "All Shifts".',
            },
            {
              issue: 'Charts not updating',
              solution: 'Refresh the page to load latest data. OEE data is typically updated in real-time during production, but the page may need a refresh to show new calculations.',
            },
            {
              issue: 'Downtime breakdown not showing',
              solution: 'Downtime breakdown requires downtime data to be recorded. Ensure downtime reasons are being captured during production operations.',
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
            'Monitor OEE Dashboard regularly during production',
            'Set targets for each component (Availability ≥90%, Performance ≥90%, Quality ≥95%)',
            'Focus improvement efforts on the weakest component first',
            'Use shift filters to compare performance across shifts',
            'Review trend charts to identify patterns and trends',
            'Address the biggest downtime contributors first',
            'Correlate OEE data with quality inspection results',
            'Share OEE performance with production teams',
            'Use OEE data to set improvement goals',
            'Review OEE data in team meetings for continuous improvement',
            'Investigate root causes for low OEE scores',
            'Celebrate improvements and share best practices',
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

