'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, ShoppingOutlined, UserOutlined,
  LoginOutlined, ShoppingCartOutlined, CloseCircleOutlined, CarOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function QualityInspectionTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-red-50 to-rose-50 border-red-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-red-600" />
          <div>
            <Title level={2} className="!mb-0">Quality Inspection - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Quality Inspection module</Text>
          </div>
        </div>
      </Card>

      {/* Complete Manufacturing Workflow - PROMINENT */}
      <Card className="border-2 border-red-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-red-500" />
            Complete Manufacturing Workflow
          </Title>
          <Tag color="red" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Quality Inspection happens <strong>after production</strong> and <strong>before shipping</strong>. 
          This is where you ensure products meet quality standards before they go to customers. Only approved items can be shipped.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-red-50 to-rose-50 rounded-lg border-2 border-red-200">
          <Steps
            direction="vertical"
            size="default"
            items={[
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingCartOutlined className="text-lg" />
                    <span>Customer Orders</span>
                  </div>
                ),
                description: 'Orders come in from customers',
                status: 'finish',
                onClick: () => router.push('/orders/customer-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingOutlined className="text-lg" />
                    <span>Sales Orders</span>
                  </div>
                ),
                description: 'Convert to sales orders and approve',
                status: 'finish',
                onClick: () => router.push('/orders/sales-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ToolOutlined className="text-lg" />
                    <span>Production Orders</span>
                  </div>
                ),
                description: 'Schedule and execute production',
                status: 'finish',
                onClick: () => router.push('/production/orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <LinkOutlined className="text-lg" />
                    <span>Material Orders</span>
                  </div>
                ),
                description: 'Prepare materials for production',
                status: 'finish',
                onClick: () => router.push('/production/material-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-2xl text-red-600" />
                    <span className="text-lg font-bold text-red-600">Quality Inspection</span>
                    <Tag color="red" className="ml-2">CURRENT STEP</Tag>
                  </div>
                ),
                description: 'Inspect produced items for quality - Pass or fail items before shipping',
                status: 'process',
                icon: <CheckCircleOutlined className="text-red-600" />,
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <CarOutlined className="text-lg" />
                    <span>Shipping Schedule</span>
                  </div>
                ),
                description: 'Ship approved items to customers',
                status: 'wait',
                onClick: () => router.push('/orders/shipping'),
                style: { cursor: 'pointer' },
              },
            ]}
          />
        </div>

        <Alert
          message="Step 5 of 6: Quality Inspection"
          description={`Quality Inspection ensures products meet standards before shipping. Inspect items, record defects, and approve or reject batches. Approving the inspection completes the Production Order and makes the shipment eligible for shipping.`}
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          {`What's Next After Quality Inspection?`}
        </Title>
        <Paragraph>
          After inspecting and approving items, the Production Order is completed and the shipment becomes eligible for shipping. Delivery still completes the Sales Order and Customer Order.
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/orders/shipping')}
          >
            <div className="flex items-center gap-3">
              <CarOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Shipping Schedule</Text>
                <br />
                <Text type="secondary" className="text-sm">Ship approved items to customers</Text>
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

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/quality/spc')}
          >
            <div className="flex items-center gap-3">
              <CheckCircleOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">SPC Monitoring</Text>
                <br />
                <Text type="secondary" className="text-sm">Monitor quality trends and statistical process control</Text>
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
          message="Before creating a Quality Inspection, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'At least one Production Order in Quality Check, In Progress, or Completed status',
            'Produced items ready for inspection',
            'Bottle IDs generated (if tracking individual bottles)',
            'Quality standards and acceptance criteria defined',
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
          What is Quality Inspection?
        </Title>
        <Paragraph>
          The Quality Inspection module ensures product quality before shipping. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Record quality inspections for production orders',
            'Track inspected, passed, and failed quantities',
            'Calculate pass rates automatically',
            'Document specific defects (visual, dimension, weight, cap, label, etc.)',
            'Perform bottle-specific tests (cap tightness, ball count, ball color match, leak test)',
            'Link inspections to specific bottle IDs for traceability',
            'Approve or reject items for shipping',
            'Track inspection results and rejection reasons',
            'Monitor quality trends through pass rate statistics',
            'Set disposition (accept, conditional accept, reject)',
            'Generate quality reports for analysis',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-red-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Step-by-Step Guide */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-red-500" />
          Step-by-Step: Creating a Quality Inspection
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "New Inspection"',
              description: 'Click the blue "New Inspection" button in the top-right corner of the page.',
            },
            {
              title: 'Select Production Order',
              description: (
                <div>
                  <Text>Choose a Production Order from the dropdown. Only orders in Quality Check, In Progress, or Completed status are shown.</Text>
                  <Alert
                    message="Auto-Fill Feature"
                    description={`When you select a Production Order, the Inspected Quantity is auto-filled with the Production Order's Produced Quantity.`}
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Enter Inspection Details',
              description: (
                <div className="space-y-2">
                  <Text strong>Inspection Date:</Text> Date and time of inspection (defaults to current date/time)
                  <br />
                  <Text strong>Inspector:</Text> Name of the inspector (auto-filled with your name)
                  <br />
                  <Text strong>Bottle ID (Optional):</Text> Specific bottle ID if tracking individual bottles
                </div>
              ),
            },
            {
              title: 'Enter Quantities',
              description: (
                <div className="space-y-2">
                  <Text strong>Inspected Quantity:</Text> Total number of items inspected (auto-filled from Production Order)
                  <br />
                  <Text strong>Passed:</Text> Number of items that passed inspection
                  <br />
                  <Text strong>Failed:</Text> Auto-calculated as Inspected - Passed
                  <br />
                  <Text strong>Pass Rate:</Text> Auto-calculated as (Passed / Inspected) × 100%
                </div>
              ),
            },
            {
              title: 'Record Bottle-Specific Tests (Optional)',
              description: (
                <div className="space-y-2">
                  <Text>For bottle products, record specific tests:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Cap Tightness: Test result (e.g., OK, Loose, Too Tight)',
                      'Ball Count: Number of balls in the bottle',
                      'Ball Color Match: Checkbox if ball color matches specification',
                      'Leak Test: Test result (e.g., Pass, Fail, Not Tested)',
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
              title: 'Record Defect Breakdown',
              description: (
                <div className="space-y-2">
                  <Text>If items failed, break down defects by category:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Visual Defects: Number of items with visual issues',
                      'Dimension Issues: Items with dimension problems',
                      'Weight Deviation: Items with weight issues',
                      'Cap Defects: Items with cap problems',
                      'Label Issues: Items with labeling problems',
                      'Other Defects: Other types of defects (with description)',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                  <Alert
                    message="Validation"
                    description={`Total defect breakdown must equal Failed Quantity. The system validates this before saving.`}
                    type="warning"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Set Inspection Result',
              description: (
                <div className="space-y-2">
                  <Text>Enter overall inspection result and details:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Inspection Result: Overall result description',
                      'Rejection Reason: Reason for rejection (if applicable)',
                      'Remarks: Additional notes or observations',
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
              title: 'Set Disposition and Approval',
              description: (
                <div className="space-y-2">
                  <Text>Choose the final disposition:</Text>
                  <Tag color="green">ACCEPT</Tag> - Items meet quality standards
                  <br />
                  <Tag color="orange">CONDITIONAL ACCEPT</Tag> - Items accepted with conditions
                  <br />
                  <Tag color="red">REJECT</Tag> - Items do not meet quality standards
                  <br />
                  <Text strong>Approved for Shipping:</Text> Checkbox to approve items for shipping
                </div>
              ),
            },
            {
              title: 'Save Inspection',
              description: (
                <div className="space-y-2">
                  <Text>Click "Save Inspection" to save. The system will:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Validate defect breakdown matches failed quantity',
                      'Warn if pass rate is below 85%',
                      'Save inspection record',
                      'Update quality statistics',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <CheckCircleOutlined className="text-green-500 mr-2" />
                        {item}
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Auto-Calculations */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Automatic Calculations
        </Title>
        
        <Alert
          message="Real-Time Calculations"
          description={`The system automatically calculates key metrics as you enter data.`}
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              metric: 'Failed Quantity',
              calculation: 'Failed = Inspected Quantity - Passed Quantity',
              description: 'Automatically calculated and updated in real-time as you change Passed quantity.',
            },
            {
              metric: 'Pass Rate',
              calculation: 'Pass Rate = (Passed / Inspected) × 100%',
              description: 'Automatically calculated and displayed as a percentage. Color-coded based on performance.',
            },
            {
              metric: 'Total Defects',
              calculation: 'Sum of all defect categories (Visual + Dimension + Weight + Cap + Label + Other)',
              description: 'Automatically calculated. Must equal Failed Quantity for validation.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">{item.metric}:</Text>
                <br />
                <Text type="secondary">Calculation: {item.calculation}</Text>
                <br />
                <Text type="secondary">Description: {item.description}</Text>
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Pass Rate Thresholds */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Understanding Pass Rate Thresholds
        </Title>
        
        <Alert
          message="Quality Standards"
          description={`The system uses color-coded pass rates to indicate quality performance levels.`}
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              range: '≥ 95%',
              color: 'green',
              status: 'Excellent',
              icon: <CheckCircleOutlined />,
              description: 'Outstanding quality. All items meet or exceed standards.',
            },
            {
              range: '90% - 94.99%',
              color: 'green',
              status: 'Good',
              icon: <CheckCircleOutlined />,
              description: 'Good quality. Minor improvements may be needed.',
            },
            {
              range: '85% - 89.99%',
              color: 'orange',
              status: 'Warning',
              icon: <WarningOutlined />,
              description: 'Below target. Review quality processes. System will warn before saving.',
            },
            {
              range: '< 85%',
              color: 'red',
              status: 'Critical',
              icon: <CloseCircleOutlined />,
              description: 'Critical quality issue. Immediate action required. System requires confirmation before saving.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space>
                <Tag color={item.color} icon={item.icon}>
                  {item.status}
                </Tag>
                <div>
                  <Text strong>{item.range}:</Text> {item.description}
                </div>
              </Space>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Low Pass Rate Warning"
          description={`If pass rate is below 85%, the system will show a confirmation dialog before saving. This helps prevent accidental submission of low-quality batches.`}
          type="warning"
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
              card: 'Total Inspections',
              description: 'Total number of quality inspections recorded in the system.',
            },
            {
              card: 'Average Pass Rate',
              description: (
                <div>
                  <Text>Average pass rate across all inspections. Color-coded:</Text>
                  <br />
                  <Tag color="green">Green</Tag> if ≥ 90%
                  <br />
                  <Tag color="orange">Orange</Tag> if {'<'} 90%
                </div>
              ),
            },
            {
              card: 'Total Passed',
              description: 'Total number of items that passed inspection across all inspections.',
            },
            {
              card: 'Total Failed',
              description: 'Total number of items that failed inspection across all inspections.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">{item.card}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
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
              field: 'Production Order',
              description: 'Select the production order being inspected. Only orders in Quality Check, In Progress, or Completed status are available.',
            },
            {
              field: 'Inspection Date',
              description: 'Date and time when the inspection was performed. Defaults to current date/time.',
            },
            {
              field: 'Inspector',
              description: 'Name of the person performing the inspection. Auto-filled with your name.',
            },
            {
              field: 'Inspected Quantity',
              description: 'Total number of items inspected. Auto-filled from Production Order produced quantity.',
            },
            {
              field: 'Passed',
              description: 'Number of items that passed inspection. Failed quantity and pass rate are auto-calculated.',
            },
            {
              field: 'Disposition',
              description: 'Final decision: Accept, Conditional Accept, or Reject.',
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
              field: 'Bottle ID',
              description: 'Specific bottle ID if tracking individual bottles. Use AutoComplete to select from traceability records.',
            },
            {
              field: 'Cap Tightness',
              description: 'Result of cap tightness test (e.g., OK, Loose, Too Tight).',
            },
            {
              field: 'Ball Count',
              description: 'Number of balls in the bottle (for bottle products).',
            },
            {
              field: 'Ball Color Match',
              description: 'Checkbox indicating if ball color matches specification.',
            },
            {
              field: 'Leak Test',
              description: 'Result of leak test (e.g., Pass, Fail, Not Tested).',
            },
            {
              field: 'Visual Defects',
              description: 'Number of items with visual defects (scratches, discoloration, etc.).',
            },
            {
              field: 'Visual Defects Text',
              description: 'Detailed description of visual defects.',
            },
            {
              field: 'Dimension Issues',
              description: 'Number of items with dimension problems.',
            },
            {
              field: 'Weight Deviation',
              description: 'Number of items with weight deviations from specification.',
            },
            {
              field: 'Cap Defects',
              description: 'Number of items with cap-related defects.',
            },
            {
              field: 'Label Issues',
              description: 'Number of items with labeling problems.',
            },
            {
              field: 'Other Defects',
              description: 'Number of items with other types of defects.',
            },
            {
              field: 'Other Description',
              description: 'Description of other defects.',
            },
            {
              field: 'Inspection Result',
              description: 'Overall inspection result description.',
            },
            {
              field: 'Rejection Reason',
              description: 'Reason for rejection if items are rejected.',
            },
            {
              field: 'Approved for Shipping',
              description: 'Checkbox to approve items for shipping after passing inspection.',
            },
            {
              field: 'Remarks',
              description: 'Additional notes, observations, or comments about the inspection.',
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

      {/* Defect Breakdown Validation */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Defect Breakdown Validation
        </Title>
        
        <Alert
          message="Validation Rule"
          description={`The total defect breakdown must equal the Failed Quantity.`}
          type="warning"
          showIcon
          className="mb-4"
        />

        <Paragraph>
          <Text strong>Formula:</Text>
        </Paragraph>
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <Text code className="text-lg">
            Total Defects = Visual + Dimension + Weight + Cap + Label + Other
          </Text>
          <br />
          <Text code className="text-lg">
            Total Defects must equal Failed Quantity
          </Text>
        </div>

        <Paragraph>
          <Text strong>Example:</Text>
        </Paragraph>
        <List
          dataSource={[
            'Inspected: 100 items',
            'Passed: 85 items',
            'Failed: 15 items (auto-calculated)',
            'Defect Breakdown:',
            '  • Visual Defects: 5',
            '  • Dimension Issues: 3',
            '  • Weight Deviation: 2',
            '  • Cap Defects: 2',
            '  • Label Issues: 2',
            '  • Other Defects: 1',
            '  • Total: 15 (matches Failed Quantity) ✓',
          ]}
          renderItem={(item) => (
            <List.Item>
              <Text type="secondary">{item}</Text>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="What Happens if Breakdown Doesn't Match?"
          description={`If the total defect breakdown doesn't equal Failed Quantity, the system will show an error and prevent saving until the numbers match.`}
          type="error"
          showIcon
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
              column: 'QC ID',
              description: 'Unique quality inspection identifier (e.g., QC-001, QC-002).',
            },
            {
              column: 'PO ID',
              description: 'Production Order ID that was inspected.',
            },
            {
              column: 'Inspector',
              description: 'Name of the inspector who performed the inspection.',
            },
            {
              column: 'Inspected',
              description: 'Total number of items inspected. Sortable column.',
            },
            {
              column: 'Passed',
              description: 'Number of items that passed inspection. Displayed in green.',
            },
            {
              column: 'Failed',
              description: 'Number of items that failed inspection. Displayed in red.',
            },
            {
              column: 'Pass Rate',
              description: (
                <div>
                  <Text>Pass rate percentage with status tag:</Text>
                  <br />
                  <Tag color="green">Green</Tag> Excellent (≥95%) or Good (≥90%)
                  <br />
                  <Tag color="orange">Orange</Tag> Warning (85-89.99%)
                  <br />
                  <Tag color="red">Red</Tag> Critical ({'<'}85%)
                  <br />
                  <Text type="secondary">Sortable column.</Text>
                </div>
              ),
            },
            {
              column: 'Date',
              description: 'Date and time of inspection. Sortable column.',
            },
            {
              column: 'Disposition',
              description: 'Final decision: ACCEPT (green), CONDITIONAL ACCEPT (orange), or REJECT (red).',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-red-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Disposition Types */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Disposition Types
        </Title>
        
        <List
          dataSource={[
            {
              disposition: 'Accept',
              tag: <Tag color="green">ACCEPT</Tag>,
              description: 'Items meet all quality standards and are approved for use/shipping.',
              action: 'Items can proceed to shipping or next production stage.',
            },
            {
              disposition: 'Conditional Accept',
              tag: <Tag color="orange">CONDITIONAL ACCEPT</Tag>,
              description: 'Items are accepted but with certain conditions or minor issues that need attention.',
              action: 'Items can proceed but may require additional monitoring or corrections.',
            },
            {
              disposition: 'Reject',
              tag: <Tag color="red">REJECT</Tag>,
              description: 'Items do not meet quality standards and should not be used or shipped.',
              action: 'Items should be quarantined, reworked, or scrapped. Rejection reason should be documented.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  {item.tag}
                  <Text strong className="text-red-600">{item.disposition}:</Text>
                </Space>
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
          <ArrowRightOutlined className="mr-2 text-red-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          {`After completing a Quality Inspection, here's what typically happens:`}
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Inspection Recorded</Text>
                  <br />
                  <Text type="secondary">Quality inspection is saved with all details and statistics.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Items Approved for Shipping</Text>
                  <br />
                  <Text type="secondary">If Approved for Shipping is checked, items are ready for shipping schedule.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Quality Reports Updated</Text>
                  <br />
                  <Text type="secondary">Pass rate statistics and quality metrics are updated in summary cards.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Shipping Schedule</Text>
                  <br />
                  <Text type="secondary">Approved items can be added to shipping schedules for dispatch.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Text strong>Rejected Items</Text>
                  <br />
                  <Text type="secondary">Rejected items should be quarantined, reworked, or scrapped based on rejection reason.</Text>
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
              issue: 'No Production Orders in dropdown',
              solution: 'Ensure you have Production Orders in Quality Check, In Progress, or Completed status. Only these statuses appear in the dropdown.',
            },
            {
              issue: 'Defect breakdown validation error',
              solution: 'Ensure the sum of all defect categories (Visual + Dimension + Weight + Cap + Label + Other) equals the Failed Quantity. Adjust defect counts to match.',
            },
            {
              issue: 'Low pass rate warning',
              solution: 'If pass rate is below 85%, the system requires confirmation. Review your inspection data. If correct, confirm to proceed. If incorrect, adjust Passed quantity.',
            },
            {
              issue: 'Bottle ID not found',
              solution: 'Bottle IDs must be generated during production. Check Traceability module to see available bottle IDs, or leave blank if not tracking individual bottles.',
            },
            {
              issue: 'Pass rate not calculating',
              solution: 'Ensure both Inspected Quantity and Passed are entered. Pass rate is calculated as (Passed / Inspected) × 100%.',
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
            'Inspect items immediately after production completion',
            'Record all defects accurately in the breakdown',
            'Ensure defect breakdown totals match failed quantity',
            'Document rejection reasons clearly for rejected items',
            'Use bottle-specific tests for bottle products (cap tightness, ball count, leak test)',
            'Link inspections to bottle IDs for full traceability',
            'Review pass rate trends regularly to identify quality issues',
            'Set Approved for Shipping only for items that truly meet standards',
            'Use remarks field to document any special observations',
            'Investigate and address root causes when pass rate falls below 90%',
            'Maintain consistent inspection standards across all inspectors',
            'Review quality statistics regularly to monitor trends',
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

