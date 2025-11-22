'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Tag, Space, Tabs, Card, DatePicker, Checkbox, notification } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  AppstoreAddOutlined,
} from '@ant-design/icons';
import { Product, BOM, Inventory } from '@/lib/types';
import dayjs from 'dayjs';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ProductsBOMTutorial from '@/components/tutorial/ProductsBOMTutorial';
import { MAX_BOM_MATERIALS, RAW_MATERIAL_CODES } from '@/lib/utils/raw-materials';

const { TextArea } = Input;

export default function ProductMasterPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [boms, setBoms] = useState<BOM[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [bomModalOpen, setBomModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [productForm] = Form.useForm();
  const [bomForm] = Form.useForm();
  const { tenantId, isLoading: tenantLoading, session } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchProducts();
      fetchBOMs();
      fetchInventory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchProducts = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/products?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setProducts(data.data || []);
      } else {
        message.error(data.message || 'Failed to load products');
      }
    } catch (error) {
      message.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchBOMs = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/bom?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setBoms(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load BOMs', error);
    }
  };

  const fetchInventory = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/inventory?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        // Filter to only show the 5 allowed raw materials
        const allowedMaterials = (data.data || []).filter((item: Inventory) =>
          RAW_MATERIAL_CODES.includes(item.materialCode as typeof RAW_MATERIAL_CODES[number])
        );
        setInventory(allowedMaterials);
      } else {
        console.error('Failed to load inventory:', data.message);
        message.warning('Failed to load inventory materials. Please add materials in Inventory Management first.');
      }
    } catch (error) {
      console.error('Failed to load inventory', error);
      message.error('Failed to load inventory materials');
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    productForm.resetFields();
    productForm.setFieldsValue({ status: 'active' });
    setProductModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    productForm.setFieldsValue(product);
    setProductModalOpen(true);
  };

  const handleDeleteProduct = (product: Product) => {
    Modal.confirm({
      title: 'Delete Product',
      content: `Are you sure you want to delete ${product.productName}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }
          const response = await api.delete(`/api/products/${product.productCode}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Product deleted successfully');
            fetchProducts();
          } else {
            message.error(data.message || 'Failed to delete product');
          }
        } catch (error) {
          message.error('Failed to delete product');
        }
      },
    });
  };

  const handleProductSubmit = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.productCode}?tenantId=${tenantId}`
        : '/api/products';
      
      const response = editingProduct
        ? await api.put(url, { ...values, tenantId })
        : await api.post(url, { ...values, tenantId });

      const data = await response.json();
      if (data.success) {
        message.success(`Product ${editingProduct ? 'updated' : 'created'} successfully`);
        setProductModalOpen(false);
        fetchProducts();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const handleManageBOM = (productCode: string) => {
    setSelectedProduct(productCode);
    setBomModalOpen(true);
  };

  const handleAddBOMItem = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    if (!selectedProduct) {
      message.error('No product selected. Please close and reopen the BOM configuration.');
      return;
    }

    if (!values.materialCode) {
      message.error('Please select a material');
      return;
    }

    if (!values.quantityPerUnit || values.quantityPerUnit <= 0) {
      message.error('Please enter a valid quantity per unit');
      return;
    }

    try {
      const product = products.find(p => p.productCode === selectedProduct);
      if (!product) {
        message.error('Product not found. Please refresh the page.');
        return;
      }

      const bomData = {
        tenantId,
        productCode: selectedProduct,
        productDescription: product?.productName || product?.description,
        materialCode: values.materialCode,
        componentDescription: values.componentDescription || inventory.find(i => i.materialCode === values.materialCode)?.materialDescription || '',
        quantityPerUnit: values.quantityPerUnit,
        recipeId: values.recipeId || null,
        effectiveDate: values.effectiveDate ? values.effectiveDate.format('YYYY-MM-DD') : null,
        expiryDate: values.expiryDate ? values.expiryDate.format('YYYY-MM-DD') : null,
        isActive: values.isActive !== undefined ? values.isActive : true,
        createdBy: session?.user?.email,
      };

      const response = await api.post('/api/bom', bomData);

      const data = await response.json();
      if (data.success) {
        message.success('BOM item added successfully');
        bomForm.resetFields();
        fetchBOMs();
      } else {
        // Check if this is a maximum materials limit error
        if (response.status === 400 && data.message?.includes('Maximum')) {
          notification.warning({
            message: 'Maximum Materials Reached',
            description: data.message || `Maximum ${MAX_BOM_MATERIALS} raw materials allowed per product.`,
            placement: 'topRight',
            duration: 5,
          });
        } else if (response.status === 400 && data.message?.includes('Invalid material code')) {
          notification.error({
            message: 'Invalid Material Code',
            description: data.message || 'Only the following 5 raw materials are allowed: BTL-EMPTY, BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD',
            placement: 'topRight',
            duration: 5,
          });
        } else if ((response.status === 409 || data.existingBOM) && data.existingBOM) {
          const existing = data.existingBOM;
          const formatDate = (dateStr: string | null) => {
            if (!dateStr) return 'No limit';
            return dayjs(dateStr).format('MMM DD, YYYY');
          };

          notification.warning({
            message: 'BOM Item Already Exists',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  {data.message || 'A BOM item already exists for this product and material combination.'}
                </div>
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Existing BOM Details:</div>
                  <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                    <div><strong>BOM ID:</strong> {existing.bomId}</div>
                    <div><strong>Product Code:</strong> {existing.productCode}</div>
                    <div><strong>Material Code:</strong> {existing.materialCode}</div>
                    <div><strong>Quantity Per Unit:</strong> {existing.quantityPerUnit}</div>
                    <div><strong>Status:</strong> {existing.isActive ? 'Active' : 'Inactive'}</div>
                    {existing.recipeId && <div><strong>Recipe ID:</strong> {existing.recipeId}</div>}
                    <div><strong>Effective Date:</strong> {formatDate(existing.effectiveDate)}</div>
                    <div><strong>Expiry Date:</strong> {formatDate(existing.expiryDate)}</div>
                  </div>
                </div>
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                  To add this material, either edit the existing BOM item or use a different material code.
                </div>
              </div>
            ),
            placement: 'topRight',
            duration: 0, // Don't auto-close
            style: {
              width: 500,
            },
          });
        } else if (data.conflictingRecipe) {
          // Check if this is a conflicting recipe error
          const conflict = data.conflictingRecipe;
          const formatDate = (dateStr: string | null) => {
            if (!dateStr) return 'No limit';
            return dayjs(dateStr).format('MMM DD, YYYY');
          };

          notification.error({
            message: 'Overlapping Active Recipe Detected',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  Cannot create overlapping active recipe. Please deactivate existing recipe first or adjust date ranges.
                </div>
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Conflicting Recipe Details:</div>
                  <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                    <div><strong>BOM ID:</strong> {conflict.bomId}</div>
                    <div><strong>Recipe ID:</strong> {conflict.recipeId || 'N/A'}</div>
                    <div><strong>Effective Date:</strong> {formatDate(conflict.effectiveDate)}</div>
                    <div><strong>Expiry Date:</strong> {formatDate(conflict.expiryDate)}</div>
                  </div>
                </div>
              </div>
            ),
            placement: 'topRight',
            duration: 0, // Don't auto-close
            style: {
              width: 500,
            },
          });
        } else {
          message.error(data.message || 'Failed to add BOM item');
        }
      }
    } catch (error: any) {
      console.error('BOM add error:', error);
      message.error(error?.message || 'Failed to add BOM item. Please try again.');
    }
  };

  const handleDeleteBOMItem = async (bomId: number) => {
    try {
      if (!tenantId) {
        message.error('Please select a tenant');
        return;
      }

      const response = await api.delete(`/api/bom/${bomId}?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        message.success('BOM item deleted');
        fetchBOMs();
      }
    } catch (error) {
      message.error('Failed to delete BOM item');
    }
  };

  const getProductBOMs = (productCode: string) => {
    return boms.filter(bom => bom.productCode === productCode);
  };

  const getProductMaterialCount = (productCode: string) => {
    return getProductBOMs(productCode).length;
  };

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <ProductsBOMTutorial />;
  }

  const productColumns: ColumnsType<Product> = [
    {
      title: 'Product Code',
      dataIndex: 'productCode',
      key: 'productCode',
      width: 200,
    },
    {
      title: 'Product Name',
      dataIndex: 'productName',
      key: 'productName',
      sorter: (a, b) => a.productName.localeCompare(b.productName),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Standard Price',
      dataIndex: 'standardPrice',
      key: 'standardPrice',
      render: (price) => price ? `₹${price.toFixed(2)}` : '-',
    },
    {
      title: 'BOM Items',
      key: 'bomCount',
      render: (_, record) => getProductBOMs(record.productCode).length,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<AppstoreAddOutlined />}
            onClick={() => handleManageBOM(record.productCode)}
          >
            BOM
          </Button>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditProduct(record)}
          />
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteProduct(record)}
          />
        </Space>
      ),
    },
  ];

  const bomColumns: ColumnsType<BOM> = [
    {
      title: 'Recipe ID',
      dataIndex: 'recipeId',
      key: 'recipeId',
      render: (id) => id || '-',
    },
    {
      title: 'Material Code',
      dataIndex: 'materialCode',
      key: 'materialCode',
    },
    {
      title: 'Component Description',
      dataIndex: 'componentDescription',
      key: 'componentDescription',
      render: (desc, record) => {
        const material = inventory.find(i => i.materialCode === record.materialCode);
        return desc || material?.materialDescription || record.materialCode;
      },
    },
    {
      title: 'Qty Per Unit',
      dataIndex: 'quantityPerUnit',
      key: 'quantityPerUnit',
    },
    {
      title: 'Effective Date',
      dataIndex: 'effectiveDate',
      key: 'effectiveDate',
      render: (date) => date ? dayjs(date).format('MMM DD, YYYY') : '-',
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiryDate',
      key: 'expiryDate',
      render: (date) => date ? dayjs(date).format('MMM DD, YYYY') : '-',
    },
    {
      title: 'Active',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (active) => (
        <Tag color={active ? 'green' : 'red'}>
          {active ? 'ACTIVE' : 'INACTIVE'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button
          size="small"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteBOMItem(record.bomId)}
        />
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Product Master / BOM</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAddProduct}
          size="large"
        >
          Add Product
        </Button>
      </div>

      <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Product management has been removed. Products are now managed through BOM configuration. 
          Each product can have a maximum of {MAX_BOM_MATERIALS} raw materials: BTL-EMPTY (Bottle), BALL-GREEN, BALL-BLUE, BALL-ORANGE, and CAP-STD (Bottle Cap).
        </p>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={productColumns}
          dataSource={products}
          rowKey="productCode"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} products`,
          }}
        />
      </div>

      {/* Add/Edit Product Modal */}
      <Modal
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        open={productModalOpen}
        onCancel={() => setProductModalOpen(false)}
        footer={null}
        width={700}
      >
        <Form
          form={productForm}
          layout="vertical"
          onFinish={handleProductSubmit}
          className="mt-6"
        >
          <Form.Item
            name="productCode"
            label="Product Code"
            rules={[{ required: true, message: 'Product code is required' }]}
          >
            <Input placeholder="e.g., BOTTLE-ORANGE-500ML" disabled={!!editingProduct} />
          </Form.Item>

          <Form.Item
            name="productName"
            label="Product Name"
            rules={[{ required: true, message: 'Product name is required' }]}
          >
            <Input placeholder="Enter product name" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea rows={2} placeholder="Product description" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="standardPrice"
              label="Standard Price"
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Price" min={0.01} step={0.01} prefix="₹" />
            </Form.Item>

            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
              className="flex-1"
            >
              <Select>
                <Select.Option value="active">Active</Select.Option>
                <Select.Option value="inactive">Inactive</Select.Option>
              </Select>
            </Form.Item>
          </Space>

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setProductModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingProduct ? 'Update Product' : 'Add Product'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* BOM Configuration Modal */}
      <Modal
        title={`BOM Configuration - ${selectedProduct || 'Select Product'}`}
        open={bomModalOpen}
        onCancel={() => {
          setBomModalOpen(false);
          setSelectedProduct(null);
          bomForm.resetFields();
        }}
        footer={null}
        width={800}
      >
        <div className="mt-4">
          <h3 className="text-lg font-semibold mb-4">Current BOM Items</h3>
          {(() => {
            const currentBOMs = getProductBOMs(selectedProduct || '');
            const materialCount = currentBOMs.length;
            const isMaxReached = materialCount >= MAX_BOM_MATERIALS;
            
            return (
              <>
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-blue-800">
                    <strong>Materials Count:</strong> {materialCount} / {MAX_BOM_MATERIALS}
                    {isMaxReached && (
                      <span className="ml-2 text-orange-600 font-semibold">
                        (Maximum reached - Cannot add more materials)
                      </span>
                    )}
                  </p>
                </div>
                {inventory.length === 0 && (
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> No materials found in inventory. Please add materials in{' '}
                      <a href="/inventory/management" className="underline font-semibold">Inventory Management</a> first.
                    </p>
                  </div>
                )}
                <Table
                  columns={bomColumns}
                  dataSource={currentBOMs}
                  rowKey="bomId"
                  pagination={false}
                  size="small"
                />
              </>
            );
          })()}

          <h3 className="text-lg font-semibold mt-6 mb-4">Add BOM Item</h3>
          {(() => {
            const materialCount = getProductMaterialCount(selectedProduct || '');
            const isMaxReached = materialCount >= MAX_BOM_MATERIALS;
            
            if (isMaxReached) {
              return (
                <div className="p-4 bg-orange-50 border border-orange-200 rounded">
                  <p className="text-sm text-orange-800">
                    <strong>Maximum Materials Reached:</strong> This product already has {materialCount} materials. 
                    Remove an existing material before adding a new one.
                  </p>
                </div>
              );
            }
            
            return null;
          })()}
          <Form
            form={bomForm}
            layout="vertical"
            onFinish={handleAddBOMItem}
            disabled={getProductMaterialCount(selectedProduct || '') >= MAX_BOM_MATERIALS}
          >
            <Space className="w-full" size="large">
              <Form.Item
                name="materialCode"
                label="Material"
                rules={[{ required: true, message: 'Material required' }]}
                className="flex-1"
                help={inventory.length === 0 ? 'No materials found. Please add materials in Inventory Management first.' : undefined}
              >
                <Select
                  placeholder="Select material"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={inventory
                    .filter(i => {
                      // Filter out materials already in BOM for this product
                      const existingBOMs = getProductBOMs(selectedProduct || '');
                      return !existingBOMs.some(bom => bom.materialCode === i.materialCode);
                    })
                    .map(i => ({
                      value: i.materialCode,
                      label: `${i.materialDescription} (${i.materialCode})`,
                    }))}
                  notFoundContent={inventory.length === 0 ? 'No materials available. Add materials in Inventory Management.' : 'No materials found'}
                  onChange={(value) => {
                    const material = inventory.find(i => i.materialCode === value);
                    if (material) {
                      bomForm.setFieldsValue({
                        componentDescription: material.materialDescription,
                      });
                    }
                  }}
                />
              </Form.Item>

              <Form.Item
                name="quantityPerUnit"
                label="Quantity Per Unit"
                rules={[{ required: true, message: 'Quantity required' }]}
                className="flex-1"
              >
                <InputNumber
                  className="w-full"
                  placeholder="Qty per unit"
                  min={1}
                />
              </Form.Item>
            </Space>

            <Form.Item
              name="componentDescription"
              label="Component Description"
            >
              <Input placeholder="Auto-filled from inventory" />
            </Form.Item>

            <Form.Item
              name="recipeId"
              label="Recipe ID"
              tooltip="Optional: Unique identifier for this recipe version"
            >
              <Input placeholder="e.g., REC-001" />
            </Form.Item>

            <Space className="w-full" size="large">
              <Form.Item
                name="effectiveDate"
                label="Effective Date"
                className="flex-1"
              >
                <DatePicker className="w-full" placeholder="Start date" />
              </Form.Item>

              <Form.Item
                name="expiryDate"
                label="Expiry Date"
                className="flex-1"
              >
                <DatePicker className="w-full" placeholder="End date (optional)" />
              </Form.Item>
            </Space>

            <Form.Item
              name="isActive"
              valuePropName="checked"
              initialValue={true}
            >
              <Checkbox>Active Recipe</Checkbox>
            </Form.Item>

            <Form.Item className="mb-0">
              <Button type="primary" htmlType="submit">
                Add to BOM
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </div>
  );
}
