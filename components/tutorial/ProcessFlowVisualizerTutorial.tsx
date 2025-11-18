'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, BarChartOutlined, PieChartOutlined,
  LoginOutlined, ShoppingCartOutlined, ShoppingOutlined,
  InboxOutlined, CarOutlined, SafetyOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

export default function ProcessFlowVisualizerTutorial() {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-cyan-600" />
          <div>
            <Title level={2} className="!mb-0">Process Flow Visualizer - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to visualizing and tracking the order-to-cash process flow</Text>
          </div>
        </div>
      </Card>

      {/* ERP User Journey Flowchart */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-cyan-500" />
          Your ERP Journey: Where Process Flow Visualizer Fits
        </Title>
        <Paragraph>
          This flowchart illustrates the typical user journey through the ERP system, highlighting the role of Process Flow Visualizer.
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
                title: 'Order Processing',
                description: 'Customer orders, sales orders, production orders are created and processed',
                icon: <ShoppingCartOutlined />,
                status: 'finish',
              },
              {
                title: 'Production & Quality',
                description: 'Materials are ordered, production occurs, quality inspections are performed',
                icon: <ToolOutlined />,
                status: 'finish',
              },
              {
                title: 'Shipping',
                description: 'Products are shipped to customers',
                icon: <CarOutlined />,
                status: 'finish',
              },
              {
                title: 'Process Flow Visualizer',
                description: 'Visualize and track the entire order-to-cash process flow',
                icon: <BarChartOutlined />,
                status: 'process',
              },
              {
                title: 'Monitoring & Optimization',
                description: 'Identify bottlenecks, delays, and optimize the process',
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
          message="Before using Process Flow Visualizer, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Orders created in the system (Customer Orders, Sales Orders, Production Orders)',
            'Material orders, quality inspections, and shipping schedules recorded',
            'Access to order and process data',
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
          What is Process Flow Visualizer?
        </Title>
        <Paragraph>
          The Process Flow Visualizer provides a visual representation of the order-to-cash process flow. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Visualize the complete order-to-cash process flow',
            'Track orders through each stage (Customer Orders → Sales Orders → Production → Materials → Quality → Shipping)',
            'View counts of active orders at each stage',
            'Identify bottlenecks and delays in the process',
            'Monitor average processing time',
            'Click on any stage to see detailed order information',
            'Understand the flow of orders from customer request to delivery',
            'Track order status and progress',
            'Identify where orders might be stuck',
            'Support process optimization and decision-making',
            'Generate insights for process improvement',
            'Monitor overall process health',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-cyan-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Process Flow Stages */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Process Flow Stages
        </Title>
        
        <Alert
          message="Order-to-Cash Flow"
          description="The process flow shows the journey of an order from customer request to delivery, passing through multiple stages."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              stage: 'Customer Orders',
              icon: <ShoppingCartOutlined />,
              color: 'blue',
              description: 'Initial customer orders received. Shows count of active customer orders (excluding cancelled and completed).',
              purpose: 'Track incoming customer demand and order volume.',
            },
            {
              stage: 'Sales Orders',
              icon: <ShoppingOutlined />,
              color: 'cyan',
              description: 'Sales orders created from customer orders. Shows count of active sales orders (excluding cancelled and completed).',
              purpose: 'Track sales order processing and fulfillment.',
            },
            {
              stage: 'Production Orders',
              icon: <ToolOutlined />,
              color: 'orange',
              description: 'Production orders created to fulfill sales orders. Shows count of active production orders (in progress or scheduled).',
              purpose: 'Track production workload and capacity.',
            },
            {
              stage: 'Material Orders',
              icon: <InboxOutlined />,
              color: 'purple',
              description: 'Material orders created to supply production. Shows total count of material orders.',
              purpose: 'Track material procurement and availability.',
            },
            {
              stage: 'Quality Inspection',
              icon: <CheckCircleOutlined />,
              color: 'green',
              description: 'Quality inspections performed on produced items. Shows total count of quality inspections.',
              purpose: 'Track quality control activities and pass rates.',
            },
            {
              stage: 'Shipping',
              icon: <CarOutlined />,
              color: 'pink',
              description: 'Shipping schedules for delivering products to customers. Shows total count of shipping schedules.',
              purpose: 'Track delivery status and shipping activities.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color} icon={item.icon}>
                    <Text strong>{item.stage}</Text>
                  </Tag>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Purpose: {item.purpose}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Summary Statistics */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Summary Statistics
        </Title>
        
        <List
          dataSource={[
            {
              metric: 'Active Orders',
              description: 'Total number of active customer orders and sales orders. Represents orders currently being processed.',
              calculation: 'Active Customer Orders + Active Sales Orders',
            },
            {
              metric: 'Bottlenecks',
              description: (
                <div>
                  <Text>Number of process bottlenecks detected. Bottlenecks indicate stages where orders are accumulating or delayed.</Text>
                  <br />
                  <Text type="secondary">Color-coded:</Text>
                  <br />
                  <Tag color="green">Green</Tag> if 0 (No bottlenecks)
                  <br />
                  <Tag color="red">Red</Tag> if &gt; 0 (Bottlenecks detected)
                </div>
              ),
            },
            {
              metric: 'Avg Processing Time',
              description: 'Average time taken for an order to move through the entire process flow, from customer order to shipping.',
              calculation: 'Calculated from order timestamps across all stages',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-cyan-600">{item.metric}:</Text>
                {typeof item.description === 'string' ? (
                  <Text type="secondary">{item.description}</Text>
                ) : (
                  item.description
                )}
                {item.calculation && (
                  <Text type="secondary">Calculation: {item.calculation}</Text>
                )}
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* How to Use */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-cyan-500" />
          How to Use Process Flow Visualizer
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Review Summary Statistics',
              description: 'Check the summary cards at the top to get an overview: Active Orders, Bottlenecks, and Average Processing Time.',
            },
            {
              title: 'View Process Flow',
              description: 'Review the vertical flow visualization showing all stages from Customer Orders to Shipping. Each stage shows a count of items.',
            },
            {
              title: 'Identify Active Stages',
              description: 'Look for stages with high counts or the &quot;ACTIVE&quot; tag (on Production Orders) to identify where most activity is happening.',
            },
            {
              title: 'Click on a Stage',
              description: 'Click on any stage node (Customer Orders, Sales Orders, Production Orders, etc.) to see detailed information about items in that stage.',
            },
            {
              title: 'Review Stage Details',
              description: 'In the modal that opens, review the table showing all items in that stage. Check IDs, statuses, quantities, and other relevant details.',
            },
            {
              title: 'Identify Bottlenecks',
              description: 'Look for stages with unusually high counts or stages where orders seem to be stuck. These may indicate bottlenecks.',
            },
            {
              title: 'Track Order Progress',
              description: 'Use the flow to understand where orders are in the process and identify any delays or issues.',
            },
          ]}
        />
      </Card>

      {/* Interpreting the Flow */}
      <Card>
        <Title level={3}>
          <BarChartOutlined className="mr-2 text-cyan-500" />
          Interpreting the Process Flow
        </Title>
        
        <Alert
          message="Flow Analysis"
          description="The process flow provides insights into order processing and helps identify areas for improvement."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'High Count at Customer Orders',
              indicators: 'Customer Orders stage shows high count',
              interpretation: 'Many customer orders are waiting to be processed or converted to sales orders.',
              action: 'Review customer order processing. Ensure sales orders are being created promptly.',
            },
            {
              scenario: 'High Count at Production Orders',
              indicators: 'Production Orders stage shows high count with ACTIVE tag',
              interpretation: 'Many production orders are in progress. This may indicate high production workload or capacity issues.',
              action: 'Review production capacity. Check if production orders are being completed on time.',
            },
            {
              scenario: 'Low Count at Quality Inspection',
              indicators: 'Quality Inspection stage shows low count relative to production',
              interpretation: 'Few quality inspections relative to production may indicate quality checks are not being performed or recorded.',
              action: 'Ensure quality inspections are being performed and recorded for all production orders.',
            },
            {
              scenario: 'Bottlenecks Detected',
              indicators: 'Bottlenecks statistic shows value &gt; 0',
              interpretation: 'Process bottlenecks have been detected, indicating stages where orders are accumulating or delayed.',
              action: 'Investigate bottleneck stages. Review why orders are stuck and take corrective actions.',
            },
            {
              scenario: 'High Average Processing Time',
              indicators: 'Avg Processing Time is high',
              interpretation: 'Orders are taking longer than expected to move through the process.',
              action: 'Review each stage for delays. Optimize processes to reduce processing time.',
            },
            {
              scenario: 'Zero Count at a Stage',
              indicators: 'A stage shows count of 0',
              interpretation: 'No items are currently in that stage. This may be normal or may indicate a process issue.',
              action: 'Verify if this is expected. If orders should be at this stage, investigate why they are not.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-cyan-600">{item.scenario}:</Text>
                <Text type="secondary">Indicators: {item.indicators}</Text>
                <Text type="secondary">Interpretation: {item.interpretation}</Text>
                <Text type="secondary" className="font-semibold">Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Stage Details Modal */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Stage Details Modal
        </Title>
        
        <Alert
          message="Detailed View"
          description="Clicking on any stage opens a modal showing detailed information about items in that stage."
          type="info"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              feature: 'Stage Summary',
              description: 'Shows total count of items in the selected stage with the stage icon and color.',
            },
            {
              feature: 'Data Table',
              description: (
                <div>
                  <Text>Table showing all items in the stage with relevant columns:</Text>
                  <br />
                  <Text type="secondary">• Customer Orders: Order ID, Customer, Quantity, Status</Text>
                  <br />
                  <Text type="secondary">• Production Orders: PO ID, Product, Planned, Produced, Status</Text>
                  <br />
                  <Text type="secondary">• Other stages: ID and Details columns</Text>
                </div>
              ),
            },
            {
              feature: 'Pagination',
              description: 'Table is paginated (5 items per page) for easy navigation through large datasets.',
            },
            {
              feature: 'Status Tags',
              description: 'Status information is displayed as color-coded tags for easy identification.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-cyan-600">{item.feature}:</Text>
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

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-cyan-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After reviewing Process Flow Visualizer data, here&apos;s what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Flow Analysis</Text>
                  <br />
                  <Text type="secondary">Review the process flow to understand order progression, identify active stages, and spot potential issues.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Bottleneck Identification</Text>
                  <br />
                  <Text type="secondary">If bottlenecks are detected, investigate the affected stages to understand why orders are stuck or delayed.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Corrective Actions</Text>
                  <br />
                  <Text type="secondary">Take actions to address bottlenecks: optimize processes, allocate resources, resolve delays, improve efficiency.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Monitor Progress</Text>
                  <br />
                  <Text type="secondary">Track improvements over time using the visualizer. Verify that corrective actions are effective.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Process Optimization</Text>
                  <br />
                  <Text type="secondary">Use insights from the flow to optimize processes, improve efficiency, and reduce processing time.</Text>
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
              issue: 'No data in flow stages',
              solution: 'Ensure orders exist in the system. Check that customer orders, sales orders, production orders, etc. have been created. Verify data is properly loaded.',
            },
            {
              issue: 'All stages show zero',
              solution: 'Check that orders are in active statuses. Completed and cancelled orders are excluded from active counts. Verify order statuses are correct.',
            },
            {
              issue: 'Clicking a stage shows no data',
              solution: 'Check that the stage has items. If count shows 0, there are no items to display. Verify data is properly fetched from the API.',
            },
            {
              issue: 'Bottlenecks not detected',
              solution: 'Bottleneck detection may require additional logic. Review process flow manually to identify stages with high counts or delays.',
            },
            {
              issue: 'Average processing time seems incorrect',
              solution: 'Verify that order timestamps are properly recorded. Average time is calculated from order creation to completion dates.',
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
            'Review process flow regularly to monitor order progression',
            'Check for bottlenecks and address them promptly',
            'Use stage details to investigate specific issues',
            'Monitor average processing time trends',
            'Identify stages with high counts that may indicate capacity issues',
            'Ensure all stages are properly tracked and recorded',
            'Use flow visualization to understand process health',
            'Correlate flow data with other reports for comprehensive insights',
            'Take action on identified bottlenecks and delays',
            'Optimize processes based on flow analysis',
            'Track improvements over time',
            'Use flow visualization for process optimization decisions',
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

