'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, BarChartOutlined, PieChartOutlined,
  LoginOutlined, DownloadOutlined, LineChartOutlined,
  SafetyOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function QualityReportTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-purple-600" />
          <div>
            <Title level={2} className="!mb-0">Quality Report - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to analyzing quality performance and generating quality reports</Text>
          </div>
        </div>
      </Card>

      {/* Quality Report: Analytics & Reporting - PROMINENT */}
      <Card className="border-2 border-purple-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-purple-500" />
            Quality Report: Analytics & Insights
          </Title>
          <Tag color="purple" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Quality Report is an <strong>analytics and reporting module</strong> - it analyzes quality inspection data to show 
          pass rates, defect distributions, quality trends, and performance metrics. Use this to understand quality performance, 
          identify issues, and track improvements over time.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border-2 border-purple-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-purple-400">
              <BarChartOutlined className="text-5xl text-purple-600 mb-2" />
              <div className="text-xl font-bold text-purple-600">Quality Report</div>
              <div className="text-sm text-gray-600 mt-2">Analytics & Reporting Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/quality/inspection')}
            >
              <SafetyOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Quality Inspection</Text>
              <Text type="secondary" className="text-xs">Report analyzes inspection data</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-purple-300 bg-purple-50"
            >
              <BarChartOutlined className="text-2xl text-purple-600 mb-2" />
              <Text strong className="text-xs block">Quality Report</Text>
              <Text type="secondary" className="text-xs">Analyze quality performance</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300"
              onClick={() => router.push('/quality/spc')}
            >
              <LineChartOutlined className="text-2xl text-blue-500 mb-2" />
              <Text strong className="text-xs block">SPC Monitoring</Text>
              <Text type="secondary" className="text-xs">Process control affects quality</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Analytics & Reporting Module"
          description={`Quality Report analyzes inspection data to show: pass rates, defect distributions by type, quality trends over time, and performance metrics. Use this to identify quality issues, track improvements, and make data-driven decisions for quality enhancement.`}
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          {`What's Next After Reviewing Quality Report?`}
        </Title>
        <Paragraph>
          After analyzing quality performance, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/quality/inspection')}
          >
            <div className="flex items-center gap-3">
              <SafetyOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Quality Inspection</Text>
                <br />
                <Text type="secondary" className="text-sm">Take action to improve quality based on report insights</Text>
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

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/quality/spc')}
          >
            <div className="flex items-center gap-3">
              <LineChartOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">SPC Monitoring</Text>
                <br />
                <Text type="secondary" className="text-sm">Monitor process control to prevent quality issues</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/quality/spc');
              }}
            >
              Go to SPC Monitoring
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
          message="Before using Quality Report, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Quality inspections performed and recorded',
            'Inspection data available (inspected quantities, passed, failed, defects)',
            'Date range selected for analysis (if filtering by date)',
            'Access to quality inspection data',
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
          What is Quality Report?
        </Title>
        <Paragraph>
          The Quality Report provides comprehensive analytics and insights into quality performance. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'View quality metrics and KPIs (Total Inspections, Average Pass Rate, Total Passed, Total Failed)',
            'Analyze pass rate trends over time',
            'View defect distribution by type',
            'Monitor quality performance by product',
            'Track quality trends and patterns',
            'Filter data by date range',
            'Export reports for external use',
            'Identify quality issues and defect patterns',
            'Compare actual pass rates with targets',
            'Support quality improvement initiatives',
            'Generate compliance and management reports',
            'Track quality performance over time',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-purple-500 mr-2" />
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
              metric: 'Total Inspections',
              description: 'Total number of quality inspections performed in the selected period. Represents all quality checks conducted.',
              color: 'blue',
            },
            {
              metric: 'Average Pass Rate',
              description: (
                <div>
                  <Text>Average pass rate across all inspections, calculated as the mean of individual inspection pass rates.</Text>
                  <br />
                  <Text type="secondary">Color-coded:</Text>
                  <br />
                  <Tag color="green">Green</Tag> if ≥ 90% (Good quality performance)
                  <br />
                  <Tag color="orange">Orange</Tag> if {'<'} 90% (Needs improvement)
                </div>
              ),
            },
            {
              metric: 'Total Passed',
              description: 'Total number of items that passed quality inspection. Represents acceptable quality output.',
              color: 'green',
            },
            {
              metric: 'Total Failed',
              description: 'Total number of items that failed quality inspection. Represents rejected or non-conforming items.',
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
          <BarChartOutlined className="mr-2 text-purple-500" />
          Understanding the Charts
        </Title>
        
        <Divider orientation="left">Pass Rate Trend (Line Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Line chart showing pass rate trends across inspections.',
            },
            {
              element: 'X-Axis (Inspection)',
              description: 'Shows inspection identifiers (QC-1, QC-2, etc.) representing individual quality checks.',
            },
            {
              element: 'Y-Axis (Pass Rate %)',
              description: 'Shows pass rate percentage from 0% to 100%.',
            },
            {
              element: 'Target Line (Gray Dashed)',
              description: 'Gray dashed line at 95% represents the quality target. Helps compare actual performance with target.',
            },
            {
              element: 'Actual Pass Rate Line (Green)',
              description: 'Green line represents actual pass rate for each inspection. Shows quality performance over time.',
            },
            {
              element: 'Trend Analysis',
              description: 'Use this chart to identify improving, declining, or stable quality trends. Compare actual vs. target.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-purple-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Defect Distribution (Pie Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Pie chart showing distribution of defects by type.',
            },
            {
              element: 'Defect Segments',
              description: 'Each segment represents a defect type, with size proportional to defect count.',
            },
            {
              element: 'Defect Types',
              description: (
                <div>
                  <Text>Visual Defects, Dimension Issues, Weight Deviation, Cap Defects, Label Issues, Other</Text>
                  <br />
                  <Text type="secondary">Each type is color-coded for easy identification.</Text>
                </div>
              ),
            },
            {
              element: 'Percentages',
              description: 'Each segment shows the percentage of total defects for that type.',
            },
            {
              element: 'Legend',
              description: 'Color-coded legend below the chart shows defect types with their counts.',
            },
            {
              element: 'Tooltip',
              description: 'Hover over segments to see exact defect counts and percentages.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-purple-600">{item.element}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Product-wise Quality Analysis (Bar Chart)</Divider>
        <List
          dataSource={[
            {
              element: 'Chart Type',
              description: 'Bar chart showing pass rate by product or inspection batch.',
            },
            {
              element: 'X-Axis (Inspection)',
              description: 'Shows inspection identifiers representing different products or batches.',
            },
            {
              element: 'Y-Axis (Pass Rate %)',
              description: 'Shows pass rate percentage from 0% to 100%.',
            },
            {
              element: 'Green Bars',
              description: 'Each bar represents the pass rate for a specific product or batch. Height indicates pass rate.',
            },
            {
              element: 'Comparison',
              description: 'Compare pass rates across different products to identify quality variations.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-purple-600">{item.element}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Defect Types */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Defect Types
        </Title>
        
        <Alert
          message="Defect Categories"
          description={`Quality defects are categorized into different types to help identify root causes and prioritize improvements.`}
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              type: 'Visual Defects',
              description: 'Defects related to appearance, surface finish, color, or visual quality issues.',
              examples: 'Scratches, discoloration, surface blemishes, appearance issues',
            },
            {
              type: 'Dimension Issues',
              description: 'Defects related to dimensional accuracy, size, or measurement deviations.',
              examples: 'Out of tolerance dimensions, incorrect size, measurement errors',
            },
            {
              type: 'Weight Deviation',
              description: 'Defects related to weight accuracy or weight-related quality issues.',
              examples: 'Underweight, overweight, weight variation',
            },
            {
              type: 'Cap Defects',
              description: 'Defects related to cap, closure, or sealing issues.',
              examples: 'Loose cap, damaged cap, sealing problems',
            },
            {
              type: 'Label Issues',
              description: 'Defects related to labeling, printing, or information accuracy.',
              examples: 'Missing label, incorrect label, printing errors',
            },
            {
              type: 'Other',
              description: 'Other types of defects not covered by the above categories.',
              examples: 'Functional issues, material defects, other quality problems',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-purple-600">{item.type}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Examples: {item.examples}</Text>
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
          description={`All metrics and charts are calculated dynamically from actual quality inspection data.`}
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              calculation: 'Total Inspections',
              formula: 'Count of all quality inspection records',
              description: 'Simply counts the number of quality inspection records in the dataset.',
            },
            {
              calculation: 'Total Inspected',
              formula: 'Sum of inspectedQty from all inspections',
              description: 'Adds up all inspected quantities to get total items inspected.',
            },
            {
              calculation: 'Total Passed',
              formula: 'Sum of passed from all inspections',
              description: 'Adds up all passed quantities to get total items that passed inspection.',
            },
            {
              calculation: 'Total Failed',
              formula: 'Sum of failed from all inspections',
              description: 'Adds up all failed quantities to get total items that failed inspection.',
            },
            {
              calculation: 'Average Pass Rate',
              formula: 'Sum of passRate from all inspections / Total Inspections',
              description: 'Calculates the average pass rate across all inspections.',
            },
            {
              calculation: 'Defect Distribution',
              formula: 'Sum of each defect type (visual, dimension, weight, cap, label, other) across all inspections',
              description: 'Aggregates defect counts by type to show defect distribution.',
            },
            {
              calculation: 'Defect Percentages',
              formula: '(Defect Type Count / Total Defects) × 100%',
              description: 'Calculates percentage of each defect type relative to total defects.',
            },
            {
              calculation: 'Pass Rate Trend',
              formula: 'Extracts passRate from each inspection and plots over time',
              description: 'Shows pass rate for each inspection to identify trends.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-purple-600">{item.calculation}:</Text>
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
          <FileTextOutlined className="mr-2 text-purple-500" />
          How to Use Quality Report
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
              title: 'Review Summary Metrics',
              description: 'Check the summary cards to get an overview of quality performance: total inspections, average pass rate, total passed, and total failed.',
            },
            {
              title: 'Analyze Pass Rate Trend',
              description: 'Review the line chart to see pass rate trends over time, compare actual vs. target (95%), and identify quality improvement or deterioration patterns.',
            },
            {
              title: 'Review Defect Distribution',
              description: 'Check the pie chart to see which defect types are most common, their percentages, and prioritize improvement efforts.',
            },
            {
              title: 'Analyze Product-wise Quality',
              description: 'Review the bar chart to compare pass rates across different products or batches and identify quality variations.',
            },
            {
              title: 'Export Report (Optional)',
              description: 'Click the Export PDF button to download the quality report in PDF format for external use or documentation.',
            },
          ]}
        />
      </Card>

      {/* Interpreting the Data */}
      <Card>
        <Title level={3}>
          <BarChartOutlined className="mr-2 text-purple-500" />
          Interpreting the Data
        </Title>
        
        <Alert
          message="Key Insights"
          description={`Quality Report data provides valuable insights into quality performance and helps identify areas for improvement.`}
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'High Pass Rate (≥90%)',
              indicators: 'Average Pass Rate shows green and ≥90%',
              interpretation: 'Quality performance is meeting or exceeding targets. Good quality control.',
              action: 'Maintain current quality practices. Share best practices with other production lines.',
            },
            {
              scenario: 'Low Pass Rate (<90%)',
              indicators: 'Average Pass Rate shows orange and <90%',
              interpretation: 'Quality performance is below target. Too many items are failing inspection.',
              action: 'Investigate root causes: process issues, material problems, operator training, equipment calibration.',
            },
            {
              scenario: 'Declining Trend',
              indicators: 'Pass Rate Trend chart shows decreasing line',
              interpretation: 'Quality is deteriorating over time, indicating process or material issues.',
              action: 'Investigate recent changes, review process parameters, check material quality, verify equipment calibration.',
            },
            {
              scenario: 'High Defect Concentration',
              indicators: 'One defect type dominates the pie chart',
              interpretation: 'Most defects are of one type, indicating a specific root cause.',
              action: 'Focus improvement efforts on that specific defect type. Investigate root cause and implement corrective actions.',
            },
            {
              scenario: 'Product Quality Variation',
              indicators: 'Product-wise chart shows significant variation',
              interpretation: 'Quality varies significantly across products, indicating product-specific issues.',
              action: 'Review product-specific processes, materials, or equipment. Standardize processes where possible.',
            },
            {
              scenario: 'Consistent Below Target',
              indicators: 'Pass Rate consistently below 95% target line',
              interpretation: 'Quality is consistently not meeting the target, indicating systemic issues.',
              action: 'Review quality standards, process controls, and training. Implement comprehensive quality improvement program.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-purple-600">{item.scenario}:</Text>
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
          <DownloadOutlined className="mr-2 text-purple-500" />
          Exporting Reports
        </Title>
        
        <Alert
          message="Report Export"
          description={`Export functionality allows you to download quality reports for external use, documentation, or sharing with stakeholders.`}
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              step: 'Apply Filters (Optional)',
              description: 'Set date range filter to include only the data you want in the export.',
            },
            {
              step: 'Click Export PDF Button',
              description: 'Click the blue "Export PDF" button in the top-right corner of the page.',
            },
            {
              step: 'Download Report',
              description: 'The quality report PDF will be downloaded to your device. It includes all metrics, charts, and data visible on the page.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-purple-600">{item.step}:</Text>
                <Text type="secondary">{item.description}</Text>
              </Space>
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
          After reviewing Quality Report data, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Data Analysis</Text>
                  <br />
                  <Text type="secondary">Review metrics and charts to understand quality performance, identify trends, and spot issues.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Root Cause Investigation</Text>
                  <br />
                  <Text type="secondary">If issues are identified (low pass rate, high defects, declining trends), investigate root causes.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Corrective Actions</Text>
                  <br />
                  <Text type="secondary">Take actions to address issues: improve processes, enhance training, fix equipment, improve materials.</Text>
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
              solution: 'Ensure quality inspections exist for the selected date range. Check that quality inspections have been performed and recorded. Verify date range includes inspection dates.',
            },
            {
              issue: 'Charts showing zero values',
              solution: 'Check that quality inspections have inspectedQty, passed, and failed values. Ensure inspections are in the selected date range. Verify data is properly recorded.',
            },
            {
              issue: 'Average Pass Rate showing 0%',
              solution: 'Check that quality inspections have passRate values. If no inspections exist, pass rate cannot be calculated. Ensure inspections have been performed.',
            },
            {
              issue: 'Defect distribution showing zeros',
              solution: 'Check that quality inspections have defect counts recorded. If no defects are recorded, distribution will show zeros. Ensure defect data is properly captured.',
            },
            {
              issue: 'Date range filter not working',
              solution: 'Ensure quality inspections have valid inspectionDate values. The filter compares inspection date with selected date range. Check date format and timezone settings.',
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
            'Review quality reports regularly (daily, weekly, monthly)',
            'Use date range filters to analyze specific time periods',
            'Compare pass rate trends over time',
            'Identify and address low pass rate periods promptly',
            'Focus improvement efforts on dominant defect types',
            'Export reports for management review and documentation',
            'Correlate quality data with production and OEE reports',
            'Set quality targets based on historical data',
            'Monitor defect distribution to prioritize improvements',
            'Use product-wise analysis to identify product-specific issues',
            'Share reports with quality teams for awareness',
            'Use reports to support quality improvement decisions',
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

