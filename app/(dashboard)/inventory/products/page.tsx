'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Tag, Space, Tabs, Card } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  AppstoreAddOutlined,
} from '@ant-design/icons';
import { Product, BOM, Inventory } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';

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

  useEffect(() => {
    if (!tenantLoading && tenantId) {
      fetchProducts();
      fetchBOMs();
      fetchInventory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading]);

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
        setInventory(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load inventory', error);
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
    try {
      const response = await fetch('/api/bom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productCode: selectedProduct,
          ...values,
        }),
      });

      const data = await response.json();
      if (data.success) {
        message.success('BOM item added successfully');
        bomForm.resetFields();
        fetchBOMs();
      } else {
        message.error(data.message || 'Failed to add BOM item');
      }
    } catch (error) {
      message.error('Failed to add BOM item');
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
      title: 'Material Code',
      dataIndex: 'materialCode',
      key: 'materialCode',
    },
    {
      title: 'Material Description',
      key: 'materialDescription',
      render: (_, record) => {
        const material = inventory.find(i => i.materialCode === record.materialCode);
        return material?.materialDescription || record.materialCode;
      },
    },
    {
      title: 'Qty Per Unit',
      dataIndex: 'quantityPerUnit',
      key: 'quantityPerUnit',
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
        title={`BOM Configuration - ${selectedProduct}`}
        open={bomModalOpen}
        onCancel={() => setBomModalOpen(false)}
        footer={null}
        width={800}
      >
        <div className="mt-4">
          <h3 className="text-lg font-semibold mb-4">Current BOM Items</h3>
          <Table
            columns={bomColumns}
            dataSource={getProductBOMs(selectedProduct || '')}
            rowKey="bomId"
            pagination={false}
            size="small"
          />

          <h3 className="text-lg font-semibold mt-6 mb-4">Add BOM Item</h3>
          <Form
            form={bomForm}
            layout="inline"
            onFinish={handleAddBOMItem}
          >
            <Form.Item
              name="materialCode"
              rules={[{ required: true, message: 'Material required' }]}
              style={{ width: '40%' }}
            >
              <Select
                placeholder="Select material"
                options={inventory.map(i => ({
                  value: i.materialCode,
                  label: `${i.materialDescription} (${i.materialCode})`,
                }))}
              />
            </Form.Item>

            <Form.Item
              name="quantityPerUnit"
              rules={[{ required: true, message: 'Quantity required' }]}
              style={{ width: '25%' }}
            >
              <InputNumber
                className="w-full"
                placeholder="Qty per unit"
                min={1}
              />
            </Form.Item>

            <Form.Item>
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
