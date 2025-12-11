'use client';

import { Card, Typography, Divider, Tag, Alert, Space, Button, List, Timeline, Steps, Tabs } from 'antd';
import { 
  CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, LinkOutlined, 
  ArrowRightOutlined, FileTextOutlined, BookOutlined,
  ToolOutlined, ShoppingOutlined, UserOutlined,
  LoginOutlined, ShoppingCartOutlined, AppstoreAddOutlined,
  DatabaseOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Title, Paragraph, Text } = Typography;

export default function ProductsBOMTutorial() {
  const router = useRouter();
  
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
        <div className="flex items-center gap-3 mb-4">
          <BookOutlined className="text-3xl text-teal-600" />
          <div>
            <Title level={2} className="!mb-0">Products & BOM - Tutorial Guide</Title>
            <Text type="secondary">Complete guide to understanding and using the Products Master and BOM Configuration module</Text>
          </div>
        </div>
      </Card>

      {/* Products & BOM: Foundation Setup - PROMINENT */}
      <Card className="border-2 border-teal-300 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <Title level={3} className="!mb-0">
            <ArrowRightOutlined className="mr-2 text-teal-500" />
            Products & BOM: Foundation Setup
          </Title>
          <Tag color="cyan" className="text-lg px-4 py-1">
            <strong>YOU ARE HERE</strong>
          </Tag>
        </div>
        <Paragraph>
          Products & BOM is your <strong>recipe book</strong> - it defines what you manufacture and what materials go into each product. 
          This must be set up <strong>before</strong> you can create orders or start production. The BOM tells the system exactly 
          what materials and quantities are needed to make each product.
        </Paragraph>

        <div className="my-6 p-8 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-lg border-2 border-teal-200">
          <div className="text-center mb-6">
            <div className="inline-block p-6 bg-white rounded-lg shadow-md border-2 border-teal-400">
              <AppstoreAddOutlined className="text-5xl text-teal-600 mb-2" />
              <div className="text-xl font-bold text-teal-600">Products & BOM</div>
              <div className="text-sm text-gray-600 mt-2">Foundation Setup</div>
            </div>
          </div>
          
          <Steps
            direction="vertical"
            size="default"
            items={[
              {
                title: (
                  <div className="flex items-center gap-2">
                    <DatabaseOutlined className="text-lg" />
                    <span>Inventory Management</span>
                  </div>
                ),
                description: 'First: Add materials to inventory (raw materials, packaging)',
                status: 'finish',
                onClick: () => router.push('/inventory/management'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <AppstoreAddOutlined className="text-2xl text-teal-600" />
                    <span className="text-lg font-bold text-teal-600">Products & BOM</span>
                    <Tag color="cyan" className="ml-2">CURRENT STEP</Tag>
                  </div>
                ),
                description: 'Configure recipes (BOM) using the 5 allowed raw materials. Products are defined through BOM entries.',
                status: 'process',
                icon: <AppstoreAddOutlined className="text-teal-600" />,
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ShoppingCartOutlined className="text-lg" />
                    <span>Customer Orders</span>
                  </div>
                ),
                description: 'Create orders for your products',
                status: 'wait',
                onClick: () => router.push('/orders/customer-orders'),
                style: { cursor: 'pointer' },
              },
              {
                title: (
                  <div className="flex items-center gap-2">
                    <ToolOutlined className="text-lg" />
                    <span>Production Orders</span>
                  </div>
                ),
                description: 'System uses BOM to calculate material requirements automatically',
                status: 'wait',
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
                description: 'Auto-generated from BOM based on production quantity',
                status: 'wait',
                onClick: () => router.push('/production/material-orders'),
                style: { cursor: 'pointer' },
              },
            ]}
          />
        </div>

        <Alert
          message="Foundation Setup - Required Before Production"
          description="Products and BOM must be configured before you can create customer orders or start production. The BOM acts as a recipe - it tells the system exactly what materials and quantities are needed to make each product. When production orders are created, the system automatically calculates material requirements from the BOM."
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Next Steps - VISUAL */}
      <Card className="bg-green-50 border-green-300">
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-green-600" />
          What's Next After Setting Up Products & BOM?
        </Title>
        <Paragraph>
          After creating products and configuring BOMs, here are your next steps:
        </Paragraph>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-green-300"
            onClick={() => router.push('/orders/customer-orders')}
          >
            <div className="flex items-center gap-3">
              <ShoppingCartOutlined className="text-3xl text-green-600" />
              <div>
                <Text strong className="text-lg">Customer Orders</Text>
                <br />
                <Text type="secondary" className="text-sm">Create orders for your products</Text>
              </div>
            </div>
            <Button 
              type="primary" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/orders/customer-orders');
              }}
            >
              Go to Customer Orders
            </Button>
          </Card>

          <Card 
            size="small" 
            className="hover:shadow-md transition-all cursor-pointer border-blue-300"
            onClick={() => router.push('/inventory/management')}
          >
            <div className="flex items-center gap-3">
              <DatabaseOutlined className="text-3xl text-blue-600" />
              <div>
                <Text strong className="text-lg">Inventory Management</Text>
                <br />
                <Text type="secondary" className="text-sm">If materials are missing, add them to inventory first</Text>
              </div>
            </div>
            <Button 
              type="default" 
              icon={<ArrowRightOutlined />}
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation();
                router.push('/inventory/management');
              }}
            >
              Go to Inventory Management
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
          message="Before creating products and BOM, ensure you have:"
          type="info"
          showIcon
          className="mb-4"
        />
        <List
          size="small"
          dataSource={[
            'Materials added to Inventory Management (raw materials and packaging)',
            'Product codes identified (unique identifiers for each product)',
            'Product names and descriptions defined',
            'Understanding of which materials are needed for each product',
            'Quantity per unit for each material in the recipe',
          ]}
          renderItem={(item) => (
            <List.Item>
              <CheckCircleOutlined className="text-green-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Auto-Seeded Raw Materials */}
      <Card className="bg-blue-50 border-blue-200">
        <Title level={3}>
          <DatabaseOutlined className="mr-2 text-blue-600" />
          Auto-Seeded Raw Materials
        </Title>
        <Alert
          message="5 Raw Materials Automatically Created"
          description="When your tenant database is initialized, 5 raw materials are automatically created and ready to use immediately."
          type="success"
          showIcon
          className="mb-4"
        />
        <Paragraph>
          The system automatically seeds these 5 raw materials when the database schema is created:
        </Paragraph>
        <List
          bordered
          dataSource={[
            { code: 'BTL-EMPTY', name: 'Bottle', description: 'Empty bottle for manufacturing' },
            { code: 'BALL-GREEN', name: 'Ball-Green', description: 'Green colored ball component' },
            { code: 'BALL-BLUE', name: 'Ball-Blue', description: 'Blue colored ball component' },
            { code: 'BALL-ORANGE', name: 'Ball-Orange', description: 'Orange colored ball component' },
            { code: 'CAP-STD', name: 'Bottle Cap', description: 'Standard bottle cap' },
          ]}
          renderItem={(item) => (
            <List.Item>
              <Space direction="vertical" size="small" className="w-full">
                <div className="flex items-center gap-2">
                  <Tag color="blue" className="font-mono">{item.code}</Tag>
                  <Text strong>{item.name}</Text>
                </div>
                <Text type="secondary" className="text-xs">{item.description}</Text>
              </Space>
            </List.Item>
          )}
        />
        <Alert
          message="Ready to Use Immediately"
          description="These 5 raw materials are available immediately after tenant initialization. You can use them directly in your BOM configurations without needing to create them manually in Inventory Management. This ensures you can start creating products and BOMs right away!"
          type="info"
          showIcon
          className="mt-4"
        />
      </Card>

      {/* Purpose */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-blue-500" />
          What is Products & BOM?
        </Title>
        <Paragraph>
          The Products & BOM module is the recipe book for your manufacturing. It consists of two main parts:
        </Paragraph>
        
        <Divider orientation="left">Product Master</Divider>
        <List
          dataSource={[
            'Create and manage finished products that you manufacture',
            'Define product codes, names, descriptions, and standard prices',
            'Set product status (active/inactive)',
            'Track which products have BOM configured',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-teal-500 mr-2" />
              {item}
            </List.Item>
          )}
        />

        <Divider orientation="left">BOM (Bill of Materials)</Divider>
        <List
          dataSource={[
            'Define the recipe for each product (which materials and how much)',
            'Link products to inventory materials',
            'Specify quantity per unit for each material',
            'Support recipe versioning with effective and expiry dates',
            'Enable active/inactive recipe management',
            'Auto-calculate material requirements for production orders',
            'Support multiple recipes per product with date-based activation',
          ]}
          renderItem={(item) => (
            <List.Item>
              <ArrowRightOutlined className="text-teal-500 mr-2" />
              {item}
            </List.Item>
          )}
        />
      </Card>

      {/* Product Master Section */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-teal-500" />
          Product Master: Creating a Product
        </Title>
        
        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Note: Products Table Removed',
              description: 'The products table has been removed. Products are now managed through BOM entries. Product information (product_code, product_description) is stored in the BOM table.',
            },
            {
              title: 'Enter Product Code',
              description: (
                <div>
                  <Text>Enter a unique product code (e.g., PROD-001, BOTTLE-500ML).</Text>
                  <Alert
                    message="Important"
                    description="Product codes must be unique. They are used in Customer Orders, Sales Orders, and Production Orders."
                    type="warning"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Enter Product Name',
              description: 'Enter a clear product name (e.g., "500ml Plastic Bottle with Ball").',
            },
            {
              title: 'Enter Description (Optional)',
              description: 'Add a detailed description of the product.',
            },
            {
              title: 'Set Standard Price (Optional)',
              description: 'Enter the standard selling price in Rupees (₹). Useful for pricing in orders.',
            },
            {
              title: 'Set Status',
              description: (
                <div className="space-y-2">
                  <Text>Select product status:</Text>
                  <br />
                  <Tag color="green">Active</Tag> - Product is available for orders and production
                  <br />
                  <Tag color="red">Inactive</Tag> - Product is discontinued or temporarily unavailable
                </div>
              ),
            },
            {
              title: 'Save Product',
              description: `Products are defined through BOM entries. Configure BOM for your products using the 5 auto-seeded raw materials (BTL-EMPTY, BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD).`,
            },
          ]}
        />
      </Card>

      {/* BOM Configuration Section */}
      <Card>
        <Title level={3}>
          <AppstoreAddOutlined className="mr-2 text-teal-500" />
          BOM Configuration: Setting Up Recipe
        </Title>
        
        <Alert
          message="BOM is Essential for Production"
          description="Without BOM, Production Orders cannot calculate material requirements. Always configure BOM after creating a product."
          type="warning"
          showIcon
          className="mb-4"
        />

        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Click "BOM" Button',
              description: 'In the Product Master table, click the "BOM" button for the product you want to configure.',
            },
            {
              title: 'Review Current BOM Items',
              description: 'The modal shows all existing BOM items for the selected product. You can see materials, quantities, and recipe details.',
            },
            {
              title: 'Select Material',
              description: (
                <div className="space-y-2">
                  <Text>Choose a material from the dropdown. Only materials from Inventory Management are shown.</Text>
                  <Alert
                    message="No Materials Available?"
                    description="If the dropdown is empty, add materials in Inventory Management first. Materials must exist in inventory before they can be added to BOM."
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Enter Quantity Per Unit',
              description: (
                <div className="space-y-2">
                  <Text>Enter how much of this material is needed to produce ONE unit of the product.</Text>
                  <br />
                  <Text type="secondary">Example: If producing 1 bottle requires 0.5kg of plastic, enter 0.5</Text>
                </div>
              ),
            },
            {
              title: 'Enter Component Description (Optional)',
              description: 'Add a description for this BOM item. Auto-filled from inventory if available.',
            },
            {
              title: 'Set Recipe ID (Optional)',
              description: (
                <div className="space-y-2">
                  <Text>Enter a recipe identifier for versioning (e.g., RECIPE-V1, RECIPE-2024).</Text>
                  <br />
                  <Text type="secondary">Useful when you have multiple recipe versions for the same product.</Text>
                </div>
              ),
            },
            {
              title: 'Set Effective and Expiry Dates (Optional)',
              description: (
                <div className="space-y-2">
                  <Text>Define when this recipe is active:</Text>
                  <br />
                  <Text strong>Effective Date:</Text> When this recipe becomes active
                  <br />
                  <Text strong>Expiry Date:</Text> When this recipe expires
                  <br />
                  <Text type="secondary">Leave blank for recipes that are always active.</Text>
                </div>
              ),
            },
            {
              title: 'Set Active Status',
              description: (
                <div className="space-y-2">
                  <Text>Check "Active" to make this recipe active. Uncheck to deactivate.</Text>
                  <Alert
                    message="Recipe Versioning"
                    description="The system prevents overlapping active recipes. If dates overlap with an existing active recipe, you'll get a warning."
                    type="info"
                    showIcon
                    className="mt-2"
                  />
                </div>
              ),
            },
            {
              title: 'Add BOM Item',
              description: 'Click "Add BOM Item" to save. Repeat for all materials needed for this product.',
            },
          ]}
        />
      </Card>

      {/* Recipe Versioning */}
      <Card>
        <Title level={3}>
          <InfoCircleOutlined className="mr-2 text-green-500" />
          Recipe Versioning Explained
        </Title>
        
        <Alert
          message="Multiple Recipes Per Product"
          description="You can have multiple recipes (versions) for the same product, each with different effective dates."
          type="info"
          showIcon
          className="mb-4"
        />

        <List
          dataSource={[
            {
              scenario: 'Recipe Changes Over Time',
              example: 'Product recipe changes on Jan 1, 2024. Create a new recipe with effective date Jan 1, 2024, and set the old recipe expiry date to Dec 31, 2023.',
            },
            {
              scenario: 'Seasonal Recipes',
              example: 'Different recipes for summer and winter. Use effective/expiry dates to automatically switch between recipes.',
            },
            {
              scenario: 'A/B Testing',
              example: 'Test a new recipe alongside the existing one. Create a new recipe with a future effective date, then activate it when ready.',
            },
            {
              scenario: 'Active Recipe Selection',
              example: 'The system automatically selects the active recipe based on current date and is_active flag. Only one active recipe is used at a time.',
            },
          ]}
          renderItem={(item) => (
            <List.Item>
              <div>
                <Text strong className="text-teal-600">{item.scenario}:</Text> {item.example}
              </div>
            </List.Item>
          )}
        />

        <Divider />

        <Alert
          message="Overlapping Recipe Prevention"
          description="The system prevents creating overlapping active recipes. If you try to create a recipe with dates that overlap an existing active recipe, you'll receive a warning and the recipe won't be saved."
          type="warning"
          showIcon
        />
      </Card>

      {/* Form Fields Explained */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Form Fields Explained
        </Title>
        
        <Tabs
          items={[
            {
              key: 'product',
              label: 'Product Master Fields',
              children: (
                <div>
                  <Divider orientation="left">Required Fields</Divider>
                  <List
                    dataSource={[
                      {
                        field: 'Product Code',
                        description: 'Unique identifier for the product. Used throughout the system (orders, production, etc.).',
                      },
                      {
                        field: 'Product Name',
                        description: 'Clear name of the product. Shown in orders and production.',
                      },
                      {
                        field: 'Status',
                        description: 'Active (available) or Inactive (discontinued).',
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
                        field: 'Description',
                        description: 'Detailed description of the product.',
                      },
                      {
                        field: 'Standard Price',
                        description: 'Standard selling price in Rupees (₹). Used as default in orders.',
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
                </div>
              ),
            },
            {
              key: 'bom',
              label: 'BOM Configuration Fields',
              children: (
                <div>
                  <Divider orientation="left">Required Fields</Divider>
                  <List
                    dataSource={[
                      {
                        field: 'Material',
                        description: 'Select a material from Inventory Management. Only materials in inventory can be added to BOM.',
                      },
                      {
                        field: 'Quantity Per Unit',
                        description: 'How much of this material is needed to produce ONE unit of the product (e.g., 0.5kg per bottle).',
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
                        field: 'Component Description',
                        description: 'Description for this BOM item. Auto-filled from inventory if available.',
                      },
                      {
                        field: 'Recipe ID',
                        description: 'Identifier for recipe versioning (e.g., RECIPE-V1, RECIPE-2024).',
                      },
                      {
                        field: 'Effective Date',
                        description: 'Date when this recipe becomes active. Leave blank for immediate activation.',
                      },
                      {
                        field: 'Expiry Date',
                        description: 'Date when this recipe expires. Leave blank for recipes that don\'t expire.',
                      },
                      {
                        field: 'Active',
                        description: 'Checkbox to mark recipe as active. Only active recipes are used in production.',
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
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Table Columns */}
      <Card>
        <Title level={3}>
          <FileTextOutlined className="mr-2 text-blue-500" />
          Understanding the Tables
        </Title>
        
        <Tabs
          items={[
            {
              key: 'product',
              label: 'Product Master Table',
              children: (
                <List
                  dataSource={[
                    {
                      column: 'Product Code',
                      description: 'Unique product identifier.',
                    },
                    {
                      column: 'Product Name',
                      description: 'Product name. Sortable column.',
                    },
                    {
                      column: 'Description',
                      description: 'Product description.',
                    },
                    {
                      column: 'Standard Price',
                      description: 'Standard selling price in Rupees (₹).',
                    },
                    {
                      column: 'BOM Items',
                      description: 'Number of materials configured in BOM for this product.',
                    },
                    {
                      column: 'Status',
                      description: 'Active (green) or Inactive (red) status tag.',
                    },
                    {
                      column: 'Actions',
                      description: 'BOM button to configure recipe, Edit to modify product, Delete to remove product.',
                    },
                  ]}
                  renderItem={(item) => (
                    <List.Item>
                      <div>
                        <Text strong className="text-teal-600">{item.column}:</Text> {item.description}
                      </div>
                    </List.Item>
                  )}
                />
              ),
            },
            {
              key: 'bom',
              label: 'BOM Configuration Table',
              children: (
                <List
                  dataSource={[
                    {
                      column: 'Material Code',
                      description: 'Code of the material from inventory.',
                    },
                    {
                      column: 'Component Description',
                      description: 'Description of the material component.',
                    },
                    {
                      column: 'Quantity Per Unit',
                      description: 'Amount of material needed per product unit.',
                    },
                    {
                      column: 'Recipe ID',
                      description: 'Recipe version identifier (if provided).',
                    },
                    {
                      column: 'Effective Date',
                      description: 'Date when recipe becomes active.',
                    },
                    {
                      column: 'Expiry Date',
                      description: 'Date when recipe expires.',
                    },
                    {
                      column: 'Active',
                      description: 'Shows Active (green) or Inactive (red) tag.',
                    },
                    {
                      column: 'Actions',
                      description: 'Delete button to remove BOM item.',
                    },
                  ]}
                  renderItem={(item) => (
                    <List.Item>
                      <div>
                        <Text strong className="text-teal-600">{item.column}:</Text> {item.description}
                      </div>
                    </List.Item>
                  )}
                />
              ),
            },
          ]}
        />
      </Card>

      {/* How BOM is Used */}
      <Card>
        <Title level={3}>
          <LinkOutlined className="mr-2 text-green-500" />
          How BOM is Used in Production
        </Title>
        
        <Alert
          message="BOM Powers Material Calculation"
          description="When you create a Production Order, the system uses BOM to automatically calculate material requirements."
          type="success"
          showIcon
          className="mb-4"
        />

        <Steps
          direction="vertical"
          size="small"
          items={[
            {
              title: 'Production Order Created',
              description: 'You create a Production Order for a product with planned quantity (e.g., 100 units).',
            },
            {
              title: 'System Looks Up BOM',
              description: 'The system finds the active BOM for the product.',
            },
            {
              title: 'Calculates Material Requirements',
              description: (
                <div className="space-y-2">
                  <Text>For each material in BOM:</Text>
                  <br />
                  <Text strong>Required Quantity = Production Quantity × BOM Quantity Per Unit</Text>
                  <br />
                  <Text type="secondary">Example: If producing 100 bottles and BOM requires 0.5kg plastic per bottle, then 50kg plastic is required.</Text>
                </div>
              ),
            },
            {
              title: 'Creates Material Orders',
              description: 'Material Orders are automatically created for each material with calculated quantities.',
            },
            {
              title: 'Checks Inventory',
              description: 'System checks if sufficient inventory is available and flags shortages.',
            },
          ]}
        />
      </Card>

      {/* Next Steps */}
      <Card>
        <Title level={3}>
          <ArrowRightOutlined className="mr-2 text-teal-500" />
          What Happens Next?
        </Title>
        <Paragraph>
          After creating products and configuring BOM, here's what typically happens:
        </Paragraph>
        <Timeline
          items={[
            {
              color: 'blue',
              children: (
                <div>
                  <Text strong>Products Ready</Text>
                  <br />
                  <Text type="secondary">Products are available for Customer Orders and Sales Orders.</Text>
                </div>
              ),
            },
            {
              color: 'processing',
              children: (
                <div>
                  <Text strong>Production Orders Created</Text>
                  <br />
                  <Text type="secondary">Production Orders use BOM to calculate material requirements.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Material Orders Generated</Text>
                  <br />
                  <Text type="secondary">Material Orders are auto-generated based on BOM and production quantity.</Text>
                </div>
              ),
            },
            {
              color: 'orange',
              children: (
                <div>
                  <Text strong>Materials Issued</Text>
                  <br />
                  <Text type="secondary">Materials are issued from inventory to production.</Text>
                </div>
              ),
            },
            {
              color: 'green',
              children: (
                <div>
                  <Text strong>Production Begins</Text>
                  <br />
                  <Text type="secondary">Production uses materials according to BOM recipe.</Text>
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
              issue: 'No materials in BOM dropdown',
              solution: 'Add materials to Inventory Management first. BOM can only use materials that exist in inventory.',
            },
            {
              issue: 'Product code already exists',
              solution: 'Product codes must be unique. Use a different code or edit the existing product.',
            },
            {
              issue: 'Overlapping recipe error',
              solution: 'Adjust effective/expiry dates to avoid overlap, or deactivate the existing recipe before creating a new one.',
            },
            {
              issue: 'Material Orders not generated',
              solution: 'Ensure BOM is configured and active. Check that the product has at least one active BOM item with valid dates.',
            },
            {
              issue: 'Cannot delete product',
              solution: 'Ensure no active Production Orders or Sales Orders reference this product. Delete or complete those orders first.',
            },
            {
              issue: 'BOM item not showing in production',
              solution: 'Check that the recipe is active (is_active = true) and dates are valid (effective date ≤ today ≤ expiry date).',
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
            'Use consistent product code naming conventions (e.g., PROD-001, BOTTLE-500ML)',
            'Always configure BOM immediately after creating a product',
            'Include all materials needed for production in BOM (raw materials, packaging, etc.)',
            'Set accurate quantity per unit based on actual production requirements',
            'Use recipe versioning when recipe changes over time',
            'Set effective/expiry dates for time-based recipe changes',
            'Keep only one active recipe per product at a time',
            'Review BOM regularly to ensure accuracy',
            'Test BOM by creating a small Production Order before full production',
            'Document recipe changes with clear Recipe IDs',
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

