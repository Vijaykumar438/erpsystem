'use client';

import { Card, Typography, Divider, Tag, Alert, Space, List, Timeline, Steps, Button } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, UploadOutlined, DownloadOutlined,
  LoginOutlined, SafetyOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function SOPLibraryTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-indigo-600" />
          <div>
            <Title level={2} className="!mb-0">SOP Library - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to managing Standard Operating Procedures (SOPs)</Text>
          </div>
        </div>
      </Card>

      {/* SOP Library: Documentation Reference - PROMINENT */}
      <Card className="border-2 border-indigo-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-indigo-500" />
            SOP Library: Documentation Reference
          </Title>
          <Tag color="purple" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          SOP Library is a <strong>documentation repository</strong> - a central place to store and access Standard Operating Procedures. 
          Operators reference SOPs during production, maintenance, and quality checks to ensure consistent procedures. 
          Upload, organize, and manage SOP documents here.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg border-2 border-indigo-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-indigo-400">
              <FileTextOutlined className="text-5xl text-indigo-600 mb-2" />
              <div className="text-xl font-bold text-indigo-600">SOP Library</div>
              <div className="text-sm text-gray-600 mt-2">Documentation Reference Module</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-blue-300"
              onClick={() => router.push('/production/operations')}
            >
              <ToolOutlined className="text-2xl text-blue-500 mb-2" />
              <Text strong className="text-xs block">Operations</Text>
              <Text type="secondary" className="text-xs">Operators reference SOPs</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-green-300"
              onClick={() => router.push('/quality/inspection')}
            >
              <SafetyOutlined className="text-2xl text-green-500 mb-2" />
              <Text strong className="text-xs block">Quality</Text>
              <Text type="secondary" className="text-xs">Quality SOPs guide inspections</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-orange-300"
              onClick={() => router.push('/maintenance')}
            >
              <SafetyOutlined className="text-2xl text-orange-500 mb-2" />
              <Text strong className="text-xs block">Maintenance</Text>
              <Text type="secondary" className="text-xs">Maintenance SOPs guide work</Text>
            </Card>
            <Card 
              size="small" 
              className="text-center hover:shadow-md transition-all cursor-pointer border-indigo-300 bg-indigo-50"
            >
              <FileTextOutlined className="text-2xl text-indigo-600 mb-2" />
              <Text strong className="text-xs block">SOP Library</Text>
              <Text type="secondary" className="text-xs">Central documentation repository</Text>
            </Card>
          </div>
        </div>

        <Alert
          message="Documentation Reference Module - Use Anytime"
          description="SOP Library is accessed throughout operations. Operators reference SOPs during production, quality checks, and maintenance. Upload SOPs by category (Station Operation, Product, General, Maintenance) and manage versions. SOPs ensure consistent procedures and compliance."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          {`What's Next After Managing SOPs?`}
        </Title>
        <Paragraph>
          After uploading and organizing SOPs, here are related pages:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/production/operations')}
          >
            <div className="flex items-center gap-3">
              <ToolOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Operations</Text>
                <br />
                <Text type="secondary" className="text-sm">Operators reference SOPs during production</Text>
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

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/quality/inspection')}
          >
            <div className="flex items-center gap-3">
              <SafetyOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Quality Inspection</Text>
                <br />
                <Text type="secondary" className="text-sm">Quality SOPs guide inspection procedures</Text>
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
          message="Before uploading SOPs, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'SOP documents prepared in supported formats (PDF, DOC, DOCX, etc.)',
            'SOP codes and titles defined',
            'Categories identified (Station Operation, Product, General, Maintenance)',
            'Version numbers assigned',
            'Proper access permissions (admin/manager role for upload)',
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
          What is SOP Library?
        </Title>
        <Paragraph>
          The SOP Library is a centralized repository for Standard Operating Procedures (SOPs) that documents processes, procedures, and guidelines for your organization. It allows you to:
        </Paragraph>
        <List
          dataSource={[
            'Upload and store SOP documents',
            'Organize SOPs by category (Station Operation, Product, General, Maintenance)',
            'Link SOPs to specific entities (stations, products, equipment)',
            'Track SOP versions and updates',
            'Manage SOP status (Active, Draft, Archived)',
            'Search and filter SOPs by category and status',
            'Download SOP documents for reference',
            'View upload history and track changes',
            'Ensure compliance with documented procedures',
            'Support training and onboarding',
            'Maintain process documentation',
            'Enable version control for procedures',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-indigo-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* SOP Categories */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding SOP Categories
        </Title>
        
        <List
          dataSource={[
            {
              category: 'Station Operation',
              description: 'SOPs for specific production stations or workstations. Examples: Station 1 Setup Procedure, Station 2 Quality Check, Station 3 Packaging Procedure.',
              usage: 'Used by operators at specific production stations',
            },
            {
              category: 'Product',
              description: 'SOPs related to specific products or product families. Examples: Product A Assembly Procedure, Product B Testing SOP, Product C Packaging Guide.',
              usage: 'Used when producing specific products',
            },
            {
              category: 'General',
              description: 'General SOPs applicable across the organization. Examples: Safety Procedures, Quality Standards, General Work Instructions.',
              usage: 'Used across all operations and departments',
            },
            {
              category: 'Maintenance',
              description: 'SOPs for equipment maintenance and servicing. Examples: Preventive Maintenance Procedure, Equipment Calibration SOP, Troubleshooting Guide.',
              usage: 'Used by maintenance technicians',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Space>
                  <Tag color="blue">
                    <Text strong>{item.category}</Text>
                  </Tag>
                </Space>
                <Text>{item.description}</Text>
                <Text type="secondary">Usage: {item.usage}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* SOP Status */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Understanding SOP Status
        </Title>
        
        <List
          dataSource={[
            {
              status: 'Active',
              color: 'success',
              description: 'SOP is currently in use and should be followed. This is the approved, current version.',
              action: 'SOP is available for use. Operators should follow this version.',
            },
            {
              status: 'Draft',
              color: 'warning',
              description: 'SOP is being developed or reviewed. Not yet approved for use.',
              action: 'SOP is under review. Do not use until status changes to Active.',
            },
            {
              status: 'Archived',
              color: 'default',
              description: 'SOP is no longer in use but kept for historical reference. Replaced by a newer version.',
              action: 'SOP is archived. Refer to newer version if available.',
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
          <FileTextOutlined className="mr-2 text-indigo-500" />
          Step-by-Step: Uploading an SOP
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "Upload SOP"',
              description: 'Click the blue "Upload SOP" button in the top-right corner of the page.',
            },
            {
              title: 'Enter SOP Information',
              description: (
                <div className="space-y-2">
                  <Text>Fill in SOP details:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'SOP Code: Unique identifier for the SOP (e.g., SOP-001, SOP-STATION-01)',
                      'Title: Descriptive title of the SOP',
                      'Category: Select Station Operation, Product, General, or Maintenance',
                      'Linked Entity: Optional - Link to specific station, product, or equipment',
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
              title: 'Set Version and Status',
              description: (
                <div className="space-y-2">
                  <Text>Configure versioning:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Version: Version number (e.g., 1.0, 2.1, 3.0). Defaults to 1.0 for new SOPs.',
                      'Status: Select Active (for use), Draft (under review), or Archived (no longer used).',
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
              description: 'Enter a brief description of what the SOP covers, its purpose, or any special notes.',
            },
            {
              title: 'Upload Document',
              description: (
                <div className="space-y-2">
                  <Text>Upload the SOP document file:</Text>
                  <List
                    size="small"
                    dataSource={[
                      'Click the Upload button or drag and drop the file',
                      'Supported formats: PDF, DOC, DOCX, and other document formats',
                      'File will be stored securely in the system',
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
              title: 'Save SOP',
              description: 'Click "Upload" to save the SOP. The system will store the document and create the SOP record in the library.',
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
              field: 'SOP Code',
              description: 'Unique identifier for the SOP. Use a consistent naming convention (e.g., SOP-001, SOP-STATION-01, SOP-PROD-A).',
            },
            {
              field: 'Title',
              description: 'Descriptive title of the SOP that clearly indicates what procedure it covers.',
            },
            {
              field: 'Category',
              description: 'Category of the SOP: Station Operation, Product, General, or Maintenance. Helps organize and filter SOPs.',
            },
            {
              field: 'Version',
              description: 'Version number of the SOP (e.g., 1.0, 2.1, 3.0). Defaults to 1.0 for new SOPs. Increment when updating.',
            },
            {
              field: 'Status',
              description: 'Current status: Active (in use), Draft (under review), or Archived (no longer used).',
            },
            {
              field: 'File Upload',
              description: 'The SOP document file to upload. Supported formats include PDF, DOC, DOCX, and other common document formats.',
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
              field: 'Linked Entity',
              description: 'Optional link to a specific entity (station ID, product code, equipment ID). Useful for filtering SOPs related to specific items.',
            },
            {
              field: 'Description',
              description: 'Brief description of the SOP, its purpose, scope, or any special notes. Helps users understand what the SOP covers.',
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

      {/* Table Columns */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Understanding the Table Columns
        </Title>
        
        <List
          dataSource={[
            {
              column: 'SOP Code',
              description: 'Unique identifier for the SOP. Clickable to view or download the SOP.',
            },
            {
              column: 'Title',
              description: 'Descriptive title of the SOP.',
            },
            {
              column: 'Category',
              description: (
                <div>
                  <Text>Category of the SOP displayed as a tag:</Text>
                  <br />
                  <Tag>STATION OPERATION</Tag> - Station-specific procedures
                  <br />
                  <Tag>PRODUCT</Tag> - Product-specific procedures
                  <br />
                  <Tag>GENERAL</Tag> - General procedures
                  <br />
                  <Tag>MAINTENANCE</Tag> - Maintenance procedures
                  <br />
                  <Text type="secondary">Filterable column. Click filter icon to filter by category.</Text>
                </div>
              ),
            },
            {
              column: 'Linked Entity',
              description: 'Entity linked to this SOP (station, product, equipment). Shows "-" if not linked.',
            },
            {
              column: 'Version',
              description: 'Version number of the SOP. Helps track updates and revisions.',
            },
            {
              column: 'File Name',
              description: 'Name of the uploaded document file.',
            },
            {
              column: 'Status',
              description: (
                <div>
                  <Text>Current status with color-coded tags:</Text>
                  <br />
                  <Tag color="success">ACTIVE</Tag> - Currently in use
                  <br />
                  <Tag color="warning">DRAFT</Tag> - Under review
                  <br />
                  <Tag color="default">ARCHIVED</Tag> - No longer in use
                  <br />
                  <Text type="secondary">Filterable column. Click filter icon to filter by status.</Text>
                </div>
              ),
            },
            {
              column: 'Uploaded By',
              description: 'Name or email of the user who uploaded the SOP.',
            },
            {
              column: 'Uploaded At',
              description: 'Date and time when the SOP was uploaded. Sortable column.',
            },
            {
              column: 'Actions',
              description: 'Action buttons: Download (download the SOP document) and Delete (delete the SOP record).',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-indigo-600">{item.column}:</Text> {typeof item.description === 'string' ? item.description : item.description}
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* Downloading SOPs */}
      <Card>
        <Title level={3}>
          <DownloadOutlined className="mr-2 text-indigo-500" />
          Downloading SOPs
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Find the SOP',
              description: 'Locate the SOP you want to download in the table. You can use filters to narrow down the list by category or status.',
            },
            {
              title: 'Click Download',
              description: 'Click the Download button (download icon) in the Actions column for the SOP you want.',
            },
            {
              title: 'File Downloads',
              description: 'The SOP document file will be downloaded to your device. You can then open, print, or share it as needed.',
            },
          ]}
        />

        <Divider />

        <Alert
          message="Alternative Download Method"
          description="You can also click on the SOP Code in the table to download the SOP document."
          type="info"
          showIcon
        />
      </Card>

      {/* Version Management */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Version Management
        </Title>
        
        <Alert
          message="SOP Versioning"
          description="Version management helps track changes and ensures users always have access to the correct version of procedures."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              practice: 'Version Numbering',
              description: 'Use semantic versioning (e.g., 1.0, 1.1, 2.0). Increment major version (2.0) for significant changes, minor version (1.1) for minor updates.',
            },
            {
              practice: 'Updating SOPs',
              description: `When updating an SOP, upload a new version with an incremented version number. Archive the old version if it's no longer valid.`,
            },
            {
              practice: 'Status Management',
              description: 'Set new versions to Active when approved. Set old versions to Archived when replaced. Keep Draft status for versions under review.',
            },
            {
              practice: 'Version History',
              description: 'The system tracks upload dates, allowing you to see when each version was uploaded and by whom.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-indigo-600">{item.practice}:</Text>
                <Text type="secondary">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Linking SOPs */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          Linking SOPs to Entities
        </Title>
        
        <Alert
          message="Entity Linking"
          description="Linking SOPs to specific entities (stations, products, equipment) helps organize SOPs and makes them easier to find when needed."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              entity: 'Station Operation SOPs',
              link: 'Link to Station ID (e.g., STATION-01, STATION-02)',
              benefit: 'Operators can quickly find SOPs for their specific station',
            },
            {
              entity: 'Product SOPs',
              link: 'Link to Product Code (e.g., PROD-A, PROD-B)',
              benefit: 'Production teams can find product-specific procedures easily',
            },
            {
              entity: 'Maintenance SOPs',
              link: 'Link to Equipment ID (e.g., EQ-001, EQ-002)',
              benefit: 'Maintenance technicians can find equipment-specific procedures',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <Text strong className="text-indigo-600">{item.entity}:</Text>
                <Text type="secondary">Link to: {item.link}</Text>
                <Text type="secondary">Benefit: {item.benefit}</Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-indigo-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          {`After uploading an SOP, here's what typically happens:`}
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>SOP Uploaded</Text>
                  <br />
                  <Text type="secondary">SOP document is stored and the record is created in the library. SOP appears in the table immediately.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Review and Approval</Text>
                  <br />
                  <Text type="secondary">If status is Draft, SOP is reviewed and approved. Status is changed to Active when ready for use.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>SOP Available for Use</Text>
                  <br />
                  <Text type="secondary">When status is Active, operators and staff can download and follow the SOP for their work.</Text>
                </div>
              ),
            },
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Training and Compliance</Text>
                  <br />
                  <Text type="secondary">Staff are trained on the SOP and it becomes part of standard operating procedures. Compliance is monitored.</Text>
                </div>
              ),
            },
            {
              color: 'purple',
              children: (
                <div>
                  <Text strong>Continuous Improvement</Text>
                  <br />
                  <Text type="secondary">SOPs are updated based on process improvements, feedback, and changes. New versions are uploaded as needed.</Text>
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
              issue: 'File upload fails',
              solution: 'Check that the file format is supported (PDF, DOC, DOCX). Ensure file size is within limits. Check your internet connection and try again.',
            },
            {
              issue: 'Cannot find SOP in table',
              solution: `Use the category and status filters to narrow down the list. Check if the SOP status matches your filter. Ensure you're looking in the correct tenant.`,
            },
            {
              issue: 'Download button not working',
              solution: 'Check that the file was uploaded successfully. Verify file path is correct. Contact administrator if file is missing.',
            },
            {
              issue: 'Cannot delete SOP',
              solution: 'Ensure you have proper permissions (admin/manager role). Some SOPs may be protected from deletion. Contact administrator if needed.',
            },
            {
              issue: 'Version conflict',
              solution: 'Ensure version numbers are unique for each SOP code. If updating an existing SOP, increment the version number appropriately.',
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
            'Use consistent SOP code naming conventions',
            'Write clear, descriptive titles for easy identification',
            'Categorize SOPs correctly for better organization',
            'Link SOPs to relevant entities when applicable',
            'Maintain proper version control with semantic versioning',
            'Set appropriate status (Active, Draft, Archived)',
            'Add descriptions to help users understand SOP purpose',
            'Archive old versions when uploading new ones',
            'Review and update SOPs regularly',
            'Ensure SOPs are accessible to relevant staff',
            'Train staff on SOP usage and importance',
            'Monitor SOP compliance and usage',
            'Keep SOPs up-to-date with process changes',
            'Document changes in version history',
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

