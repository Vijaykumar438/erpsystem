'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Tag, Space, Tabs, Card, DatePicker, notification, Popconfirm } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  AppstoreAddOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { Product, BOM, Inventory } from '@/lib/types';
import dayjs from 'dayjs';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ProductsBOMTutorial from '@/components/tutorial/ProductsBOMTutorial';
import { MAX_BOM_MATERIALS, RAW_MATERIAL_CODES } from '@/lib/utils/raw-materials';

export default function ProductMasterPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [boms, setBoms] = useState<BOM[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [bomModalOpen, setBomModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [bomForm] = Form.useForm();
  const { tenantId, isLoading: tenantLoading, session, isTenantAdmin, isSuperAdmin } = useTenantId();
  const { isTutorialMode } = useTutorialStore();
  const canDeleteRecords = isTenantAdmin || isSuperAdmin;

  const showDeleteRestrictedNotification = () => {
    notification.warning({
      message: 'Delete Restricted',
      description: 'Only Tenant Admin or Super Admin can delete records.',
      placement: 'topRight',
    });
  };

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

  // Sync form when selectedProduct changes
  useEffect(() => {
    if (bomModalOpen && selectedProduct) {
      bomForm.setFieldsValue({
        productCode: selectedProduct,
      });
    }
  }, [selectedProduct, bomModalOpen, bomForm]);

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
      const response = await api.get(`/api/bom?tenantId=${tenantId}&includeInactive=true`);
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

  const handleAddBOM = () => {
    setSelectedProduct(null);
    bomForm.resetFields();
    setBomModalOpen(true);
  };

  const handleManageBOM = (productCode: string) => {
    setSelectedProduct(productCode);
    bomForm.resetFields();
    setBomModalOpen(true);
  };

  const handleAddBOMItem = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    if (!values.productCode || !values.productCode.trim()) {
      message.error('Product code is required');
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
      const productCode = values.productCode.trim();
      const productDescription = values.productDescription?.trim() || productCode;

      const bomData = {
        tenantId,
        productCode,
        productDescription,
        materialCode: values.materialCode,
        componentDescription: values.componentDescription || inventory.find(i => i.materialCode === values.materialCode)?.materialDescription || '',
        quantityPerUnit: values.quantityPerUnit,
        recipeId: values.recipeId || null,
        effectiveDate: values.effectiveDate ? values.effectiveDate.format('YYYY-MM-DD') : null,
        expiryDate: values.expiryDate ? values.expiryDate.format('YYYY-MM-DD') : null,
        createdBy: session?.user?.email,
      };

      const response = await api.post('/api/bom', bomData);

      const data = await response.json();
      if (data.success) {
        message.success('BOM item added successfully');
        
        // Refresh data first
        await fetchBOMs();
        await fetchProducts();
        
        // If this was a new product, set selectedProduct and preserve productCode in form
        if (!selectedProduct) {
          // First set the form values to preserve productCode
          bomForm.setFieldsValue({
            productCode: productCode,
            productDescription: productDescription,
            materialCode: undefined,
            quantityPerUnit: undefined,
            componentDescription: undefined,
            recipeId: undefined,
            effectiveDate: undefined,
            expiryDate: undefined,
          });
          // Then set selectedProduct (this will trigger re-render and hide productCode field)
          setSelectedProduct(productCode);
        } else {
          // For existing product, reset only material fields, preserve productCode
          bomForm.setFieldsValue({
            materialCode: undefined,
            quantityPerUnit: undefined,
            componentDescription: undefined,
            recipeId: undefined,
            effectiveDate: undefined,
            expiryDate: undefined,
          });
        }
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
            description: data.message || 'Only the following raw materials are allowed: BALL-GREEN, BALL-BLUE, BALL-ORANGE',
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
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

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
        fetchProducts();
      }
    } catch (error) {
      message.error('Failed to delete BOM item');
    }
  };

  const handleDeleteProduct = async (productCode: string) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

    try {
      if (!tenantId) {
        message.error('Please select a tenant');
        return;
      }

      const response = await api.delete(`/api/products/${productCode}?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        message.success('Product deleted');
        if (selectedProduct === productCode) {
          setSelectedProduct(null);
          setBomModalOpen(false);
          bomForm.resetFields();
        }
        await fetchBOMs();
        await fetchProducts();
      } else {
        message.error(data.message || 'Failed to delete product');
      }
    } catch (error) {
      message.error('Failed to delete product');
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
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<AppstoreAddOutlined />}
            onClick={() => handleManageBOM(record.productCode)}
          >
            BOM
          </Button>
          {canDeleteRecords ? (
            <Popconfirm
              title="Delete Product"
              description={`Delete product ${record.productCode} and all its BOM rows?`}
              okText="Delete"
              okButtonProps={{ danger: true }}
              cancelText="Cancel"
              onConfirm={() => handleDeleteProduct(record.productCode)}
            >
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          ) : (
            <Button size="small" danger icon={<DeleteOutlined />} onClick={showDeleteRestrictedNotification} />
          )}
        </Space>
      ),
    },
  ];

  const bomColumns: ColumnsType<BOM> = [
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
          onClick={handleAddBOM}
          size="large"
        >
          Add BOM
        </Button>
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

      {/* BOM Configuration Modal */}
      <Modal
        title={selectedProduct ? `BOM Configuration - ${selectedProduct}` : 'Add BOM Item'}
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
          {(() => {
            // Show table if selectedProduct is set OR if form has productCode value
            const productCode = selectedProduct || bomForm.getFieldValue('productCode') || '';
            const currentBOMs = productCode ? getProductBOMs(productCode) : [];
            
            if (currentBOMs.length > 0) {
              return (
                <>
                  <h3 className="text-lg font-semibold mb-4">Current BOM Items</h3>
                  <Table
                    columns={bomColumns}
                    dataSource={currentBOMs}
                    rowKey="bomId"
                    pagination={false}
                    size="small"
                  />
                </>
              );
            }
            return null;
          })()}

          <h3 className="text-lg font-semibold mt-6 mb-4">{selectedProduct ? 'Add BOM Item' : 'Create New Product & Add BOM Item'}</h3>
          <Form
            form={bomForm}
            layout="vertical"
            onFinish={handleAddBOMItem}
            initialValues={{
              productCode: selectedProduct || '',
            }}
          >
            {/* Always keep productCode field in form, but show/hide based on selectedProduct */}
            <Form.Item
              name="productCode"
              label={!selectedProduct ? "Product Code" : undefined}
              rules={[{ required: true, message: 'Product code is required' }]}
              hidden={!!selectedProduct}
            >
              <Input placeholder="e.g., BOTTLE-ORANGE-500ML" />
            </Form.Item>

            {/* Show product code as display when selectedProduct is set */}
            {selectedProduct && (
              <div className="mb-4">
                <label className="text-sm text-gray-600">Product Code</label>
                <div className="text-base font-medium">{selectedProduct}</div>
              </div>
            )}

            {/* Product Description - only show for new products */}
            {!selectedProduct && (
              <Form.Item
                name="productDescription"
                label="Product Description"
              >
                <Input placeholder="Enter product description (optional)" />
              </Form.Item>
            )}
            <Space className="w-full" size="large">
              <Form.Item
                name="materialCode"
                label="Material"
                rules={[{ required: true, message: 'Material required' }]}
                className="flex-1"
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
                      const productCode = selectedProduct || bomForm.getFieldValue('productCode') || '';
                      const existingBOMs = getProductBOMs(productCode);
                      return !existingBOMs.some(bom => bom.materialCode === i.materialCode);
                    })
                    .map(i => ({
                      value: i.materialCode,
                      label: `${i.materialDescription} (${i.materialCode})`,
                    }))}
                  notFoundContent="No materials available"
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
              hidden
            >
              <Input />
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

            <Form.Item className="mb-0">
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                disabled={(() => {
                  const productCode = selectedProduct || bomForm.getFieldValue('productCode') || '';
                  const materialCount = getProductMaterialCount(productCode);
                  return materialCount >= MAX_BOM_MATERIALS && !!selectedProduct;
                })()}
              >
                {selectedProduct ? 'Add to BOM' : 'Create Product & Add BOM Item'}
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </div>
  );
}
