'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  MoreOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CarOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { ShippingSchedule, SalesOrder } from '@/lib/types';
import { useAuthStore } from '@/lib/store/authStore';
import { useTenantStore } from '@/lib/store/tenantStore';
import { api } from '@/lib/utils/api-client';

const { TextArea } = Input;

export default function ShippingPage() {
  const [shipments, setShipments] = useState<ShippingSchedule[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState<ShippingSchedule | null>(null);
  const [form] = Form.useForm();
  const { session } = useAuthStore();
  const { selectedTenantId } = useTenantStore();

  useEffect(() => {
    fetchShipments();
    fetchSalesOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTenantId]); // Re-fetch when tenant changes

  const fetchShipments = async () => {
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

      const response = await api.get(`/api/orders/shipping?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setShipments(data.data || []);
      } else {
        message.error(data.message || 'Failed to load shipments');
      }
    } catch (error) {
      message.error('Failed to load shipments');
    } finally {
      setLoading(false);
    }
  };

  const fetchSalesOrders = async () => {
    try {
      const tenantId = session?.user?.role === 'super_admin' 
        ? selectedTenantId 
        : session?.user?.tenantId;
      
      if (!tenantId) return;

      const response = await api.get(`/api/orders/sales-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        // Only show completed sales orders
        const availableOrders = (data.data || []).filter((so: SalesOrder) =>
          so.status === 'completed' || so.status === 'in_production'
        );
        setSalesOrders(availableOrders);
      }
    } catch (error) {
      console.error('Failed to load sales orders');
    }
  };

  const handleAdd = () => {
    setEditingShipment(null);
    form.resetFields();
    form.setFieldsValue({
      dispatchDate: dayjs(),
    });
    setModalOpen(true);
  };

  const handleEdit = (shipment: ShippingSchedule) => {
    setEditingShipment(shipment);
    form.setFieldsValue({
      ...shipment,
      dispatchDate: dayjs(shipment.dispatchDate),
    });
    setModalOpen(true);
  };

  const handleDelete = (shipment: ShippingSchedule) => {
    Modal.confirm({
      title: 'Delete Shipment',
      content: `Are you sure you want to delete shipment ${shipment.shippingId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          const tenantId = session?.user?.role === 'super_admin' 
            ? selectedTenantId 
            : session?.user?.tenantId;
          
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }

          const response = await api.delete(`/api/orders/shipping/${shipment.shippingId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Shipment deleted successfully');
            fetchShipments();
          } else {
            message.error(data.message || 'Failed to delete shipment');
          }
        } catch (error) {
          message.error('Failed to delete shipment');
        }
      },
    });
  };

  const handleDispatch = async (shipment: ShippingSchedule) => {
    try {
      const tenantId = session?.user?.role === 'super_admin' 
        ? selectedTenantId 
        : session?.user?.tenantId;
      
      if (!tenantId) {
        message.error('Please select a tenant');
        return;
      }

      const response = await api.put(`/api/orders/shipping/${shipment.shippingId}?tenantId=${tenantId}`, {
        status: 'in_transit',
        dispatchedAt: new Date().toISOString(),
        tenantId,
      });
      const data = await response.json();
      if (data.success) {
        message.success('Shipment dispatched successfully');
        fetchShipments();
      } else {
        message.error(data.message || 'Failed to dispatch shipment');
      }
    } catch (error) {
      message.error('Failed to dispatch shipment');
    }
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

      const shipmentData = {
        ...values,
        tenantId,
        dispatchDate: values.dispatchDate.toISOString(),
        createdBy: session?.user?.email,
      };

      const url = editingShipment
        ? `/api/orders/shipping/${editingShipment.shippingId}?tenantId=${tenantId}`
        : '/api/orders/shipping';
      
      const response = editingShipment
        ? await api.put(url, shipmentData)
        : await api.post(url, shipmentData);

      const data = await response.json();
      if (data.success) {
        message.success(`Shipment ${editingShipment ? 'updated' : 'created'} successfully`);
        setModalOpen(false);
        fetchShipments();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save shipment');
    } finally {
      setLoading(false);
    }
  };

  const handleSalesOrderChange = (soId: string) => {
    const so = salesOrders.find(s => s.salesOrderId === soId);
    if (so) {
      form.setFieldsValue({
        quantity: so.quantity,
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'default',
      planned: 'blue',
      in_transit: 'processing',
      delivered: 'success',
      pod_received: 'success',
    };
    return colors[status] || 'default';
  };

  const getActionMenuItems = (shipment: ShippingSchedule): MenuProps['items'] => {
    const items: MenuProps['items'] = [
      {
        key: 'view',
        icon: <EyeOutlined />,
        label: 'View Details',
        onClick: () => message.info('View details coming soon'),
      },
      {
        key: 'edit',
        icon: <EditOutlined />,
        label: 'Edit Shipment',
        onClick: () => handleEdit(shipment),
        disabled: shipment.status === 'delivered' || shipment.status === 'in_transit',
      },
    ];

    if (shipment.status === 'planned') {
      items.push({
        key: 'dispatch',
        icon: <CarOutlined />,
        label: 'Dispatch Now',
        onClick: () => handleDispatch(shipment),
      });
    }

    items.push({ type: 'divider' });
    items.push({
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Shipment',
      danger: true,
      onClick: () => handleDelete(shipment),
      disabled: shipment.status !== 'draft' && shipment.status !== 'planned',
    });

    return items;
  };

  const columns: ColumnsType<ShippingSchedule> = [
    {
      title: 'Ship ID',
      dataIndex: 'shippingId',
      key: 'shippingId',
      width: 100,
      fixed: 'left',
    },
    {
      title: 'Sales Order',
      dataIndex: 'salesOrderId',
      key: 'salesOrderId',
      width: 100,
    },
    {
      title: 'Vehicle',
      dataIndex: 'vehicleNumber',
      key: 'vehicleNumber',
    },
    {
      title: 'Driver',
      dataIndex: 'driverName',
      key: 'driverName',
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (qty) => qty.toLocaleString(),
    },
    {
      title: 'Destination',
      dataIndex: 'destination',
      key: 'destination',
      ellipsis: true,
    },
    {
      title: 'Dispatch Date',
      dataIndex: 'dispatchDate',
      key: 'dispatchDate',
      render: (date) => dayjs(date).format('MMM DD, YYYY HH:mm'),
      sorter: (a, b) => new Date(a.dispatchDate).getTime() - new Date(b.dispatchDate).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Draft', value: 'draft' },
        { text: 'Planned', value: 'planned' },
        { text: 'In Transit', value: 'in_transit' },
        { text: 'Delivered', value: 'delivered' },
      ],
      onFilter: (value, record) => record.status === value,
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
        <h1 className="text-3xl font-bold text-gray-800">Shipping Schedule</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          Create Shipping Schedule
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={shipments}
          rowKey="shippingId"
          loading={loading}
          scroll={{ x: 1400 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} shipments`,
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingShipment ? 'Edit Shipping Schedule' : 'Create Shipping Schedule'}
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
            name="salesOrderId"
            label="Sales Order Selection"
            rules={[{ required: true, message: 'Sales order is required' }]}
          >
            <Select
              placeholder="Select sales order"
              onChange={handleSalesOrderChange}
              options={salesOrders.map((so) => ({
                value: so.salesOrderId,
                label: `${so.salesOrderId} - ${so.productCode} (${so.quantity} units)`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="dispatchDate"
            label="Dispatch Date & Time"
            rules={[{ required: true, message: 'Dispatch date is required' }]}
          >
            <DatePicker showTime className="w-full" />
          </Form.Item>

          <h3 className="text-md font-semibold mb-3 mt-6">Vehicle Information</h3>
          
          <Form.Item
            name="vehicleNumber"
            label="Vehicle Number"
            rules={[{ required: true, message: 'Vehicle number is required' }]}
          >
            <Input placeholder="e.g., TN-01-AB-1234" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="driverName"
              label="Driver Name"
              rules={[{ required: true, message: 'Driver name is required' }]}
              className="flex-1"
            >
              <Input placeholder="Enter driver name" />
            </Form.Item>

            <Form.Item
              name="driverContact"
              label="Driver Contact"
              rules={[{ required: true, message: 'Contact is required' }]}
              className="flex-1"
            >
              <Input placeholder="+91-9876543210" />
            </Form.Item>
          </Space>

          <Form.Item
            name="destination"
            label="Destination"
            rules={[{ required: true, message: 'Destination is required' }]}
          >
            <TextArea rows={2} placeholder="Enter delivery address" />
          </Form.Item>

          <Form.Item
            name="quantity"
            label="Quantity to Ship"
            rules={[
              { required: true, message: 'Quantity is required' },
              { type: 'number', min: 1, message: 'Quantity must be at least 1' },
            ]}
          >
            <InputNumber className="w-full" placeholder="Enter quantity" min={1} />
          </Form.Item>

          <Form.Item
            name="shippingNotes"
            label="Shipping Notes"
          >
            <TextArea rows={2} placeholder="Optional shipping notes" />
          </Form.Item>

          {editingShipment && (
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                <Select.Option value="draft">Draft</Select.Option>
                <Select.Option value="planned">Planned</Select.Option>
                <Select.Option value="in_transit">In Transit</Select.Option>
                <Select.Option value="delivered">Delivered</Select.Option>
                <Select.Option value="pod_received">POD Received</Select.Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingShipment ? 'Update Schedule' : 'Save'}
              </Button>
              {!editingShipment && (
                <Button type="primary" htmlType="submit" loading={loading} icon={<CarOutlined />}>
                  Dispatch Now
                </Button>
              )}
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
