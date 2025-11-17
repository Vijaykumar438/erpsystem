'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Tag, Space, Dropdown, Alert } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  MoreOutlined,
  EditOutlined,
  WarningOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { Inventory } from '@/lib/types';
import { useAuthStore } from '@/lib/store/authStore';
import { useTenantStore } from '@/lib/store/tenantStore';
import { api } from '@/lib/utils/api-client';

const { TextArea } = Input;

export default function InventoryManagementPage() {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Inventory | null>(null);
  const [form] = Form.useForm();
  const { session } = useAuthStore();
  const { selectedTenantId } = useTenantStore();

  useEffect(() => {
    fetchInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTenantId]); // Re-fetch when tenant changes

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const tenantId = session?.user?.role === 'super_admin' 
        ? selectedTenantId 
        : session?.user?.tenantId;
      
      if (!tenantId) {
        if (session?.user?.role === 'super_admin') {
          message.warning('Please select a tenant from the header dropdown');
        } else {
          message.error('Tenant ID not found in session');
        }
        return;
      }

      const response = await api.get(`/api/inventory?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setInventory(data.data || []);
      } else {
        message.error(data.message || 'Failed to load inventory');
      }
    } catch (error) {
      message.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (item: Inventory) => {
    setEditingItem(item);
    form.setFieldsValue(item);
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const tenantId = session?.user?.role === 'super_admin' 
        ? selectedTenantId 
        : session?.user?.tenantId;
      
      if (!tenantId) {
        message.error('Please select a tenant');
        setLoading(false);
        return;
      }

      const itemData = {
        ...values,
        tenantId,
        updatedBy: session?.user?.email,
      };

      const url = editingItem
        ? `/api/inventory/${editingItem.materialCode}?tenantId=${tenantId}`
        : '/api/inventory';
      
      const response = editingItem
        ? await api.put(url, itemData)
        : await api.post(url, itemData);

      const data = await response.json();
      if (data.success) {
        message.success(`Inventory ${editingItem ? 'updated' : 'added'} successfully`);
        setModalOpen(false);
        fetchInventory();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save inventory');
    } finally {
      setLoading(false);
    }
  };

  const getStockStatus = (item: Inventory) => {
    const percentage = (item.availableQty / item.reorderLevel) * 100;
    if (percentage < 50) {
      return { status: 'critical', color: 'red', icon: '🔴', text: 'Critical Low' };
    } else if (percentage < 100) {
      return { status: 'low', color: 'orange', icon: '🟡', text: 'Low Stock' };
    } else {
      return { status: 'adequate', color: 'green', icon: '🟢', text: 'Adequate' };
    }
  };

  const getActionMenuItems = (item: Inventory): MenuProps['items'] => [
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Update Stock',
      onClick: () => handleEdit(item),
    },
  ];

  const lowStockCount = inventory.filter(item => item.availableQty < item.reorderLevel).length;

  const columns: ColumnsType<Inventory> = [
    {
      title: 'Material Code',
      dataIndex: 'materialCode',
      key: 'materialCode',
      width: 150,
      fixed: 'left',
    },
    {
      title: 'Description',
      dataIndex: 'materialDescription',
      key: 'materialDescription',
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      filters: [
        { text: 'Raw Material', value: 'Raw Material' },
        { text: 'Packaging', value: 'Packaging' },
      ],
      onFilter: (value, record) => record.category === value,
    },
    {
      title: 'Available Stock',
      dataIndex: 'availableQty',
      key: 'availableQty',
      sorter: (a, b) => a.availableQty - b.availableQty,
      render: (qty, record) => {
        const stockStatus = getStockStatus(record);
        return (
          <Space>
            <span>{stockStatus.icon}</span>
            <span className={stockStatus.status === 'critical' ? 'font-bold text-red-600' : ''}>
              {qty.toLocaleString()} {record.unitOfMeasure}
            </span>
          </Space>
        );
      },
    },
    {
      title: 'Reorder Level',
      dataIndex: 'reorderLevel',
      key: 'reorderLevel',
      render: (qty, record) => `${qty.toLocaleString()} ${record.unitOfMeasure}`,
    },
    {
      title: 'Stock Status',
      key: 'stockStatus',
      render: (_, record) => {
        const stockStatus = getStockStatus(record);
        return (
          <Tag color={stockStatus.color}>
            {stockStatus.text}
          </Tag>
        );
      },
      filters: [
        { text: 'Critical Low', value: 'critical' },
        { text: 'Low Stock', value: 'low' },
        { text: 'Adequate', value: 'adequate' },
      ],
      onFilter: (value, record) => getStockStatus(record).status === value,
    },
    {
      title: 'Supplier',
      dataIndex: 'supplierName',
      key: 'supplierName',
    },
    {
      title: 'Cost/Unit',
      dataIndex: 'costPerUnit',
      key: 'costPerUnit',
      render: (cost) => cost ? `₹${cost.toFixed(2)}` : '-',
      sorter: (a, b) => (a.costPerUnit || 0) - (b.costPerUnit || 0),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      fixed: 'right',
      render: (_, record) => (
        <Dropdown menu={{ items: getActionMenuItems(record) }} trigger={['click']}>
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Inventory Management</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          Add Material
        </Button>
      </div>

      {lowStockCount > 0 && (
        <Alert
          message={`${lowStockCount} materials below reorder level`}
          description="Click on Reorder Module to view suggestions"
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          className="mb-4"
          closable
        />
      )}

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={inventory}
          rowKey="materialCode"
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} materials`,
            pageSizeOptions: ['10', '25', '50', '100'],
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingItem ? 'Update Inventory' : 'Add New Material'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          <Form.Item
            name="materialCode"
            label="Material Code"
            rules={[{ required: true, message: 'Material code is required' }]}
          >
            <Input placeholder="e.g., MAT-BALL-ORG" disabled={!!editingItem} />
          </Form.Item>

          <Form.Item
            name="materialDescription"
            label="Description"
            rules={[{ required: true, message: 'Description is required' }]}
          >
            <Input placeholder="Enter material description" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="category"
              label="Category"
              rules={[{ required: true, message: 'Category is required' }]}
              className="flex-1"
            >
              <Select
                placeholder="Select category"
                options={[
                  { value: 'Raw Material', label: 'Raw Material' },
                  { value: 'Packaging', label: 'Packaging' },
                  { value: 'Consumables', label: 'Consumables' },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="unitOfMeasure"
              label="Unit of Measure"
              rules={[{ required: true, message: 'Unit is required' }]}
              className="flex-1"
            >
              <Select
                placeholder="Select unit"
                options={[
                  { value: 'pieces', label: 'Pieces' },
                  { value: 'kg', label: 'Kilograms' },
                  { value: 'liters', label: 'Liters' },
                  { value: 'meters', label: 'Meters' },
                ]}
              />
            </Form.Item>
          </Space>

          <Space className="w-full" size="large">
            <Form.Item
              name="availableQty"
              label="Available Quantity"
              rules={[
                { required: true, message: 'Quantity is required' },
                { type: 'number', min: 0, message: 'Quantity cannot be negative' },
              ]}
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Current stock" min={0} />
            </Form.Item>

            <Form.Item
              name="reorderLevel"
              label="Reorder Level"
              rules={[
                { required: true, message: 'Reorder level is required' },
                { type: 'number', min: 1, message: 'Reorder level must be at least 1' },
              ]}
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Minimum stock" min={1} />
            </Form.Item>
          </Space>

          <Form.Item
            name="supplierName"
            label="Supplier Name"
          >
            <Input placeholder="Enter supplier name" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="leadTimeDays"
              label="Lead Time (days)"
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Delivery time" min={1} />
            </Form.Item>

            <Form.Item
              name="costPerUnit"
              label="Cost Per Unit"
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Unit cost" min={0.01} step={0.01} prefix="₹" />
            </Form.Item>
          </Space>

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingItem ? 'Update Inventory' : 'Add Material'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
