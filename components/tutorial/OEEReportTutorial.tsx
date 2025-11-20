'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, BarChartOutlined, PieChartOutlined,
  LoginOutlined, DownloadOutlined, LineChartOutlined,
  ThunderboltOutlined, ClockCircleOutlined, SafetyOutlined, PlayCircleOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function OEEReportTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-violet-50 to-indigo-50 border-violet-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-violet-600" />
          <div>
            <Title level={2} className="!mb-0">OEE Report - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to analyzing OEE performance and generating OEE reports</Text>
          </div>
        </div>
      </Card>

      {/* OEE Report: Analytics & Reporting - PROMINENT */}
      <Card className="border-2 border-violet-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-violet-500" />
            OEE Report: Analytics & Insights
          </Title>
          <Tag color="purple" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          OEE Report is an <strong>analytics and reporting module</strong> - it analyzes OEE data to show average OEE, 
          component breakdowns (Availability, Performance, Quality), trends over time, and downtime analysis. 
          Use this to understand equipment effectiveness, identify bottlenecks, and track efficiency improvements.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-violet-50 to-indigo-50 rounded-lg border-2 border-violet-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-violet-400">
              <BarChartOutlined className="text-5xl text-violet-600 mb-2" />
              <div className="text-xl font-bold text-violet-600">OEE Report</div>
              <div className="text-sm text-gray-600 mt-2">Analytics & Reporting Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300"
              onClick={() => router.push('/quality/oee')}
            >
              <PlayCircleOutlined className="text-2xl text-blue-500 mb-2" />
              <Text strong className="text-xs block">OEE Dashboard</Text>
              <Text type="secondary" className="text-xs">Report analyzes OEE dashboard data</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-violet-300 bg-violet-50"
            >
              <BarChartOutlined className="text-2xl text-violet-600 mb-2" />
              <Text strong className="text-xs block">OEE Report</Text>
              <Text type="secondary" className="text-xs">Analyze OEE performance</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/production/orders')}
            >
              <ToolOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Production Orders</Text>
              <Text type="secondary" className="text-xs">Take action to improve OEE</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Analytics & Reporting Module"
          description="OEE Report analyzes OEE data to show: average OEE, component breakdowns (Availability, Performance, Quality), OEE trends over time, downtime analysis, and performance metrics. Use this to identify which component needs improvement and track efficiency gains over time."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Reviewing OEE Report?
        </Title>
        <Paragraph>
          After analyzing OEE performance, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/quality/oee')}
          >
            <div className="flex items-center gap-3">
              <PlayCircleOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">OEE Dashboard</Text>
                <br />
                <Text type="secondary" className="text-sm">Monitor real-time OEE and take action to improve</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/quality/oee');
              }}
            >
              Go to OEE Dashboard
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/production/orders')}
          >
            <div className="flex items-center gap-3">
              <ToolOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Production Orders</Text>
                <br />
                <Text type="secondary" className="text-sm">Improve production processes based on OEE insights</Text>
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
        </div>
      </Card>

      {/* Prerequisites */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Prerequisites
        </Title>
        <Alert
          message="Before using OEE Report, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Production orders executed and operations performed',
            'OEE data calculated and recorded',
            'Period selected for analysis (Last 7 Days or Last 30 Days)',
            'Access to OEE data',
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
          What is OEE Report?
        </Title>
        <Paragraph>
          The OEE Report provides comprehensive analytics and insights into Overall Equipment Effectiveness (OEE) performance. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'View OEE metrics and KPIs (Average OEE, Availability, Performance, Quality)',
            'Analyze OEE trends over time',
            'View OEE component breakdown (Availability, Performance, Quality)',
            'Monitor downtime analysis and reasons',
            'Filter data by period (Last 7 Days, Last 30 Days)',
            'Export reports for external use',
            'Identify OEE improvement opportunities',
            'Compare actual OEE with targets',
            'Support production optimization decisions',
            'Generate compliance and management reports',
            'Track OEE performance over time',
            'Identify bottlenecks and inefficiencies',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-violet-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* OEE Formula */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding OEE Formula
        </Title>
        
        <Alert
          message="OEE Calculation"
          description="OEE (Overall Equipment Effectiveness) is calculated as: OEE = Availability × Performance × Quality"
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              component: 'Availability',
              formula: 'Operating Time / Planned Production Time',
              description: 'Percentage of time equipment is available for production. Accounts for downtime.',
              icon: <ClockCircleOutlined />,
            },
            {
              component: 'Performance',
              formula: '(Ideal Cycle Time × Total Units) / Operating Time',
              description: 'How fast equipment runs compared to ideal speed. Accounts for speed losses.',
              icon: <ThunderboltOutlined />,
            },
            {
              component: 'Quality',
              formula: 'Good Units / Total Units',
              description: 'Percentage of good quality units produced. Accounts for quality losses.',
              icon: <SafetyOutlined />,
            },
            {
              component: 'OEE',
              formula: 'Availability × Performance × Quality',
              description: 'Overall equipment effectiveness. World-class OEE is typically ≥85%.',
              icon: <ThunderboltOutlined />,
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.icon}
                  <Text strong className="text-violet-600">{item.component}:</Text>
                </Space>
                <Text type="secondary">Formula: {item.formula}</Text>
                <Text type="secondary">Description: {item.description}</Text>
              </Space>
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
              metric: 'Average OEE',
              description: (
                <div>
                  <Text>Average OEE value across all OEE records in the selected period.</Text>
                  <br />
                  <Text type="secondary">Color-coded:</Text>
                  <br />
                  <Tag color="green">Green</Tag> if ≥ 85% (World-class performance)
                  <br />
                  <Tag color="orange">Orange</Tag> if {'<'} 85% (Needs improvement)
                </div>
              ),
            },
            {
              metric: 'Avg Availability',
              description: 'Average availability percentage across all OEE records. Shows how often equipment is available for production.',
            },
            {
              metric: 'Avg Performance',
              description: 'Average performance percentage across all OEE records. Shows how fast equipment runs compared to ideal.',
            },
            {
              metric: 'Avg Quality',
              description: 'Average quality percentage across all OEE records. Shows the percentage of good quality units produced.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-violet-600">{item.metric}:</Text>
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
          <BarChartOutlined className="mr-2 text-violet-500" />
          Understanding the Charts
        </Title>
        
        <Divider orientation="left">OEE Trend (Line Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Line chart showing OEE and component trends over time.',
            },
            {
              element: 'X-Axis (Date)',
              description: 'Shows dates for OEE records (formatted as MMM DD, e.g., Jan 15). Data is sorted chronologically.',
            },
            {
              element: 'Y-Axis (Percentage)',
              description: 'Shows percentage values from 0% to 100%.',
            },
            {
              element: 'Availability Line (Blue)',
              description: 'Blue line represents availability percentage over time.',
            },
            {
              element: 'Performance Line (Orange)',
              description: 'Orange line represents performance percentage over time.',
            },
            {
              element: 'Quality Line (Green)',
              description: 'Green line represents quality percentage over time.',
            },
            {
              element: 'OEE Line (Purple Dashed)',
              description: 'Purple dashed line represents OEE percentage over time. This is the overall metric.',
            },
            {
              element: 'Trend Analysis',
              description: 'Use this chart to identify improving, declining, or stable OEE trends. Compare components to identify bottlenecks.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-violet-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">OEE Component Breakdown (Bar Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Bar chart showing average values of OEE components.',
            },
            {
              element: 'X-Axis (Component)',
              description: 'Shows OEE components: Availability, Performance, Quality.',
            },
            {
              element: 'Y-Axis (Percentage)',
              description: 'Shows percentage values from 0% to 100%.',
            },
            {
              element: 'Color-Coded Bars',
              description: (
                <div>
                  <Tag color="blue">Blue</Tag> - Availability
                  <br />
                  <Tag color="orange">Orange</Tag> - Performance
                  <br />
                  <Tag color="green">Green</Tag> - Quality
                </div>
              ),
            },
            {
              element: 'Comparison',
              description: 'Compare component values to identify which component is limiting OEE.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-violet-600">{item.element}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Downtime Analysis (Pie Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Pie chart showing downtime distribution by reason.',
            },
            {
              element: 'Downtime Reasons',
              description: 'Setup/Changeover, Minor Stoppage, Material Shortage, Maintenance, Other.',
            },
            {
              element: 'Segments',
              description: 'Each segment represents a downtime reason, with size proportional to downtime minutes.',
            },
            {
              element: 'Labels',
              description: 'Each segment shows reason and percentage of total downtime.',
            },
            {
              element: 'Legend',
              description: 'Color-coded legend below the chart shows downtime reasons with minutes.',
            },
            {
              element: 'Note',
              description: 'Downtime breakdown is estimated from total downtime. For accurate breakdown by reason, downtime reasons need to be tracked in operations or a dedicated downtime table.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-violet-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Period Filter */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Using Period Filter
        </Title>
        
        <Alert
          message="Period Selection"
          description="The period filter allows you to analyze OEE data for different time periods."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              period: 'Last 7 Days',
              description: 'Shows OEE data for the last 7 days from today. Useful for recent performance analysis.',
              usage: 'Use this for short-term analysis and recent trend identification.',
            },
            {
              period: 'Last 30 Days',
              description: 'Shows OEE data for the last 30 days from today. Useful for longer-term performance analysis.',
              usage: 'Use this for monthly analysis and longer-term trend identification.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-violet-600">{item.period}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Usage: {item.usage}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Filter Impact"
          description="When you change the period, all metrics, charts, and statistics update automatically to show data for the selected period."
          type="success"
          showIcon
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
          description="All metrics and charts are calculated dynamically from actual OEE data."
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              calculation: 'Average OEE',
              formula: 'Sum of oeeValue from all OEE records / Count of OEE records',
              description: 'Calculates the average OEE across all records in the selected period.',
            },
            {
              calculation: 'Average Availability',
              formula: 'Sum of availability from all OEE records / Count of OEE records',
              description: 'Calculates the average availability across all records.',
            },
            {
              calculation: 'Average Performance',
              formula: 'Sum of performance from all OEE records / Count of OEE records',
              description: 'Calculates the average performance across all records.',
            },
            {
              calculation: 'Average Quality',
              formula: 'Sum of quality from all OEE records / Count of OEE records',
              description: 'Calculates the average quality across all records.',
            },
            {
              calculation: 'OEE Trend',
              formula: 'Extracts oeeValue, availability, performance, quality from each OEE record and plots over time',
              description: 'Shows OEE and component values for each record, sorted chronologically by calculationDate.',
            },
            {
              calculation: 'Downtime Breakdown',
              formula: 'Estimates downtime distribution from total downtime (simplified breakdown)',
              description: 'Calculates downtime breakdown by reason. Note: This is estimated. For accurate breakdown, downtime reasons need to be tracked.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-violet-600">{item.calculation}:</Text>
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
          <FileTextOutlined className="mr-2 text-violet-500" />
          How to Use OEE Report
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Select Period',
              description: 'Use the period dropdown to select Last 7 Days or Last 30 Days. This filters all data to the selected period.',
            },
            {
              title: 'Review Summary Metrics',
              description: 'Check the summary cards to get an overview of OEE performance: average OEE, availability, performance, and quality.',
            },
            {
              title: 'Analyze OEE Trend',
              description: 'Review the line chart to see OEE and component trends over time. Identify improving or declining trends.',
            },
            {
              title: 'Review Component Breakdown',
              description: 'Check the bar chart to see average values of OEE components. Identify which component is limiting OEE.',
            },
            {
              title: 'Analyze Downtime',
              description: 'Review the pie chart to see downtime distribution by reason. Identify main causes of downtime.',
            },
            {
              title: 'Export Report (Optional)',
              description: 'Click the Export PDF button to download the OEE report for external use or documentation.',
            },
          ]}
        />
      </Card>

      {/* Interpreting the Data */}
      <Card>
        <Title level={3}>
          <BarChartOutlined className="mr-2 text-violet-500" />
          Interpreting the Data
        </Title>
        
        <Alert
          message="Key Insights"
          description="OEE Report data provides valuable insights into equipment effectiveness and helps identify areas for improvement."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'High OEE (≥85%)',
              indicators: 'Average OEE shows green and ≥85%',
              interpretation: 'OEE is at world-class level. Equipment is performing well.',
              action: 'Maintain current practices. Share best practices with other lines.',
            },
            {
              scenario: 'Low OEE (<85%)',
              indicators: 'Average OEE shows orange and <85%',
              interpretation: 'OEE is below world-class level. Equipment effectiveness needs improvement.',
              action: 'Identify limiting component (Availability, Performance, or Quality). Focus improvement efforts on that component.',
            },
            {
              scenario: 'Low Availability',
              indicators: 'Availability is significantly lower than Performance and Quality',
              interpretation: 'Equipment downtime is the main issue. Too much time is lost to downtime.',
              action: 'Focus on reducing downtime. Review downtime reasons, improve maintenance, reduce changeover time.',
            },
            {
              scenario: 'Low Performance',
              indicators: 'Performance is significantly lower than Availability and Quality',
              interpretation: 'Equipment speed is the main issue. Equipment is running slower than ideal.',
              action: 'Focus on improving speed. Review cycle times, reduce minor stoppages, optimize production speed.',
            },
            {
              scenario: 'Low Quality',
              indicators: 'Quality is significantly lower than Availability and Performance',
              interpretation: 'Quality losses are the main issue. Too many units are rejected.',
              action: 'Focus on improving quality. Review quality issues, improve processes, enhance quality control.',
            },
            {
              scenario: 'Declining Trend',
              indicators: 'OEE Trend chart shows decreasing line',
              interpretation: 'OEE is declining over time, indicating performance deterioration.',
              action: 'Investigate recent changes, review equipment maintenance, check process parameters.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-violet-600">{item.scenario}:</Text>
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
          <DownloadOutlined className="mr-2 text-violet-500" />
          Exporting Reports
        </Title>
        
        <Alert
          message="Report Export"
          description="Export functionality allows you to download OEE reports for external use, documentation, or sharing with stakeholders."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              step: 'Select Period (Optional)',
              description: 'Set period filter to include only the data you want in the export.',
            },
            {
              step: 'Click Export PDF Button',
              description: 'Click the blue "Export PDF" button in the top-right corner of the page.',
            },
            {
              step: 'Download Report',
              description: 'The OEE report PDF will be downloaded to your device. It includes all metrics, charts, and data visible on the page.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-violet-600">{item.step}:</Text>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-violet-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After reviewing OEE Report data, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Data Analysis</Text>
                  <br />
                  <Text type="secondary">Review metrics and charts to understand OEE performance, identify trends, and spot issues.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Root Cause Investigation</Text>
                  <br />
                  <Text type="secondary">If OEE is low, identify which component (Availability, Performance, Quality) is limiting OEE.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Corrective Actions</Text>
                  <br />
                  <Text type="secondary">Take actions to address issues: reduce downtime, improve speed, enhance quality, optimize processes.</Text>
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
              solution: 'Ensure OEE records exist for the selected period. Check that OEE data has been calculated and recorded. Verify period filter includes OEE record dates.',
            },
            {
              issue: 'Charts showing zero values',
              solution: 'Check that OEE records have oeeValue, availability, performance, and quality values. Ensure records are in the selected period. Verify data is properly recorded.',
            },
            {
              issue: 'Average OEE showing 0%',
              solution: 'Check that OEE records have oeeValue values. If no OEE records exist, OEE cannot be calculated. Ensure OEE data has been calculated.',
            },
            {
              issue: 'Period filter not working',
              solution: 'Ensure OEE records have valid calculationDate values. The filter compares calculation date with selected period. Check date format and timezone settings.',
            },
            {
              issue: 'Downtime breakdown showing zeros',
              solution: 'Check that OEE records have downtime values. If no downtime is recorded, breakdown will show zeros. Note: Breakdown is estimated from total downtime.',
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
            'Review OEE reports regularly (daily, weekly, monthly)',
            'Use period filters to analyze specific time periods',
            'Compare OEE trends over time',
            'Identify and address low OEE periods promptly',
            'Focus improvement efforts on the limiting component',
            'Export reports for management review and documentation',
            'Correlate OEE data with production and quality reports',
            'Set OEE targets based on world-class standards (≥85%)',
            'Monitor downtime reasons to prioritize improvements',
            'Use component breakdown to identify bottlenecks',
            'Share reports with production teams for awareness',
            'Use reports to support production optimization decisions',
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

