'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Tag, Space, Dropdown, Alert, notification, Spin } from 'antd';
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
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import InventoryManagementTutorial from '@/components/tutorial/InventoryManagementTutorial';

const { TextArea } = Input;

export default function InventoryManagementPage() {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Inventory | null>(null);
  const [form] = Form.useForm();
  const { tenantId, isLoading: tenantLoading, session } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchInventory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchInventory = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {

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
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {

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
        // Check if low stock was detected after update
        if (data.data?.lowStockFlag) {
          const inventory = data.data;
          
          notification.warning({
            message: 'Low Stock Detected',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  Inventory updated successfully, but this material is now below the reorder level.
                </div>
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Stock Details:</div>
                  <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                    <div><strong>Material Code:</strong> {inventory.materialCode}</div>
                    <div><strong>Material:</strong> {inventory.materialDescription || 'N/A'}</div>
                    <div><strong>Available Quantity:</strong> {inventory.availableQty.toLocaleString()} {inventory.unitOfMeasure || 'units'}</div>
                    <div><strong>Reorder Level:</strong> {inventory.reorderLevel.toLocaleString()} {inventory.unitOfMeasure || 'units'}</div>
                    {inventory.shortageQty > 0 && (
                      <div style={{ color: '#ff4d4f', marginTop: '4px' }}>
                        <strong>Shortage Quantity:</strong> {inventory.shortageQty.toLocaleString()} {inventory.unitOfMeasure || 'units'}
                      </div>
                    )}
                    {inventory.suggestedOrderQty && (
                      <div style={{ color: '#52c41a', marginTop: '4px' }}>
                        <strong>Suggested Order Quantity:</strong> {inventory.suggestedOrderQty.toLocaleString()} {inventory.unitOfMeasure || 'units'}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                  Please consider creating a purchase order to replenish stock before it runs out.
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
          message.success(`Inventory ${editingItem ? 'updated' : 'added'} successfully`);
        }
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

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <InventoryManagementTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && inventory.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading inventory..." />
      </div>
    );
  }

  const columns: ColumnsType<Inventory> = [
    {
      title: 'Material Code',
      dataIndex: 'materialCode',
      key: 'materialCode',
      width: 140,
      fixed: 'left',
      ellipsis: true,
    },
    {
      title: 'Description',
      dataIndex: 'materialDescription',
      key: 'materialDescription',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 120,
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
      width: 140,
      align: 'right',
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
      width: 130,
      align: 'right',
      render: (qty, record) => `${qty.toLocaleString()} ${record.unitOfMeasure}`,
    },
    {
      title: 'Stock Status',
      key: 'stockStatus',
      width: 140,
      render: (_, record) => {
        const stockStatus = getStockStatus(record);
        return (
          <Space direction="vertical" size="small">
            <Tag color={stockStatus.color}>
              {stockStatus.text}
            </Tag>
            {record.lowStockFlag && (
              <Tag color="red">LOW STOCK</Tag>
            )}
          </Space>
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
      title: 'Max Stock',
      dataIndex: 'maxStockLevel',
      key: 'maxStockLevel',
      width: 120,
      align: 'right',
      render: (max, record) => max ? `${max.toLocaleString()} ${record.unitOfMeasure}` : '-',
    },
    {
      title: 'Consumption Rate',
      dataIndex: 'consumptionRate',
      key: 'consumptionRate',
      width: 150,
      align: 'right',
      render: (rate, record) => rate ? `${rate.toFixed(2)} ${record.unitOfMeasure}/day` : '-',
    },
    {
      title: 'Shortage Qty',
      dataIndex: 'shortageQty',
      key: 'shortageQty',
      width: 120,
      align: 'right',
      render: (qty, record) => qty > 0 ? (
        <Tag color="red">{qty.toLocaleString()} {record.unitOfMeasure}</Tag>
      ) : '-',
    },
    {
      title: 'Suggested Order',
      dataIndex: 'suggestedOrderQty',
      key: 'suggestedOrderQty',
      width: 140,
      align: 'right',
      render: (qty, record) => qty ? `${qty.toLocaleString()} ${record.unitOfMeasure}` : '-',
    },
    {
      title: 'Supplier',
      dataIndex: 'supplierName',
      key: 'supplierName',
      width: 150,
      ellipsis: true,
    },
    {
      title: 'Cost/Unit',
      dataIndex: 'costPerUnit',
      key: 'costPerUnit',
      width: 110,
      align: 'right',
      render: (cost) => cost ? `₹${cost.toFixed(2)}` : '-',
      sorter: (a, b) => (a.costPerUnit || 0) - (b.costPerUnit || 0),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      fixed: 'right',
      align: 'center',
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
          className="[&_.ant-table-thead>tr>th]:whitespace-nowrap [&_.ant-table-thead>tr>th]:bg-gray-50 [&_.ant-table-thead>tr>th]:font-semibold"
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

          <Space className="w-full" size="large">
            <Form.Item
              name="maxStockLevel"
              label="Max Stock Level"
              tooltip="Maximum stock capacity for this material"
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Maximum stock" min={0} />
            </Form.Item>

            <Form.Item
              name="consumptionRate"
              label="Consumption Rate (per day)"
              tooltip="Auto-calculated from material order history"
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Auto-calculated" disabled />
            </Form.Item>
          </Space>

          {editingItem && (
            <>
              <Space className="w-full" size="large">
                <Form.Item
                  label="Low Stock Flag"
                  className="flex-1"
                >
                  <Tag color={editingItem.lowStockFlag ? 'red' : 'green'}>
                    {editingItem.lowStockFlag ? 'LOW STOCK' : 'OK'}
                  </Tag>
                </Form.Item>
                <Form.Item
                  label="Shortage Quantity"
                  className="flex-1"
                >
                  <Input value={editingItem.shortageQty || 0} disabled />
                </Form.Item>
              </Space>
              <Form.Item
                label="Suggested Order Quantity"
                tooltip="Recommended quantity to order to reach max stock level"
              >
                <Input value={editingItem.suggestedOrderQty || '-'} disabled />
              </Form.Item>
            </>
          )}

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
