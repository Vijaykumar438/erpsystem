'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, LoginOutlined, ShoppingCartOutlined,
  ClockCircleOutlined, SafetyOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function PreventiveMaintenanceTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-orange-600" />
          <div>
            <Title level={2} className="!mb-0">Preventive Maintenance - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to scheduling and managing equipment maintenance</Text>
          </div>
        </div>
      </Card>

      {/* Maintenance: Equipment Support Module - PROMINENT */}
      <Card className="border-2 border-orange-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-orange-500" />
            Preventive Maintenance: Equipment Support
          </Title>
          <Tag color="orange" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Preventive Maintenance ensures your equipment stays in good condition. Schedule maintenance to <strong>prevent breakdowns</strong> 
          that would disrupt production. When maintenance is active, production is blocked until it's complete. 
          This directly affects OEE Availability.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg border-2 border-orange-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-orange-400">
              <SafetyOutlined className="text-5xl text-orange-600 mb-2" />
              <div className="text-xl font-bold text-orange-600">Preventive Maintenance</div>
              <div className="text-sm text-gray-600 mt-2">Equipment Support Module</div>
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
              <Text type="secondary" className="text-xs">Maintenance blocks production</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-orange-300 bg-orange-50"
            >
              <SafetyOutlined className="text-2xl text-orange-600 mb-2" />
              <Text strong className="text-xs block">Maintenance</Text>
              <Text type="secondary" className="text-xs">Schedule and track equipment maintenance</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/quality/oee')}
            >
              <ClockCircleOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">OEE Dashboard</Text>
              <Text type="secondary" className="text-xs">Maintenance affects Availability</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Equipment Support Module"
          description="Schedule preventive maintenance to avoid equipment breakdowns. When maintenance is active, production is blocked. Maintenance affects OEE Availability - well-maintained equipment has higher availability. Plan maintenance around production schedules to minimize disruption."
          type="warning"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Scheduling Maintenance?
        </Title>
        <Paragraph>
          After scheduling maintenance, here are your next steps:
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
                <Text type="secondary" className="text-sm">Plan production around maintenance schedules</Text>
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
            onClick={() => router.push('/quality/oee')}
          >
            <div className="flex items-center gap-3">
              <ClockCircleOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">OEE Dashboard</Text>
                <br />
                <Text type="secondary" className="text-sm">Monitor how maintenance affects equipment availability</Text>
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
          message="Before scheduling maintenance, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Equipment identified and registered in the system',
            'Maintenance schedules and intervals defined',
            'Technicians assigned and available',
            'Production schedules reviewed to minimize impact',
            'Maintenance procedures and checklists prepared',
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
          What is Preventive Maintenance?
        </Title>
        <Paragraph>
          Preventive Maintenance helps you schedule, track, and manage equipment maintenance to ensure optimal equipment performance and minimize downtime. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Schedule preventive maintenance activities',
            'Track maintenance history and records',
            'Manage maintenance types (Preventive, Corrective, Predictive)',
            'Assign technicians to maintenance tasks',
            'Monitor maintenance status (Scheduled, In Progress, Completed, Cancelled)',
            'Track planned vs. actual maintenance dates',
            'Calculate maintenance duration and end dates',
            'View active maintenance alerts',
            'Block production during maintenance (if needed)',
            'Generate maintenance reports',
            'Ensure equipment availability for production',
            'Support compliance and safety requirements',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-orange-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Maintenance Types */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Maintenance Types
        </Title>
        
        <List
          dataSource={[
            {
              type: 'Preventive',
              description: 'Scheduled maintenance performed at regular intervals to prevent equipment failure. Examples: lubrication, cleaning, parts replacement, inspections.',
              frequency: 'Regular intervals (daily, weekly, monthly, etc.)',
              purpose: 'Prevent breakdowns and extend equipment life',
            },
            {
              type: 'Corrective',
              description: 'Maintenance performed to fix equipment that has already failed or is showing signs of failure. Examples: repairs, part replacements, troubleshooting.',
              frequency: 'As needed when issues are detected',
              purpose: 'Restore equipment to working condition',
            },
            {
              type: 'Predictive',
              description: 'Maintenance based on condition monitoring and data analysis to predict when maintenance will be needed. Examples: vibration analysis, thermal imaging, oil analysis.',
              frequency: 'Based on condition indicators',
              purpose: 'Optimize maintenance timing and reduce unnecessary maintenance',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color="blue">
                    <Text strong>{item.type.toUpperCase()}</Text>
                  </Tag>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Frequency: {item.frequency}</Text>
                <Text type="secondary">Purpose: {item.purpose}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Maintenance Status */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding Maintenance Status
        </Title>
        
        <List
          dataSource={[
            {
              status: 'Scheduled',
              color: 'blue',
              description: 'Maintenance is planned and scheduled for a future date. Equipment is still available for production.',
              action: 'Equipment available. Maintenance pending.',
            },
            {
              status: 'In Progress',
              color: 'processing',
              description: 'Maintenance is currently being performed. Equipment is unavailable for production.',
              action: 'Equipment unavailable. Production may be blocked.',
            },
            {
              status: 'Completed',
              color: 'success',
              description: 'Maintenance has been successfully completed. Equipment is available for production.',
              action: 'Equipment available. Maintenance finished.',
            },
            {
              status: 'Cancelled',
              color: 'error',
              description: 'Maintenance was cancelled and will not be performed. Equipment remains available.',
              action: 'Equipment available. Maintenance cancelled.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color={item.color}>
                    <Text strong>{item.status.toUpperCase()}</Text>
                  </Tag>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Action: {item.action}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Step-by-Step Guide */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-orange-500" />
          Step-by-Step: Scheduling Maintenance
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click Schedule Maintenance',
              description: `Click the blue "Schedule Maintenance" button in the top-right corner of the page.`,
            },
            {
              title: 'Enter Equipment Information',
              description: (
                <div className="space-y-2">
                  <Text>Fill in equipment details:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Equipment ID: Unique identifier for the equipment',
                      'Equipment Name: Name or description of the equipment',
                      'Maintenance Type: Select Preventive, Corrective, or Predictive',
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
              title: 'Set Maintenance Dates',
              description: (
                <div className="space-y-2">
                  <Text>Configure maintenance timing:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Planned Start Date: When maintenance is planned to start',
                      'Planned End Date: When maintenance is planned to end',
                      'Start Date: Actual start date (can be same as planned)',
                      'Estimated Duration: Duration in hours (auto-calculates end date)',
                      'End Date: Auto-calculated from start date + duration',
                    ]}
                    renderItem={(item) => (
                      <List.Item>
                        <Text type="secondary">{item}</Text>
                      </List.Item>
                    )}
                  />
                  <Alert
                    message="Auto-Calculation"
                    description="When you enter Start Date and Estimated Duration, the End Date is automatically calculated."
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Assign Technician',
              description: 'Enter the name of the technician assigned to perform the maintenance.',
            },
            {
              title: 'Set Status',
              description: (
                <div className="space-y-2">
                  <Text>Select the initial status:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Scheduled: For future maintenance',
                      'In Progress: If starting immediately',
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
              title: 'Add Description (Optional)',
              description: 'Enter any additional notes, procedures, or special instructions for the maintenance.',
            },
            {
              title: 'Save Maintenance',
              description: 'Click "Save" to schedule the maintenance. The system will create the maintenance record and display it in the table.',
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
              field: 'Equipment Name',
              description: 'Name or description of the equipment that needs maintenance. This helps identify which equipment is being maintained.',
            },
            {
              field: 'Maintenance Type',
              description: 'Type of maintenance: Preventive (scheduled), Corrective (repair), or Predictive (condition-based).',
            },
            {
              field: 'Start Date',
              description: 'Actual start date and time when maintenance will begin or has begun.',
            },
            {
              field: 'End Date',
              description: 'Expected or actual end date and time when maintenance will be completed. Auto-calculated from Start Date + Duration.',
            },
            {
              field: 'Status',
              description: 'Current status of maintenance: Scheduled, In Progress, Completed, or Cancelled.',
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
              field: 'Equipment ID',
              description: 'Unique identifier for the equipment (if equipment is registered in the system).',
            },
            {
              field: 'Planned Start Date',
              description: 'Originally planned start date. Useful for comparing planned vs. actual timing.',
            },
            {
              field: 'Planned End Date',
              description: 'Originally planned end date. Useful for comparing planned vs. actual timing.',
            },
            {
              field: 'Actual Start Date',
              description: 'Actual date and time when maintenance started. Auto-set when status changes to In Progress.',
            },
            {
              field: 'Actual End Date',
              description: 'Actual date and time when maintenance was completed. Auto-set when status changes to Completed.',
            },
            {
              field: 'Estimated Duration',
              description: 'Expected duration of maintenance in hours. Used to auto-calculate End Date.',
            },
            {
              field: 'Assigned Technician',
              description: 'Name of the technician assigned to perform the maintenance.',
            },
            {
              field: 'Description',
              description: 'Additional notes, procedures, checklists, or special instructions for the maintenance.',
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

      {/* Auto-Calculations */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Automatic Calculations
        </Title>
        
        <Alert
          message="Real-Time Calculations"
          description="The system automatically calculates dates and updates status based on your inputs."
          type="success"
          showIcon
          className="mb-4"
        />
        
        <List
          dataSource={[
            {
              calculation: 'End Date Calculation',
              formula: 'End Date = Start Date + Estimated Duration (hours)',
              description: 'When you enter Start Date and Estimated Duration, the End Date is automatically calculated and displayed.',
            },
            {
              calculation: 'Actual Start Date',
              formula: 'Auto-set when status changes to "In Progress"',
              description: 'When you change maintenance status to "In Progress", the Actual Start Date is automatically set to the current date and time.',
            },
            {
              calculation: 'Actual End Date',
              formula: 'Auto-set when status changes to "Completed"',
              description: 'When you change maintenance status to "Completed", the Actual End Date is automatically set to the current date and time.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-orange-600">{item.calculation}:</Text>
                <br />
                <Text type="secondary">Formula: {item.formula}</Text>
                <br />
                <Text type="secondary">Description: {item.description}</Text>
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Active Maintenance Alert */}
      <Card>
        <Title level={3}>
          <WarningOutlined className="mr-2 text-orange-500" />
          Understanding Active Maintenance Alert
        </Title>
        
        <Alert
          message="Production Blocking"
          description="When maintenance is In Progress, an alert banner appears at the top of the page indicating that production is currently blocked."
          type="warning"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              element: 'Alert Banner',
              description: 'A yellow warning banner appears at the top of the page when there is active (In Progress) maintenance.',
            },
            {
              element: 'Maintenance Details',
              description: 'The alert shows the maintenance ID, equipment name, and expected completion time.',
            },
            {
              element: 'Production Impact',
              description: 'The alert indicates that production is currently blocked due to active maintenance.',
            },
            {
              element: 'Visibility',
              description: 'This alert helps production planners and operators understand why production may be delayed.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-orange-600">{item.element}:</Text> {item.description}
              </div>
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
              column: 'ID',
              description: 'Unique maintenance record identifier.',
            },
            {
              column: 'Equipment ID',
              description: 'Unique identifier for the equipment (if available).',
            },
            {
              column: 'Equipment',
              description: 'Name of the equipment being maintained.',
            },
            {
              column: 'Type',
              description: (
                <div>
                  <Text>Maintenance type displayed as a tag:</Text>
                  <br />
                  <Tag>PREVENTIVE</Tag> - Scheduled maintenance
                  <br />
                  <Tag>CORRECTIVE</Tag> - Repair/maintenance
                  <br />
                  <Tag>PREDICTIVE</Tag> - Condition-based maintenance
                  <br />
                  <Text type="secondary">Filterable column. Click filter icon to filter by type.</Text>
                </div>
              ),
            },
            {
              column: 'Planned Start',
              description: 'Originally planned start date and time. Shows "-" if not set.',
            },
            {
              column: 'Actual Start',
              description: 'Actual start date and time when maintenance began. Sortable column.',
            },
            {
              column: 'Actual End',
              description: 'Actual or expected end date and time when maintenance will be completed.',
            },
            {
              column: 'Technician',
              description: 'Name of the technician assigned to perform the maintenance.',
            },
            {
              column: 'Status',
              description: (
                <div>
                  <Text>Current status with color-coded tags:</Text>
                  <br />
                  <Tag color="blue">SCHEDULED</Tag> - Planned for future
                  <br />
                  <Tag color="processing">IN PROGRESS</Tag> - Currently being performed
                  <br />
                  <Tag color="success">COMPLETED</Tag> - Finished
                  <br />
                  <Tag color="error">CANCELLED</Tag> - Cancelled
                  <br />
                  <Text type="secondary">Filterable column. Click filter icon to filter by status.</Text>
                </div>
              ),
            },
            {
              column: 'Actions',
              description: 'Dropdown menu with options to Edit or Delete maintenance. Edit is disabled for Completed maintenance. Delete is available only to Tenant Admin or Super Admin and is disabled for In Progress or Completed maintenance.',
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

      {/* Updating Maintenance */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-orange-500" />
          Updating Maintenance Status
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click Actions Menu',
              description: 'Click the three-dot menu (⋯) in the Actions column for the maintenance record you want to update.',
            },
            {
              title: 'Select Edit Maintenance',
              description: 'Click "Edit Maintenance" from the dropdown menu. Note: Edit is disabled for Completed maintenance.',
            },
            {
              title: 'Update Information',
              description: (
                <div className="space-y-2">
                  <Text>Update any fields as needed:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Change status to "In Progress" when starting maintenance (auto-sets Actual Start Date)',
                      'Change status to "Completed" when finishing (auto-sets Actual End Date)',
                      'Update dates if actual timing differs from planned',
                      'Update technician assignment if changed',
                      'Add or modify description',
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
              title: 'Save Changes',
              description: 'Click "Save" to update the maintenance record. The table will refresh with updated information.',
            },
          ]}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-orange-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After scheduling or updating maintenance, here's what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Maintenance Scheduled</Text>
                  <br />
                  <Text type="secondary">Maintenance record is created and appears in the table. Equipment remains available for production until maintenance starts.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Maintenance Starts</Text>
                  <br />
                  <Text type="secondary">When status changes to "In Progress", Actual Start Date is auto-set, and production may be blocked. Alert banner appears if active.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Maintenance Completes</Text>
                  <br />
                  <Text type="secondary">When status changes to "Completed", Actual End Date is auto-set, equipment becomes available, and alert banner disappears.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Production Resumes</Text>
                  <br />
                  <Text type="secondary">Equipment is available for production. Maintenance history is recorded for future reference and analysis.</Text>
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
              issue: 'Cannot edit completed maintenance',
              solution: 'Completed maintenance records cannot be edited to maintain data integrity. If changes are needed, create a new maintenance record or contact administrator.',
            },
            {
              issue: 'Cannot delete in-progress or completed maintenance',
              solution: `Only Tenant Admin or Super Admin can delete maintenance records. Even for those roles, In Progress and Completed maintenance cannot be deleted to preserve maintenance history. Cancel scheduled maintenance if it won't be performed.`,
            },
            {
              issue: 'End date not calculating',
              solution: 'Ensure both Start Date and Estimated Duration are entered. The End Date is calculated automatically from these two fields.',
            },
            {
              issue: 'Actual dates not auto-setting',
              solution: 'Actual Start Date auto-sets when status changes to "In Progress". Actual End Date auto-sets when status changes to "Completed". Ensure you change the status in the Edit form.',
            },
            {
              issue: 'Active maintenance alert not showing',
              solution: 'The alert only appears when there is maintenance with status "In Progress". Check that the maintenance status is correctly set to "In Progress".',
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
            'Schedule preventive maintenance during low-production periods',
            'Plan maintenance in advance to minimize production impact',
            'Update maintenance status promptly when starting or completing',
            'Record actual dates to track maintenance efficiency',
            'Assign qualified technicians to appropriate maintenance tasks',
            'Document maintenance procedures and findings in description field',
            'Review maintenance history regularly to identify patterns',
            'Coordinate maintenance with production schedules',
            'Use planned vs. actual dates to improve scheduling accuracy',
            'Track maintenance types to optimize maintenance strategy',
            'Keep maintenance records for compliance and analysis',
            'Set realistic duration estimates based on historical data',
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

