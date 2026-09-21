'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, ClockCircleOutlined, UserOutlined,
  LoginOutlined, PlayCircleOutlined, ShoppingCartOutlined, CarOutlined,
  ShoppingOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function OperationsTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-orange-600" />
          <div>
            <Title level={2} className="!mb-0">Operations - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Operations module</Text>
          </div>
        </div>
      </Card>

      {/* ERP User Journey Flowchart - PROMINENT */}
      <Card className="border-2 border-orange-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-orange-500" />
            Complete Manufacturing Workflow
          </Title>
          <Tag color="orange" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Track your position in the complete manufacturing process. Operations happen during production to monitor detailed work at each station.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg border-2 border-orange-200">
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
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingOutlined className="text-lg" />
                    <span>Sales Orders</span>
                  </div>
                ),
                description: 'Convert to sales orders',
                status: 'finish',
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ToolOutlined className="text-lg" />
                    <span>Production Orders</span>
                  </div>
                ),
                description: 'Schedule production',
                status: 'finish',
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <LinkOutlined className="text-lg" />
                    <span>Material Orders</span>
                  </div>
                ),
                description: 'Prepare materials',
                status: 'finish',
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ClockCircleOutlined className="text-2xl text-orange-600" />
                    <span className="text-lg font-bold text-orange-600">Operations</span>
                    <Tag color="orange" className="ml-2">CURRENT STEP</Tag>
                  </div>
                ),
                description: 'Track individual work operations at each station during production',
                status: 'process',
                icon: <ClockCircleOutlined className="text-orange-600" />,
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
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <PlayCircleOutlined className="text-lg" />
                    <span>OEE Dashboard</span>
                  </div>
                ),
                description: 'Monitor equipment effectiveness',
                status: 'wait',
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
              },
            ]}
          />
        </div>

        <Alert
          message="Current Position: Operations"
          description="You are tracking individual operations during production. This provides detailed visibility into what happens at each work station."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Operations?
        </Title>
        <Paragraph>
          After tracking operations, here are your next steps in the manufacturing process:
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
                <Text type="secondary" className="text-sm">Inspect produced items for quality</Text>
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
            onClick={() => router.push('/quality/oee')}
          >
            <div className="flex items-center gap-3">
              <PlayCircleOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">OEE Dashboard</Text>
                <br />
                <Text type="secondary" className="text-sm">Monitor equipment effectiveness using operations data</Text>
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
        </div>
      </Card>

      {/* Prerequisites */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Prerequisites
        </Title>
        <Alert
          message="Before creating an Operation, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'At least one Production Order created (optional, but recommended for linking)',
            'Production flows through all 6 fixed stations sequentially',
            'Operator names assigned (optional)',
            'Understanding of planned cycle times for operations',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Auto-Seeded Production Stations */}
      <Card className="bg-blue-50 border-blue-200">
        <Title level={3}>
          <ToolOutlined className="mr-2 text-blue-600" />
          Auto-Seeded Production Stations
        </Title>
        <Alert
          message="6 Production Stations Automatically Created"
          description="When your tenant database is initialized, 6 production stations are automatically created and ready to use immediately."
          type="success"
          showIcon
          className="mb-4"
        />
        <Paragraph>
          The system automatically seeds these 6 production stations when the database schema is created:
        </Paragraph>
        <List
          bordered
          dataSource={[
            { code: 'STN-001', name: 'Bottle Feeding station', order: 1, description: 'Initial bottle feeding into production line' },
            { code: 'STN-002', name: 'Sorting and filling station', order: 2, description: 'Sorting balls and filling bottles' },
            { code: 'STN-003', name: 'Capping Station', order: 3, description: 'Capping the filled bottles' },
            { code: 'STN-004', name: 'Inspection station', order: 4, description: 'Visual inspection of completed bottles' },
            { code: 'STN-005', name: 'Storing station', order: 5, description: 'Temporary storage before packaging' },
            { code: 'STN-006', name: 'COBOT Station', order: 6, description: 'Collaborative robot station for automation' },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Tag color="orange" className="font-mono">{item.code}</Tag>
                  <Text strong>{item.name}</Text>
                  <Tag color="blue">Sequence: {item.order}</Tag>
                </div>
                <Text type="secondary" className="text-xs">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
        <Alert
          message="Production Flow"
          description="These 6 stations represent the sequential production flow. Operations track the work performed at each station during the manufacturing process. The stations are ordered by sequence to match your production line workflow."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Purpose */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is Operations?
        </Title>
        <Paragraph>
          The Operations module tracks individual operations within production runs. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Record individual operations performed during production',
            'Link operations to specific Production Orders for traceability',
            'Track operations as production flows through all 6 fixed stations',
            'Assign operators to specific operations',
            'Monitor start and end times for each operation',
            'Compare planned vs. actual cycle times for performance analysis',
            'Track downtime during operations',
            'Analyze operation efficiency and identify bottlenecks',
            'Support OEE (Overall Equipment Effectiveness) calculations',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-orange-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Step-by-Step Guide */}
      <Card>
        <Title level={3}>
          <PlayCircleOutlined className="mr-2 text-orange-500" />
          Step-by-Step: Creating an Operation
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "Create Operation"',
              description: 'Click the blue "Create Operation" button in the top-right corner of the page.',
            },
            {
              title: 'Link to Production Order (Optional)',
              description: (
                <div>
                  <Text>Select a Production Order from the dropdown to link this operation to a specific production run.</Text>
                  <Alert
                    message="Why Link to Production Order?"
                    description="Linking helps track which operations belong to which production order, enabling better traceability and reporting."
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Note: Station ID Removed',
              description: (
                <div className="space-y-2">
                  <Text>Station ID field has been removed. Production flows sequentially through all 6 fixed stations:</Text>
                  <br />
                  <Text type="secondary">1. Bottle Feeding Station, 2. Sorting and Filling Station, 3. Capping Station, 4. Inspection Station, 5. Storing Station, 6. COBOT Station</Text>
                </div>
              ),
            },
            {
              title: 'Assign Operator (Optional)',
              description: 'Enter the name of the operator performing this operation.',
            },
            {
              title: 'Set Planned Cycle Time',
              description: (
                <div className="space-y-2">
                  <Text>Enter the planned cycle time in mm:ss format (e.g., 1:30 for 1 minute 30 seconds).</Text>
                  <br />
                  <Text type="secondary">This is the expected time to complete one cycle of this operation. Format: minutes:seconds (e.g., 0:30 for 30 seconds, 2:15 for 2 min 15 sec).</Text>
                </div>
              ),
            },
            {
              title: 'Set Start and End Times (Optional)',
              description: (
                <div className="space-y-2">
                  <Text>You can set start and end times when creating, or update them later when the operation is in progress.</Text>
                  <br />
                  <Text type="secondary">Use the date-time pickers to select precise start and end times.</Text>
                </div>
              ),
            },
            {
              title: 'Set Status',
              description: (
                <div className="space-y-2">
                  <Text>Select the initial status:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Pending: Operation is scheduled but not started',
                      'In Progress: Operation is currently running',
                      'Completed: Operation is finished',
                      'Paused: Operation is temporarily stopped',
                      'Cancelled: Operation was cancelled',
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
              title: 'Record Downtime (Optional)',
              description: 'Enter downtime in minutes if the operation experienced any delays or stoppages.',
            },
            {
              title: 'Save Operation',
              description: 'Click "Create Operation" to save. You can update it later with actual cycle times and end times.',
            },
          ]}
        />
      </Card>

      {/* Form Fields Explained */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Form Fields Explained
        </Title>
        
        <Divider orientation="left">Required Fields</Divider>
        <List
          dataSource={[
            {
              field: 'Note: Station ID Removed',
              description: 'Station ID field has been removed. Production flows sequentially through all 6 fixed stations.',
            },
            {
              field: 'Status',
              description: 'Current status of the operation: Pending, In Progress, Completed, Paused, or Cancelled.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Optional Fields</Divider>
        <List
          dataSource={[
            {
              field: 'Production Order',
              description: 'Link this operation to a specific Production Order for traceability and reporting.',
            },
            {
              field: 'Operator Name',
              description: 'Name of the operator performing this operation. Useful for tracking operator performance.',
            },
            {
              field: 'Start Time',
              description: 'Date and time when the operation started. Can be set when creating or updated later.',
            },
            {
              field: 'End Time',
              description: 'Date and time when the operation completed. Typically set when operation is finished.',
            },
            {
              field: 'Planned Cycle Time',
              description: 'Expected cycle time in mm:ss format (e.g., 1:30) for one cycle of this operation. Used for performance comparison.',
            },
            {
              field: 'Actual Cycle Time',
              description: 'Measured cycle time in mm:ss format (e.g., 1:28). Enter this when the operation is completed to compare with planned time.',
            },
            {
              field: 'Downtime Minutes',
              description: 'Total downtime in minutes during the operation (delays, stoppages, maintenance, etc.).',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-gray-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Status Workflow */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-blue-500" />
          Operation Status Workflow
        </Title>
        <Paragraph>
          Operations follow a specific status workflow:
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'gray',
              children: (
                <div>
                  <Tag color="default">PENDING</Tag>
                  <Text className="ml-2">Operation is scheduled but not yet started. No start time recorded.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Tag color="processing">IN PROGRESS</Tag>
                  <Text className="ml-2">Operation has started. Start time is recorded, but end time is not yet set.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Tag color="warning">PAUSED</Tag>
                  <Text className="ml-2">Operation is temporarily stopped. Can be resumed later.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Tag color="success">COMPLETED</Tag>
                  <Text className="ml-2">Operation is finished. Both start and end times are recorded, and actual cycle time can be calculated.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Tag color="error">CANCELLED</Tag>
                  <Text className="ml-2">Operation was cancelled and will not be completed.</Text>
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Card className="border-2 border-orange-200 bg-orange-50">
        <Title level={3}>
          <LinkOutlined className="mr-2 text-orange-500" />
          Status Relationship Map
        </Title>
        <Paragraph>
          Operation status does not stay isolated. When an operation is updated, the linked Production Order, Sales Order, and Customer Order can also move automatically based on the workflow.
        </Paragraph>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm bg-white rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-orange-100 text-left">
                <th className="border border-orange-200 px-3 py-2">Operation Status</th>
                <th className="border border-orange-200 px-3 py-2">Production Order</th>
                <th className="border border-orange-200 px-3 py-2">Sales Order</th>
                <th className="border border-orange-200 px-3 py-2">Customer Order</th>
                <th className="border border-orange-200 px-3 py-2">Shipping</th>
                <th className="border border-orange-200 px-3 py-2">Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-orange-200 px-3 py-2"><Tag>Pending</Tag></td>
                <td className="border border-orange-200 px-3 py-2">No forced change</td>
                <td className="border border-orange-200 px-3 py-2">No forced change</td>
                <td className="border border-orange-200 px-3 py-2">No forced change</td>
                <td className="border border-orange-200 px-3 py-2">Not eligible</td>
                <td className="border border-orange-200 px-3 py-2">Operation is prepared but work has not started.</td>
              </tr>
              <tr>
                <td className="border border-orange-200 px-3 py-2"><Tag color="processing">In Progress</Tag></td>
                <td className="border border-orange-200 px-3 py-2">In Progress</td>
                <td className="border border-orange-200 px-3 py-2">In Production</td>
                <td className="border border-orange-200 px-3 py-2">In Production</td>
                <td className="border border-orange-200 px-3 py-2">Not eligible</td>
                <td className="border border-orange-200 px-3 py-2">Live manufacturing has started.</td>
              </tr>
              <tr>
                <td className="border border-orange-200 px-3 py-2"><Tag color="warning">Paused</Tag></td>
                <td className="border border-orange-200 px-3 py-2">Scheduled</td>
                <td className="border border-orange-200 px-3 py-2">In Production</td>
                <td className="border border-orange-200 px-3 py-2">In Production</td>
                <td className="border border-orange-200 px-3 py-2">Not eligible</td>
                <td className="border border-orange-200 px-3 py-2">Production is temporarily stopped but still active.</td>
              </tr>
              <tr>
                <td className="border border-orange-200 px-3 py-2"><Tag color="success">Completed</Tag></td>
                <td className="border border-orange-200 px-3 py-2">Quality Check</td>
                <td className="border border-orange-200 px-3 py-2">In Production</td>
                <td className="border border-orange-200 px-3 py-2">In Production</td>
                <td className="border border-orange-200 px-3 py-2">Not eligible until inspection passes</td>
                <td className="border border-orange-200 px-3 py-2">Operation work is finished and the order moves to inspection readiness, not direct completion.</td>
              </tr>
              <tr>
                <td className="border border-orange-200 px-3 py-2"><Tag color="error">Cancelled</Tag></td>
                <td className="border border-orange-200 px-3 py-2">Cancelled</td>
                <td className="border border-orange-200 px-3 py-2">Cancelled</td>
                <td className="border border-orange-200 px-3 py-2">Cancelled only if all linked sales orders are cancelled</td>
                <td className="border border-orange-200 px-3 py-2">Not eligible</td>
                <td className="border border-orange-200 px-3 py-2">Production will not continue for this operation chain.</td>
              </tr>
              <tr>
                <td className="border border-orange-200 px-3 py-2"><Tag color="blue">Inspection Approved</Tag></td>
                <td className="border border-orange-200 px-3 py-2">Ready for shipping</td>
                <td className="border border-orange-200 px-3 py-2">No direct change</td>
                <td className="border border-orange-200 px-3 py-2">No direct change</td>
                <td className="border border-orange-200 px-3 py-2">Eligible</td>
                <td className="border border-orange-200 px-3 py-2">Inspection approval completes the production order and unlocks shipping. Sales and customer completion still wait for Delivered.</td>
              </tr>
              <tr>
                <td className="border border-orange-200 px-3 py-2"><Tag color="green">Delivered</Tag></td>
                <td className="border border-orange-200 px-3 py-2">No direct change</td>
                <td className="border border-orange-200 px-3 py-2">Completed</td>
                <td className="border border-orange-200 px-3 py-2">Completed only when all linked sales orders are completed</td>
                <td className="border border-orange-200 px-3 py-2">Completed</td>
                <td className="border border-orange-200 px-3 py-2">Shipment reached the customer and commercial completion is updated.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <Alert
          message="Important"
          description="Completed operation does not mean delivered order. Completion of an operation moves production into quality check. Commercial completion happens later after shipping delivery."
          type="warning"
          showIcon
          className="mt-4"
        />
      </Card>

      <Card>
        <Title level={3}>
          <CheckCircleOutlined className="mr-2 text-blue-500" />
          Inspection and Shipping Completion Rules
        </Title>
        <List
          dataSource={[
            'Quality Inspection approval completes the Production Order and unlocks shipping eligibility.',
            'When inspection is approved, the product is considered ready for shipping.',
            'When shipment status becomes Delivered, the linked Sales Order becomes Completed.',
            'A Customer Order becomes Completed only when all linked Sales Orders are Completed.',
            'A Customer Order becomes Cancelled only when all linked Sales Orders are Cancelled.',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-orange-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Cycle Time Comparison */}
      <Card>
        <Title level={3}>
          <ClockCircleOutlined className="mr-2 text-blue-500" />
          Planned vs. Actual Cycle Time
        </Title>
        
        <Alert
          message="Performance Analysis"
          description="Comparing planned vs. actual cycle times helps identify efficiency issues and optimize operations."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'Actual < Planned',
              meaning: 'Operation completed faster than expected. Good performance!',
              tag: <Tag color="green">UNDER</Tag>,
            },
            {
              scenario: 'Actual = Planned',
              meaning: 'Operation completed exactly as planned. Perfect!',
              tag: <Tag color="blue">ON TARGET</Tag>,
            },
            {
              scenario: 'Actual > Planned',
              meaning: 'Operation took longer than expected. Investigate bottlenecks or inefficiencies.',
              tag: <Tag color="red">OVER</Tag>,
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space>
                {item.tag}
                <div>
                  <Text strong>{item.scenario}:</Text> {item.meaning}
                </div>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Paragraph>
          <Text strong>How to Use Cycle Time Data:</Text>
        </Paragraph>
        <List
          dataSource={[
            'Identify operations that consistently exceed planned cycle times',
            'Find bottlenecks in the production process',
            'Optimize operations that are slower than expected',
            'Set realistic cycle time targets based on actual performance',
            'Calculate OEE (Overall Equipment Effectiveness) metrics',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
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
              column: 'Operation ID',
              description: 'Unique identifier for the operation (e.g., OP-001, OP-002).',
            },
            {
              column: 'Production Order',
              description: 'The Production Order ID this operation is linked to (if linked).',
            },
            {
              column: 'Note: Station ID Removed',
              description: 'Station ID column has been removed. Production flows through all 6 fixed stations sequentially.',
            },
            {
              column: 'Operator',
              description: 'Name of the operator performing this operation (if assigned).',
            },
            {
              column: 'Start Time',
              description: 'Date and time when the operation started. Sortable column.',
            },
            {
              column: 'End Time',
              description: 'Date and time when the operation completed.',
            },
            {
              column: 'Planned Cycle Time',
              description: 'Expected cycle time in mm:ss format (e.g., 1:30) for one cycle.',
            },
            {
              column: 'Actual Cycle Time',
              description: (
                <div>
                  <Text>Measured cycle time in mm:ss format (e.g., 1:28). Shows comparison tag:</Text>
                  <br />
                  <Tag color="green" className="mt-1">UNDER</Tag> if actual {'<'} planned
                  <br />
                  <Tag color="red" className="mt-1">OVER</Tag> if actual {'>'} planned
                </div>
              ),
            },
            {
              column: 'Status',
              description: 'Current status: Pending, In Progress, Completed, Paused, or Cancelled.',
            },
            {
              column: 'Downtime',
              description: 'Total downtime in minutes during the operation.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-orange-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* OEE Integration */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Integration with OEE Dashboard
        </Title>
        
        <Alert
          message="Operations Data Powers OEE Calculations"
          description="Operations data is used to calculate Overall Equipment Effectiveness (OEE) metrics."
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            'Cycle time data helps calculate Performance component of OEE',
            'Downtime data contributes to Availability calculations',
            'Operation status tracking supports production time analysis',
            'Station-level data enables equipment-specific OEE monitoring',
            'Operator performance can be analyzed from operation records',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-orange-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After creating and tracking Operations, here's what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Operations Tracked</Text>
                  <br />
                  <Text type="secondary">Operations are recorded with start times, cycle times, and status.</Text>
                </div>
              ),
            },
            {
              color: 'processing',
              children: (
                <div>
                  <Text strong>Performance Analysis</Text>
                  <br />
                  <Text type="secondary">Compare planned vs. actual cycle times to identify bottlenecks.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>OEE Calculation</Text>
                  <br />
                  <Text type="secondary">Operations data feeds into OEE Dashboard for equipment effectiveness metrics.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Optimization</Text>
                  <br />
                  <Text type="secondary">Use cycle time and downtime data to optimize production processes.</Text>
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
              issue: 'Cannot link to Production Order',
              solution: 'Ensure you have active Production Orders. Only active production orders appear in the dropdown.',
            },
            {
              issue: 'Cycle time comparison not showing',
              solution: 'Enter both Planned Cycle Time and Actual Cycle Time. The comparison only appears when both values are present.',
            },
            {
              issue: 'Start time not recording',
              solution: 'Set the status to In Progress or Completed, and ensure Start Time is entered in the form.',
            },
            {
              issue: 'Operation status not updating',
              solution: 'Edit the operation and change the Status field. Some statuses require Start Time or End Time to be set.',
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
            'Link operations to Production Orders for better traceability',
            'Set realistic planned cycle times based on historical data',
            'Record actual cycle times when operations complete',
            'Track downtime accurately to identify production issues',
            'Production flows through all 6 fixed stations sequentially',
            'Assign operators to operations for performance tracking',
            'Update operation status in real-time as work progresses',
            'Review cycle time comparisons regularly to optimize processes',
            'Use operations data to calculate and improve OEE metrics',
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

