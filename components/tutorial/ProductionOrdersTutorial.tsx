'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, ShoppingOutlined, UserOutlined,
  LoginOutlined, ShoppingCartOutlined, PlayCircleOutlined,
  ClockCircleOutlined, CarOutlined, PauseCircleOutlined,
  CheckOutlined, CloseCircleOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function ProductionOrdersTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-green-600" />
          <div>
            <Title level={2} className="!mb-0">Production Orders - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Production Orders module</Text>
          </div>
        </div>
      </Card>

      {/* Complete Manufacturing Workflow - PROMINENT */}
      <Card className="border-2 border-green-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-green-500" />
            Complete Manufacturing Workflow
          </Title>
          <Tag color="green" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Production Orders schedule what you'll manufacture. They're created automatically when you release Sales Orders, 
          or you can create them manually. Production Orders trigger Material Orders automatically.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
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
                    <ToolOutlined className="text-2xl text-green-600" />
                    <span className="text-lg font-bold text-green-600">Production Orders</span>
                    <Tag color="green" className="ml-2">CURRENT STEP</Tag>
                  </div>
                ),
                description: 'Schedule production - Auto-created when Sales Order is released, or create manually',
                status: 'process',
                icon: <ToolOutlined className="text-green-600" />,
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <LinkOutlined className="text-lg" />
                    <span>Material Orders</span>
                  </div>
                ),
                description: 'Auto-generated from BOM based on production orders',
                status: 'wait',
                onClick: () => router.push('/production/material-orders'),
                style: { cursor: 'pointer' },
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
                onClick: () => router.push('/quality/inspection'),
                style: { cursor: 'pointer' },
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
                onClick: () => router.push('/orders/shipping'),
                style: { cursor: 'pointer' },
              },
            ]}
          />
        </div>

        <Alert
          message="Step 3 of 6: Production Orders"
          description="Production Orders schedule what you'll manufacture. When you release a Sales Order, Production Orders are automatically created. Material Orders are also auto-generated based on the product's BOM."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Production Orders?
        </Title>
        <Paragraph>
          After creating Production Orders, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/production/material-orders')}
          >
            <div className="flex items-center gap-3">
              <LinkOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Material Orders</Text>
                <br />
                <Text type="secondary" className="text-sm">Auto-generated from BOM - Check material availability</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/production/material-orders');
              }}
            >
              Go to Material Orders
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/production/operations')}
          >
            <div className="flex items-center gap-3">
              <ClockCircleOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Operations</Text>
                <br />
                <Text type="secondary" className="text-sm">Track individual operations during production</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/production/operations');
              }}
            >
              Go to Operations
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
          message="Before creating a Production Order, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'At least one approved Sales Order (status: approved or released)',
            'Products configured in the Products module',
            'BOM (Bill of Materials) configured for the product',
            'Inventory materials available (for production to proceed)',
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
          What is Production Orders?
        </Title>
        <Paragraph>
          The Production Orders module is the heart of your manufacturing process. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Convert approved Sales Orders into actionable production plans',
            'Schedule production runs with specific timelines and quantities',
            'Track production progress in real-time (produced vs. planned quantities)',
            'Assign production to specific lines, shifts, and operators',
            'Monitor cycle times (TACT time vs. Actual cycle time)',
            'Automatically generate Material Orders based on BOM requirements',
            'Block production if raw materials are insufficient',
            'Manage production status through the complete lifecycle',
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
          <PlayCircleOutlined className="mr-2 text-green-500" />
          Step-by-Step: Creating a Production Order
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "New Production Order"',
              description: 'Click the blue "New Production Order" button in the top-right corner of the page.',
            },
            {
              title: 'Select Sales Order',
              description: (
                <div>
                  <Text>Choose a Sales Order from the dropdown. Only sales orders with remaining quantity available for production can be selected.</Text>
                  <Alert
                    message="Allocation Rule"
                    description="When you select a Sales Order, the system automatically fills the Product Code and the remaining unallocated quantity. One Sales Order can be split into multiple Production Orders, but the total allocated quantity can never exceed the Sales Order quantity."
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Verify Product',
              description: 'The Product field is auto-filled but can be changed if needed. Select the product you want to produce.',
            },
            {
              title: 'Set Production Details',
              description: (
                <div className="space-y-2">
                  <Text strong>Planned Quantity:</Text> The quantity to produce for this Production Order. It is auto-filled from the remaining Sales Order quantity and cannot exceed what is still available.
                  <br />
                  <Text strong>Production Line:</Text> Production lines are managed centrally from Station Mapping module (not set at order level)
                  <br />
                  <Text strong>Production Schedule:</Text> Select start and end dates/times for production
                </div>
              ),
            },
            {
              title: 'Configure Production Parameters',
              description: (
                <div className="space-y-2">
                  <Text strong>TACT Time:</Text> Standard cycle time per unit in minutes (e.g., 0.5 minutes = 30 seconds per unit)
                  <br />
                  <Text strong>Priority:</Text> Set priority as Low, Normal, or High
                  <br />
                  <Text strong>Shift ID (Required):</Text> Select from static shifts: Shift A (06:00-14:00), Shift B (14:00-22:00), or Shift C (22:00-06:00)
                  <br />
                  <Text strong>Operator Name (Optional):</Text> Enter the operator's name who will handle production
                </div>
              ),
            },
            {
              title: 'Add Notes (Optional)',
              description: 'Add any production notes, special instructions, or remarks.',
            },
            {
              title: 'Create Production Order',
              description: 'Click "Create Production Order" to save. The system will automatically generate Material Orders based on the BOM.',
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
              field: 'Sales Order',
              description: 'Select a sales order that still has remaining quantity available for production allocation.',
            },
            {
              field: 'Product',
              description: 'Product code to produce. Auto-filled from selected sales order but can be changed.',
            },
            {
              field: 'Planned Quantity',
              description: 'Total quantity to produce in this Production Order. Auto-calculated from the remaining Sales Order quantity and limited so total Production Orders never exceed the Sales Order quantity.',
            },
            {
              field: 'Production Line',
              description: 'Production lines are managed centrally from Station Mapping module (not set at order level).',
            },
            {
              field: 'Production Schedule',
              description: 'Start and end date/time for production. Use the date range picker.',
            },
            {
              field: 'TACT Time',
              description: 'Standard cycle time per unit in seconds. This is the expected time to produce one unit.',
            },
            {
              field: 'Priority',
              description: 'Set production priority: Low, Normal, or High. Default is Normal.',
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
              field: 'Shift ID',
              description: 'Identifier for the production shift (e.g., SHIFT-A, SHIFT-B, Morning, Night).',
            },
            {
              field: 'Operator Name',
              description: 'Name of the operator responsible for this production run.',
            },
            {
              field: 'Production Notes',
              description: 'Any special instructions, notes, or remarks for the production team.',
            },
            {
              field: 'Actual Cycle Time',
              description: 'Measured cycle time during production (only visible when editing). Enter the actual time taken per unit in seconds.',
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

      <Card className="border-2 border-emerald-200 bg-emerald-50">
        <Title level={3}>
          <LinkOutlined className="mr-2 text-emerald-600" />
          Split Production Rule
        </Title>
        <Paragraph>
          A single Sales Order can be split into multiple Production Orders when you want to manufacture in batches or across different schedules.
        </Paragraph>
        <List
          dataSource={[
            'You can create more than one Production Order from the same Sales Order.',
            'The system tracks already allocated quantity from existing Production Orders.',
            'Only the remaining Sales Order quantity is available for the next Production Order.',
            'If the remaining quantity becomes zero, that Sales Order is disabled in the Production Order dropdown.',
            'Cancelled Production Orders free their quantity again because cancelled orders do not count toward active allocation.',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-emerald-600 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Status Workflow */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-blue-500" />
          Production Order Status Workflow
        </Title>
        <Paragraph>
          Production Orders follow a specific status workflow. Understanding each status helps you track progress:
        </Paragraph>

        <Timeline
          items={[
            {
              color: 'gray',
              children: (
                <div>
                  <Tag color="default">DRAFT</Tag>
                  <Text className="ml-2">Initial state when created. Can be edited, and Tenant Admin or Super Admin can delete it.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Tag color="blue">SCHEDULED</Tag>
                  <Text className="ml-2">Production is scheduled and ready to start. Material orders are generated.</Text>
                </div>
              ),
            },
            {
              color: 'processing',
              children: (
                <div>
                  <Tag color="processing">IN PROGRESS</Tag>
                  <Text className="ml-2">Production has started. Track produced quantities and update progress.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Tag color="warning">QUALITY CHECK</Tag>
                  <Text className="ml-2">Production completed, awaiting quality inspection. Use "Complete Production" to review quality inspection summary and mark as completed.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Tag color="success">COMPLETED</Tag>
                  <Text className="ml-2">Production and quality checks are complete. Ready for shipping.</Text>
                </div>
              ),
            },
            {
              color: 'red',
              children: (
                <div>
                  <Tag color="error">CANCELLED</Tag>
                  <Text className="ml-2">Production order was cancelled. Cannot be restarted.</Text>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Auto-Generation Logic */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Auto-Generation Features
        </Title>
        
        <Alert
          message="Material Orders Auto-Generation"
          description="When you create a Production Order, the system automatically:"
          type="success"
          showIcon
          className="mb-4"
        />
        <List
          dataSource={[
            'Looks up the BOM (Bill of Materials) for the selected product',
            'Calculates required raw material quantities based on planned production quantity',
            'Creates Material Orders for each required material',
            'Checks inventory availability and flags shortages',
            'Links Material Orders to the Production Order',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Production Blocking"
          description="If raw materials are insufficient, production will be blocked when you try to start it (change status to IN PROGRESS)."
          type="warning"
          showIcon
          className="mb-4"
        />
        <Paragraph>
          The system checks material availability before allowing production to start. If shortages are detected:
        </Paragraph>
        <List
          dataSource={[
            'Production status cannot be changed to IN PROGRESS',
            'Material Orders are marked with shortage flags',
            'You must resolve material shortages first (issue materials or create purchase orders)',
          ]}
          renderItem={(item) => (
            <List.Item>
              <WarningOutlined className="text-orange-500 mr-2" />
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
              column: 'PO ID',
              description: 'Unique production order identifier (e.g., PO-001, PO-002).',
            },
            {
              column: 'Sales Order',
              description: 'The sales order ID that this production order is based on.',
            },
            {
              column: 'Product',
              description: 'Product name and code being produced.',
            },
            {
              column: 'Progress',
              description: 'Visual progress bar showing produced quantity vs. planned quantity (e.g., 450/500 = 90%).',
            },
            {
              column: 'Line',
              description: 'Production line where production is scheduled (Line 1, 2, 3, or 4).',
            },
            {
              column: 'Start Date / End Date',
              description: 'Scheduled start and end dates for production.',
            },
            {
              column: 'Status',
              description: 'Current status of the production order (Draft, Scheduled, In Progress, etc.).',
            },
            {
              column: 'Shift ID',
              description: 'Shift identifier assigned to this production order (if provided).',
            },
            {
              column: 'Operator',
              description: 'Operator name assigned to this production order (if provided).',
            },
            {
              column: 'Actual Cycle Time',
              description: 'Measured cycle time per unit in seconds (if recorded during production).',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-blue-600">{item.column}:</Text> {item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Actions */}
      <Card>
        <Title level={3}>
          <ToolOutlined className="mr-2 text-blue-500" />
          Available Actions
        </Title>
        
        <List
          dataSource={[
            {
              action: 'View Details',
              description: 'View production order details (read-only). Available for all statuses.',
              icon: <InfoCircleOutlined className="text-blue-500" />,
            },
            {
              action: 'Edit Order',
              description: 'Edit production order details. Only available for Draft, Scheduled, In Progress, or Quality Check status.',
              icon: <FileTextOutlined className="text-blue-500" />,
            },
            {
              action: 'Start Production',
              description: 'Change status from Scheduled to In Progress. Only available for Scheduled orders. Checks material availability first.',
              icon: <PlayCircleOutlined className="text-green-500" />,
            },
            {
              action: 'Pause Production',
              description: 'Change status from In Progress back to Scheduled. Only available for In Progress orders.',
              icon: <PauseCircleOutlined className="text-orange-500" />,
            },
            {
              action: 'Move to Quality Check',
              description: 'Move production from In Progress to Quality Check status. Use when production is finished and ready for quality inspection.',
              icon: <CheckOutlined className="text-blue-500" />,
            },
            {
              action: 'Complete Production',
              description: 'Mark production as completed. Only available for Quality Check status. Shows quality inspection summary with pass/fail rates, disposition, and defect breakdown before completion.',
              icon: <CheckCircleOutlined className="text-green-500" />,
            },
            {
              action: 'Cancel Order',
              description: 'Cancel the production order. Available for Draft, Scheduled, or In Progress status. Cannot be undone.',
              icon: <CloseCircleOutlined className="text-red-500" />,
            },
            {
              action: 'Delete Order',
              description: 'Delete production order. Only Tenant Admin or Super Admin can do this, and it is only available for Draft or Scheduled status (not in progress or completed).',
              icon: <WarningOutlined className="text-red-500" />,
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div className="flex items-start gap-3">
                {item.icon}
                <div>
                  <Text strong className="text-green-600">{item.action}:</Text> {item.description}
                </div>
              </div>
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
          After creating a Production Order, here's what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Material Orders Created</Text>
                  <br />
                  <Text type="secondary">System auto-generates material orders based on BOM. Check Material Orders page.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Issue Materials</Text>
                  <br />
                  <Text type="secondary">Issue materials from inventory when ready to start production.</Text>
                </div>
              ),
            },
            {
              color: 'processing',
              children: (
                <div>
                  <Text strong>Start Production</Text>
                  <br />
                  <Text type="secondary">Change status to IN PROGRESS and begin manufacturing.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Update Progress</Text>
                  <br />
                  <Text type="secondary">Update produced quantities, good count, and reject count as production progresses.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Move to Quality Check</Text>
                  <br />
                  <Text type="secondary">Use "Move to Quality Check" action when production is finished. Status changes to QUALITY CHECK.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Quality Inspection</Text>
                  <br />
                  <Text type="secondary">Perform quality inspections on produced items.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Complete Production</Text>
                  <br />
                  <Text type="secondary">Use "Complete Production" action after quality passes. Review quality inspection summary (pass rates, disposition, defects) before confirming. Status changes to COMPLETED. Items are ready for shipping.</Text>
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
              issue: 'No Sales Orders in dropdown',
              solution: 'Ensure you have eligible Sales Orders with remaining unallocated quantity. If a Sales Order is fully allocated to existing Production Orders, it will be disabled or unavailable for new allocation.',
            },
            {
              issue: 'Cannot start production (status change blocked)',
              solution: 'Check Material Orders for shortages. Production is blocked if raw materials are insufficient. Issue materials or create purchase orders first.',
            },
            {
              issue: 'How to move production to quality check?',
              solution: 'When production is finished (status: In Progress), use the "Move to Quality Check" action from the three dots menu. This changes status to Quality Check.',
            },
            {
              issue: 'How to complete production?',
              solution: 'After quality inspection passes (status: Quality Check), use the "Complete Production" action from the three dots menu. A modal will show quality inspection summary with pass/fail rates, disposition, and defect breakdown. Review the data and confirm to change status to Completed.',
            },
            {
              issue: 'What if no quality inspections exist?',
              solution: 'The completion modal will show a warning if no inspections are found. You can still complete production, but it\'s recommended to create quality inspections first from the Quality → Quality Inspection page for proper traceability.',
            },
            {
              issue: 'How to cancel a production order?',
              solution: 'Use the "Cancel Order" action from the three dots menu. Available for Draft, Scheduled, or In Progress orders. Cannot cancel Completed or Quality Check orders.',
            },
            {
              issue: 'Material Orders not generated',
              solution: 'Ensure BOM is configured for the selected product. Go to Products page and configure BOM.',
            },
            {
              issue: 'Cannot edit production order',
              solution: 'Only Draft, Scheduled, or Quality Check orders can be edited. In Progress or Completed orders cannot be edited.',
            },
            {
              issue: 'Progress bar not updating',
              solution: 'Edit the production order and update the Produced Quantity, Good Count, and Reject Count fields.',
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
            'Always verify material availability before starting production',
            'Set realistic TACT times based on historical data',
            'Assign Shift ID and Operator Name for better traceability',
            'Update Actual Cycle Time during production for performance analysis',
            'Add production notes for special instructions or deviations',
            'Monitor progress regularly and update produced quantities',
            'Complete quality checks before marking as Completed',
            'Use priority levels to manage production queue effectively',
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

