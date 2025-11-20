'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, LineChartOutlined, CloseCircleOutlined,
  LoginOutlined, ShoppingCartOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function SPCMonitoringTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-purple-600" />
          <div>
            <Title level={2} className="!mb-0">SPC Monitoring - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding Statistical Process Control (SPC) monitoring</Text>
          </div>
        </div>
      </Card>

      {/* SPC Monitoring: Real-Time Quality Monitoring - PROMINENT */}
      <Card className="border-2 border-purple-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-purple-500" />
            SPC Monitoring: Real-Time Quality Control
          </Title>
          <Tag color="purple" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          SPC Monitoring uses <strong>Statistical Process Control</strong> to monitor quality measurements in real-time during production. 
          Control charts show if your process is stable and within control limits, helping you detect problems before they become defects.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg border-2 border-purple-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-purple-400">
              <LineChartOutlined className="text-5xl text-purple-600 mb-2" />
              <div className="text-xl font-bold text-purple-600">SPC Monitoring</div>
              <div className="text-sm text-gray-600 mt-2">Real-Time Quality Monitoring</div>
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
              <Text type="secondary" className="text-xs">SPC data collected during production</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-purple-300 bg-purple-50"
            >
              <LineChartOutlined className="text-2xl text-purple-600 mb-2" />
              <Text strong className="text-xs block">SPC Monitoring</Text>
              <Text type="secondary" className="text-xs">Control charts show process stability</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/quality/inspection')}
            >
              <CheckCircleOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Quality Inspection</Text>
              <Text type="secondary" className="text-xs">SPC helps predict quality issues</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Real-Time Quality Monitoring"
          description="SPC Monitoring shows control charts with Upper Control Limit (UCL), Lower Control Limit (LCL), and Target. Measurements within limits are 'In Control' (green), outside limits are 'Out of Control' (red). Use this to detect process drift and take corrective action before defects occur."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After SPC Monitoring?
        </Title>
        <Paragraph>
          After reviewing SPC control charts, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/quality/inspection')}
          >
            <div className="flex items-center gap-3">
              <CheckCircleOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Quality Inspection</Text>
                <br />
                <Text type="secondary" className="text-sm">If SPC shows issues, review quality inspection data</Text>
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
            onClick={() => router.push('/production/orders')}
          >
            <div className="flex items-center gap-3">
              <ToolOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Production Orders</Text>
                <br />
                <Text type="secondary" className="text-sm">Take corrective action if process is out of control</Text>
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
          message="Before using SPC Monitoring, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Production orders in progress or completed',
            'Process measurements being recorded (from SCADA or manual entry)',
            'Control limits (UCL, LCL, Target) defined for parameters',
            'SPC data being collected during production',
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
          What is SPC Monitoring?
        </Title>
        <Paragraph>
          Statistical Process Control (SPC) Monitoring is a quality control method that uses statistical techniques to monitor and control manufacturing processes. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Monitor process parameters in real-time (weight, dimensions, torque, etc.)',
            'Track measurements against control limits (UCL, LCL, Target)',
            'Identify when processes are in control, warning, or out of control',
            'Visualize process trends using control charts',
            'Detect process variations and anomalies early',
            'Prevent defects before they occur',
            'Maintain consistent product quality',
            'Support continuous improvement initiatives',
            'Track multiple parameters simultaneously',
            'Filter and analyze data by parameter type',
            'Generate quality reports for analysis',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-purple-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Understanding SPC Concepts */}
      <Card>
        <Title level={3}>
          <LineChartOutlined className="mr-2 text-purple-500" />
          Understanding SPC Concepts
        </Title>
        
        <Divider orientation="left">Control Limits</Divider>
        <List
          dataSource={[
            {
              term: 'Target Value',
              description: 'The ideal or desired value for the process parameter. This is the center line on the control chart.',
              color: 'blue',
            },
            {
              term: 'UCL (Upper Control Limit)',
              description: 'The maximum acceptable value. Measurements above UCL indicate the process is out of control.',
              color: 'red',
            },
            {
              term: 'LCL (Lower Control Limit)',
              description: 'The minimum acceptable value. Measurements below LCL indicate the process is out of control.',
              color: 'red',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color}>
                    <Text strong>{item.term}</Text>
                  </Tag>
                </Space>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />

        <Divider orientation="left">Status Types</Divider>
        <List
          dataSource={[
            {
              status: 'In Control',
              icon: <CheckCircleOutlined className="text-green-500" />,
              description: 'Process is operating within control limits. Measurements are within acceptable range.',
              action: 'Continue monitoring. Process is stable.',
            },
            {
              status: 'Warning',
              icon: <WarningOutlined className="text-orange-500" />,
              description: 'Process is approaching control limits. Measurements are close to UCL or LCL.',
              action: 'Monitor closely. Investigate potential causes. Take preventive action if needed.',
            },
            {
              status: 'Out of Control',
              icon: <CloseCircleOutlined className="text-red-500" />,
              description: 'Process has exceeded control limits. Measurements are outside acceptable range.',
              action: 'Immediate action required. Stop process if necessary. Investigate root cause. Take corrective action.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.icon}
                  <Text strong className="text-purple-600">{item.status}:</Text>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Control Chart Explanation */}
      <Card>
        <Title level={3}>
          <LineChartOutlined className="mr-2 text-purple-500" />
          Understanding the Control Chart
        </Title>
        
        <Alert
          message="Visual Process Monitoring"
          description="The control chart is a graphical representation of process measurements over time, showing how the process behaves relative to control limits."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              element: 'Green Line (Measured Value)',
              description: 'Shows actual measured values over time. Each point represents a measurement.',
            },
            {
              element: 'Red Dashed Lines (UCL & LCL)',
              description: 'Upper and Lower Control Limits. Values outside these lines indicate out-of-control conditions.',
            },
            {
              element: 'Blue Dashed Line (Target)',
              description: 'The target or ideal value. Process should center around this value.',
            },
            {
              element: 'Red Dots',
              description: 'Measurements that are out of control. These are highlighted in red for easy identification.',
            },
            {
              element: 'Green Dots',
              description: 'Measurements that are in control. These appear in green.',
            },
            {
              element: 'X-Axis (Time)',
              description: 'Shows the time when each measurement was taken (HH:mm format).',
            },
            {
              element: 'Y-Axis (Value)',
              description: 'Shows the measured value for the selected parameter.',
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

        <Divider />

        <Alert
          message="Parameter Selection"
          description="Use the dropdown at the top-right of the chart to select different parameters (e.g., Product Weight, Bottle Height, Cap Torque). The chart updates automatically to show data for the selected parameter."
          type="success"
          showIcon
        />
      </Card>

      {/* Summary Cards */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding the Summary Cards
        </Title>
        
        <List
          dataSource={[
            {
              card: 'In Control',
              icon: <CheckCircleOutlined className="text-green-500" />,
              description: 'Number of measurements that are within control limits. These indicate stable, acceptable process performance.',
              color: 'green',
            },
            {
              card: 'Warning',
              icon: <WarningOutlined className="text-orange-500" />,
              description: 'Number of measurements that are approaching control limits. These require monitoring and may need preventive action.',
              color: 'orange',
            },
            {
              card: 'Out of Control',
              icon: <CloseCircleOutlined className="text-red-500" />,
              description: 'Number of measurements that have exceeded control limits. These require immediate investigation and corrective action.',
              color: 'red',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.icon}
                  <Text strong className={`text-${item.color}-600`}>{item.card}:</Text>
                </Space>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Chart Legend */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Control Chart Legend
        </Title>
        
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Text strong>Chart Elements:</Text>
              <List
                size="small"
                dataSource={[
                  'Target: Blue dashed line (ideal value)',
                  'UCL: Red dashed line (upper limit)',
                  'LCL: Red dashed line (lower limit)',
                  'Measured Value: Green line with dots',
                ]}
                renderItem={(item) => (
                  <List.Item>
                    <Text type="secondary">{item}</Text>
                  </List.Item>
                )}
              />
            </div>
            <div>
              <Text strong>Dot Colors:</Text>
              <List
                size="small"
                dataSource={[
                  'Green dots: In control measurements',
                  'Red dots: Out of control measurements',
                ]}
                renderItem={(item) => (
                  <List.Item>
                    <Text type="secondary">{item}</Text>
                  </List.Item>
                )}
              />
            </div>
          </div>
        </div>

        <Divider />

        <div className="bg-blue-50 p-4 rounded-lg">
          <Text strong>Chart Statistics (Below Chart):</Text>
          <List
            size="small"
            dataSource={[
              'Target: The ideal value for the parameter',
              'UCL: Upper Control Limit value',
              'LCL: Lower Control Limit value',
              'Data Points: Total number of measurements shown',
            ]}
            renderItem={(item) => (
              <List.Item>
                <Text type="secondary">{item}</Text>
              </List.Item>
            )}
          />
        </div>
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
              column: 'SPC ID',
              description: 'Unique identifier for each SPC measurement record.',
            },
            {
              column: 'PO ID',
              description: 'Production Order ID associated with the measurement.',
            },
            {
              column: 'Parameter',
              description: 'Name of the parameter being measured (e.g., Product Weight, Bottle Height).',
            },
            {
              column: 'Recorded Value',
              description: 'The actual measured value for this parameter. Displayed in bold.',
            },
            {
              column: 'Target',
              description: 'The target or ideal value for this parameter.',
            },
            {
              column: 'UCL',
              description: 'Upper Control Limit for this parameter.',
            },
            {
              column: 'LCL',
              description: 'Lower Control Limit for this parameter.',
            },
            {
              column: 'Status',
              description: (
                <div>
                  <Text>Process status with color-coded tags:</Text>
                  <br />
                  <Tag color="green">IN CONTROL</Tag> - Process is stable
                  <br />
                  <Tag color="orange">WARNING</Tag> - Approaching limits
                  <br />
                  <Tag color="red">OUT OF CONTROL</Tag> - Exceeded limits
                  <br />
                  <Tag color="red">OUT OF CONTROL</Tag> (additional tag) - If outOfControl flag is true
                  <br />
                  <Text type="secondary">Filterable column. Click filter icon to filter by status.</Text>
                </div>
              ),
            },
            {
              column: 'Control Chart Type',
              description: 'Type of control chart used (e.g., X-bar, R-chart, Individual). Displayed as a tag if available.',
            },
            {
              column: 'Time',
              description: 'Time when the measurement was taken (HH:mm format).',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-purple-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* How to Use */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-purple-500" />
          How to Use SPC Monitoring
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'View Summary Statistics',
              description: 'Check the summary cards at the top to see overall process status: In Control, Warning, and Out of Control counts.',
            },
            {
              title: 'Select a Parameter',
              description: 'Use the dropdown at the top-right of the control chart to select a parameter (e.g., Product Weight, Bottle Height, Cap Torque).',
            },
            {
              title: 'Analyze the Control Chart',
              description: (
                <div className="space-y-2">
                  <Text>Review the control chart to understand process behavior:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Check if measurements are within control limits (between UCL and LCL)',
                      'Identify trends (increasing, decreasing, or stable)',
                      'Look for out-of-control points (red dots)',
                      'Compare measured values to target value',
                      'Review the chart statistics below the chart',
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
              title: 'Review the Data Table',
              description: (
                <div className="space-y-2">
                  <Text>Use the table to see detailed measurement records:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Filter by status using the Status column filter',
                      'Sort columns by clicking column headers',
                      'Review individual measurements and their status',
                      'Check control chart type for each measurement',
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
              title: 'Take Action Based on Status',
              description: (
                <div className="space-y-2">
                  <Text>Based on the SPC data, take appropriate action:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'In Control: Continue monitoring, process is stable',
                      'Warning: Monitor closely, investigate potential causes',
                      'Out of Control: Immediate action required, investigate root cause, take corrective action',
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
        />
      </Card>

      {/* Interpreting Control Charts */}
      <Card>
        <Title level={3}>
          <LineChartOutlined className="mr-2 text-purple-500" />
          Interpreting Control Charts
        </Title>
        
        <Alert
          message="Pattern Recognition"
          description="Control charts help identify patterns that indicate process issues, even when individual points are within limits."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              pattern: 'In Control',
              description: 'All points are within control limits and randomly distributed around the target. Process is stable and predictable.',
              action: 'Continue normal operations.',
            },
            {
              pattern: 'Trend',
              description: 'Points show a consistent upward or downward trend. This may indicate gradual process drift.',
              action: 'Investigate cause of trend. May need process adjustment.',
            },
            {
              pattern: 'Cyclic Pattern',
              description: 'Points show a repeating pattern (e.g., high-low-high-low). May indicate systematic variation.',
              action: 'Investigate for systematic causes (e.g., shift changes, equipment cycles).',
            },
            {
              pattern: 'Out of Control Points',
              description: 'One or more points exceed UCL or LCL. Process has shifted or special cause variation exists.',
              action: 'Immediate investigation required. Identify and eliminate special cause.',
            },
            {
              pattern: 'Too Many Points Near Limits',
              description: 'Many points are close to UCL or LCL, even if within limits. Process may be unstable.',
              action: 'Monitor closely. Consider tightening control limits or improving process.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-purple-600">{item.pattern}:</Text>
                <Text>{item.description}</Text>
                <Text type="secondary">Action: {item.action}</Text>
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
          After reviewing SPC Monitoring data, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Data Analysis</Text>
                  <br />
                  <Text type="secondary">Review control charts and identify patterns or anomalies.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Root Cause Investigation</Text>
                  <br />
                  <Text type="secondary">If out-of-control conditions are detected, investigate root causes (equipment, materials, operator, environment).</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Corrective Action</Text>
                  <br />
                  <Text type="secondary">Take immediate corrective action to bring process back into control (adjust equipment, replace materials, retrain operators).</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Process Improvement</Text>
                  <br />
                  <Text type="secondary">Use SPC data to identify opportunities for continuous improvement and process optimization.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Quality Reports</Text>
                  <br />
                  <Text type="secondary">Generate quality reports using SPC data for management review and compliance.</Text>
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
              issue: 'No data in control chart',
              solution: 'Ensure SPC measurements are being recorded during production. Check if production orders have associated SPC data. Verify data collection system (SCADA or manual entry) is working.',
            },
            {
              issue: 'All measurements show Out of Control',
              solution: 'Check if control limits (UCL, LCL, Target) are set correctly. They may be too tight. Review process capability and adjust limits if needed. Investigate if there is a systematic process issue.',
            },
            {
              issue: 'Parameter dropdown is empty',
              solution: 'Ensure SPC data exists for parameters. Parameters are populated from actual measurement data. If no data exists, no parameters will appear.',
            },
            {
              issue: 'Chart not updating',
              solution: 'Refresh the page to load latest data. SPC data is typically updated in real-time during production, but the page may need a refresh to show new measurements.',
            },
            {
              issue: 'Cannot see control limits on chart',
              solution: 'Ensure the selected parameter has control limits defined (UCL, LCL, Target). These should be set during process setup. If missing, contact administrator.',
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
            'Monitor SPC charts regularly during production',
            'Set appropriate control limits based on process capability',
            'Investigate out-of-control conditions immediately',
            'Document root causes and corrective actions',
            'Review trends and patterns, not just individual points',
            'Use multiple parameters to get comprehensive process view',
            'Train operators on SPC interpretation',
            'Establish response procedures for different status levels',
            'Review SPC data in team meetings for continuous improvement',
            'Maintain historical SPC data for trend analysis',
            'Correlate SPC data with quality inspection results',
            'Use SPC data to support process improvement initiatives',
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

