'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, SearchOutlined, SafetyOutlined,
  CarOutlined, LoginOutlined, ShoppingCartOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function TraceabilityTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-green-600" />
          <div>
            <Title level={2} className="!mb-0">Traceability - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to tracking items through the entire production and shipping lifecycle</Text>
          </div>
        </div>
      </Card>

      {/* Traceability: Search & Track Module - PROMINENT */}
      <Card className="border-2 border-green-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-green-500" />
            Traceability: Track Any Item's Journey
          </Title>
          <Tag color="green" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Traceability is a <strong>search and tracking tool</strong> - enter any Bottle ID to see its complete journey from 
          production to delivery. This helps with quality assurance, recalls, compliance, and customer service. 
          Use it anytime you need to track a specific product.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-green-400">
              <SearchOutlined className="text-5xl text-green-600 mb-2" />
              <div className="text-xl font-bold text-green-600">Traceability</div>
              <div className="text-sm text-gray-600 mt-2">Search & Track Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300"
              onClick={() => router.push('/production/orders')}
            >
              <ToolOutlined className="text-2xl text-blue-500 mb-2" />
              <Text strong className="text-xs block">Production</Text>
              <Text type="secondary" className="text-xs">Bottle IDs generated</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/quality/inspection')}
            >
              <SafetyOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Quality</Text>
              <Text type="secondary" className="text-xs">Inspection status tracked</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-purple-300"
              onClick={() => router.push('/orders/shipping')}
            >
              <CarOutlined className="text-2xl text-purple-500 mb-2" />
              <Text strong className="text-xs block">Shipping</Text>
              <Text type="secondary" className="text-xs">Shipping details tracked</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300 bg-green-50"
            >
              <SearchOutlined className="text-2xl text-green-600 mb-2" />
              <Text strong className="text-xs block">Traceability</Text>
              <Text type="secondary" className="text-xs">Search any Bottle ID</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Search & Track Module - Use Anytime"
          description="Traceability is available throughout the product lifecycle. Enter a Bottle ID to see: production details, quality inspection status, shipping information, and current location. Use this for recalls, quality verification, compliance, or customer inquiries."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Using Traceability?
        </Title>
        <Paragraph>
          After tracking an item, here are related pages you might need:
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
                <Text type="secondary" className="text-sm">Review quality inspection details for tracked items</Text>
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
            onClick={() => router.push('/orders/shipping')}
          >
            <div className="flex items-center gap-3">
              <CarOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Shipping Schedule</Text>
                <br />
                <Text type="secondary" className="text-sm">Check shipping details for tracked items</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/orders/shipping');
              }}
            >
              Go to Shipping Schedule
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
          message="Before using Traceability, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Items with unique IDs generated during production',
            'Production orders created and executed',
            'Quality inspection data recorded (if applicable)',
            'Shipping schedules created (if items have been shipped)',
            'Material orders linked to items (for material traceability)',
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
          What is Traceability?
        </Title>
        <Paragraph>
          Traceability allows you to track any item through its complete lifecycle from production to delivery. It enables you to:
        </Paragraph>
        <List
          dataSource={[
            'Search for any item using its unique ID',
            'View complete production history (order, station, operator, shift)',
            'Track quality inspection status and results',
            'Monitor shipping status and delivery information',
            'View materials used in production (material traceability)',
            'See the complete lifecycle timeline of an item',
            'Identify production date, shift, and operator',
            'Track shipment date and destination',
            'View current location and status',
            'Export traceability reports for compliance',
            'Print traceability labels',
            'Support recall management and quality investigations',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Step-by-Step Guide */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-green-500" />
          Step-by-Step: Using Traceability
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Enter Item ID',
              description: (
                <div className="space-y-2">
                  <Text>Type the unique ID of the item you want to track in the search box.</Text>
                  <Alert
                    message="ID Format"
                    description="IDs typically follow a format like BOT-YYYYMMDD-SEQ (e.g., BOT-20241108-001). You can also click on example IDs shown below the search box to quickly try a search."
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Click Search',
              description: 'Click the Search button or press Enter to search for the item.',
            },
            {
              title: 'View Traceability Information',
              description: (
                <div className="space-y-2">
                  <Text>Once found, the system displays comprehensive traceability information:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Item details (ID, Product Code, Current Status)',
                      'Production information (Order, Date, Station, Shift, Operator)',
                      'Quality inspection status and results',
                      'Shipping status and shipment details',
                      'Materials used in production',
                      'Complete lifecycle timeline',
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
              title: 'Review Lifecycle Timeline',
              description: 'Scroll down to view the complete lifecycle timeline showing all stages the item has passed through.',
            },
            {
              title: 'View Materials Used',
              description: 'If available, review the Materials Used section to see which material orders were used in producing this item.',
            },
            {
              title: 'Export or Print',
              description: 'Use the action buttons (Print Label, View Reports, Export) to generate traceability documentation.',
            },
          ]}
        />
      </Card>

      {/* Understanding the Information Display */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding the Information Display
        </Title>
        
        <Divider orientation="left">Item Details</Divider>
        <List
          dataSource={[
            {
              field: 'ID',
              description: 'The unique identifier for the item. This is the ID you searched for.',
            },
            {
              field: 'Product Code',
              description: 'The product code of the item being tracked.',
            },
            {
              field: 'Current Status',
              description: (
                <div>
                  <Text>Current location/status of the item. Common statuses:</Text>
                  <br />
                  <Tag color="blue">In Production</Tag> - Item is being produced
                  <br />
                  <Tag color="orange">Quality Check</Tag> - Item is being inspected
                  <br />
                  <Tag color="green">Ready for Shipping</Tag> - Item passed inspection and is ready
                  <br />
                  <Tag color="cyan">In Transit</Tag> - Item has been shipped
                  <br />
                  <Tag color="green">Delivered</Tag> - Item has been delivered
                </div>
              ),
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.field}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Production Information</Divider>
        <List
          dataSource={[
            {
              field: 'Production Order',
              description: 'The production order ID that created this item.',
            },
            {
              field: 'Production Date',
              description: 'Date when the item was produced.',
            },
            {
              field: 'Production Station',
              description: 'The production station/line where the item was produced.',
            },
            {
              field: 'Shift ID',
              description: 'The shift during which the item was produced.',
            },
            {
              field: 'Operator Name',
              description: 'Name of the operator who produced the item.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.field}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Quality Information</Divider>
        <List
          dataSource={[
            {
              field: 'Quality Status',
              description: (
                <div>
                  <Text>Status of quality inspection:</Text>
                  <br />
                  <Tag color="green">PASSED</Tag> - Item passed quality inspection
                  <br />
                  <Tag color="red">FAILED</Tag> - Item failed quality inspection
                  <br />
                  <Tag color="default">PENDING</Tag> - Quality inspection not yet performed
                </div>
              ),
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.field}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />

        <Divider orientation="left">Shipping Information</Divider>
        <List
          dataSource={[
            {
              field: 'Shipping Status',
              description: (
                <div>
                  <Text>Current shipping status:</Text>
                  <br />
                  <Tag color="default">PENDING</Tag> - Not yet shipped
                  <br />
                  <Tag color="blue">SHIPPED</Tag> - Item has been shipped
                  <br />
                  <Tag color="green">DELIVERED</Tag> - Item has been delivered
                </div>
              ),
            },
            {
              field: 'Shipment Date',
              description: 'Date when the item was shipped (if applicable).',
            },
            {
              field: 'Traceability Status',
              description: 'Overall traceability status of the item.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.field}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Lifecycle Timeline */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding the Lifecycle Timeline
        </Title>
        
        <Alert
          message="Visual Lifecycle Tracking"
          description="The timeline shows the complete journey of an item through all stages of production, quality, and shipping."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              stage: 'Production Start',
              icon: <ToolOutlined className="text-green-500" />,
              description: 'Shows when production started, including production order ID, station, operator name, and shift ID.',
              color: 'green',
            },
            {
              stage: 'Quality Inspection',
              icon: <SafetyOutlined className="text-blue-500" />,
              description: (
                <div>
                  <Text>Shows quality inspection details:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Inspection date and time',
                      'Quality inspection ID',
                      'Inspector name',
                      'Pass/Fail status',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                  <Text type="secondary">Only appears if quality inspection has been performed.</Text>
                </div>
              ),
              color: 'blue',
            },
            {
              stage: 'Shipped',
              icon: <CarOutlined className="text-cyan-500" />,
              description: (
                <div>
                  <Text>Shows shipping information:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Shipment date and time',
                      'Shipping schedule ID',
                      'Vehicle number',
                      'Destination',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                  <Text type="secondary">Only appears if item has been shipped.</Text>
                </div>
              ),
              color: 'cyan',
            },
            {
              stage: 'Delivered',
              icon: <CheckCircleOutlined className="text-green-500" />,
              description: 'Shows delivery confirmation with delivery date. Only appears if item has been delivered.',
              color: 'green',
            },
            {
              stage: 'Awaiting Shipment',
              icon: <ClockCircleOutlined className="text-gray-400" />,
              description: 'Shows if item is ready for dispatch but not yet shipped. Only appears if shipping status is pending.',
              color: 'gray',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.icon}
                  <Text strong className="text-green-600">{item.stage}:</Text>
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

      {/* Materials Used */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Materials Used
        </Title>
        
        <Alert
          message="Material Traceability"
          description="The Materials Used section shows which material orders were used in producing this item, enabling full material traceability."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              element: 'Material Order IDs',
              description: 'Displays material order IDs as clickable tags. Each tag represents a material order that contributed to producing this item.',
            },
            {
              element: 'Click to View Details',
              description: 'Click on a material order tag to view details about that material order (navigation can be implemented to Material Orders page).',
            },
            {
              element: 'View Material Orders Button',
              description: 'Click the "View Material Orders" button to navigate to the Material Orders page and see full details of all materials used.',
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

        <Divider />

        <Alert
          message="Material Traceability Benefits"
          description="Material traceability enables you to track which raw materials were used in each item, supporting quality investigations, recalls, and compliance requirements."
          type="success"
          showIcon
        />
      </Card>

      {/* Action Buttons */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Action Buttons
        </Title>
        
        <List
          dataSource={[
            {
              button: 'Print Label',
              description: 'Generate and print a traceability label for the item. Useful for physical labeling and documentation.',
            },
            {
              button: 'View Reports',
              description: 'View detailed traceability reports for the item, including all production, quality, and shipping data.',
            },
            {
              button: 'Export',
              description: 'Export traceability data in various formats (PDF, Excel, CSV) for external use, compliance, or record-keeping.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-green-600">{item.button}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Use Cases */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Common Use Cases
        </Title>
        
        <List
          dataSource={[
            {
              useCase: 'Quality Investigation',
              description: 'When a quality issue is reported, use traceability to identify which production order, operator, shift, and materials were involved.',
            },
            {
              useCase: 'Recall Management',
              description: 'If a recall is needed, traceability helps identify all items from the same production batch, materials, or time period.',
            },
            {
              useCase: 'Customer Inquiry',
              description: 'When a customer asks about their order, use traceability to provide complete information about production and shipping.',
            },
            {
              useCase: 'Compliance Reporting',
              description: 'Generate traceability reports for regulatory compliance, showing complete production and quality history.',
            },
            {
              useCase: 'Material Tracking',
              description: 'Identify which items were produced using specific material batches or lots for material-related investigations.',
            },
            {
              useCase: 'Production Analysis',
              description: 'Analyze production patterns by tracking items from specific shifts, operators, or production stations.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-green-600">{item.useCase}:</Text>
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
          After viewing traceability information, here's what you can do:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Analyze Information</Text>
                  <br />
                  <Text type="secondary">Review production, quality, and shipping details to understand the item's complete history.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Investigate Issues</Text>
                  <br />
                  <Text type="secondary">If issues are found, use traceability data to identify root causes, affected batches, and related items.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Generate Reports</Text>
                  <br />
                  <Text type="secondary">Export traceability reports for compliance, customer communication, or internal documentation.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Take Corrective Action</Text>
                  <br />
                  <Text type="secondary">Based on traceability findings, take appropriate corrective actions (recall, rework, process improvement).</Text>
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
              issue: 'ID not found',
              solution: 'Verify that the ID is correct. Check for typos. Ensure the item was actually produced and has a traceability record. IDs are generated during production, so items must go through production first.',
            },
            {
              issue: 'No timeline events shown',
              solution: 'Timeline events appear as items progress through production, quality inspection, and shipping. If an item is newly produced, only Production Start will appear. Quality and Shipping events appear after those processes are completed.',
            },
            {
              issue: 'Materials Used section empty',
              solution: 'Materials Used is populated when material orders are linked to items during production. If empty, the item may have been produced before material linking was implemented, or material orders were not properly linked.',
            },
            {
              issue: 'Missing production details',
              solution: 'Production details (operator, shift, station) are captured during production. If missing, the production order may not have had these details recorded, or the item was produced before these fields were tracked.',
            },
            {
              issue: 'Quality status shows PENDING',
              solution: 'Quality status is PENDING until a quality inspection is performed. Navigate to Quality Inspection page to perform inspection for this item.',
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
            'Always verify ID format before searching',
            'Use traceability for quality investigations and recalls',
            'Export traceability reports for compliance documentation',
            'Review complete lifecycle timeline to understand item history',
            'Check Materials Used section for material-related issues',
            'Use traceability data to identify patterns and trends',
            'Keep traceability records for regulatory compliance',
            'Train staff on traceability importance and usage',
            'Integrate traceability into quality management processes',
            'Use traceability for customer service inquiries',
            'Regularly audit traceability data completeness',
            'Ensure all production stages record traceability information',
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

