'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown, notification } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  MoreOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { SalesOrder, Product, CustomerOrder } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import SalesOrdersTutorial from '@/components/tutorial/SalesOrdersTutorial';

const { TextArea } = Input;

export default function SalesOrdersPage() {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<SalesOrder | null>(null);
  const [form] = Form.useForm();
  const { tenantId, isLoading: tenantLoading, session } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    if (!tenantLoading && tenantId) {
      fetchOrders();
      fetchProducts();
      fetchCustomerOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading]);

  const fetchOrders = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/orders/sales-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setOrders(data.data || []);
      } else {
        message.error(data.message || 'Failed to load sales orders');
      }
    } catch (error) {
      message.error('Failed to load sales orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/products?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setProducts(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load products');
    }
  };

  const fetchCustomerOrders = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/orders/customer-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        // Show approved, in_production, or submitted customer orders
        const availableOrders = (data.data || []).filter((co: CustomerOrder) => 
          ['approved', 'in_production', 'submitted'].includes(co.status)
        );
        setCustomerOrders(availableOrders);
      }
    } catch (error) {
      console.error('Failed to load customer orders');
    }
  };

  const handleAdd = () => {
    setEditingOrder(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (order: SalesOrder) => {
    setEditingOrder(order);
    form.setFieldsValue({
      ...order,
      dueDate: dayjs(order.dueDate),
    });
    setModalOpen(true);
  };

  const handleDelete = (order: SalesOrder) => {
    Modal.confirm({
      title: 'Delete Sales Order',
      content: `Are you sure you want to delete sales order ${order.salesOrderId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }

          const response = await api.delete(`/api/orders/sales-orders/${order.salesOrderId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Sales order deleted successfully');
            fetchOrders();
          } else {
            message.error(data.message || 'Failed to delete sales order');
          }
        } catch (error) {
          message.error('Failed to delete sales order');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {

      const orderData = {
        ...values,
        tenantId,
        dueDate: values.dueDate.toISOString(),
        createdBy: session?.user?.email,
      };

      const url = editingOrder
        ? `/api/orders/sales-orders/${editingOrder.salesOrderId}?tenantId=${tenantId}`
        : '/api/orders/sales-orders';
      
      const response = editingOrder
        ? await api.put(url, orderData)
        : await api.post(url, orderData);

      const data = await response.json();
      if (data.success) {
        // Check if sales order was released and has material order shortages
        if (data.productionOrder?.materialOrders) {
          const materialOrders = data.productionOrder.materialOrders;
          const shortages = materialOrders.filter((mo: any) => mo.shortageFlag === true);
          
          if (shortages.length > 0) {
            const shortageList = shortages.map((mo: any, index: number) => (
              <div key={index} style={{ marginBottom: '8px', padding: '4px 0', borderBottom: index < shortages.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
                <div style={{ fontWeight: 500, color: '#262626' }}>{mo.materialCode}</div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '2px' }}>
                  Material Order: {mo.materialOrderId}
                </div>
                <div style={{ fontSize: '12px', color: '#ff4d4f', marginTop: '2px' }}>
                  Quantity Required: {mo.quantityRequired.toLocaleString()}
                </div>
              </div>
            ));

            notification.warning({
              message: 'Material Shortages Detected in Production Order',
              description: (
                <div>
                  <div style={{ marginBottom: '12px', color: '#262626' }}>
                    Sales order released successfully. Production order created with {materialOrders.length} material order(s), but {shortages.length} material(s) have shortages.
                  </div>
                  <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {shortageList}
                  </div>
                  <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                    Please check inventory levels and resolve shortages before starting production.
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
            message.success(`Sales order ${editingOrder ? 'updated' : 'created'} successfully. Production order created with ${materialOrders.length} material order(s).`);
          }
        } else {
          message.success(`Sales order ${editingOrder ? 'updated' : 'created'} successfully`);
        }
        setModalOpen(false);
        fetchOrders();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save sales order');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerOrderChange = (customerOrderId: string) => {
    const customerOrder = customerOrders.find(co => co.customerOrderId === customerOrderId);
    if (customerOrder) {
      const product = products.find(p => p.productCode === customerOrder.productCode);
      form.setFieldsValue({
        productCode: customerOrder.productCode,
        productDescription: product?.description || product?.productName || '',
        quantity: customerOrder.quantity,
      });
    }
  };

  const handleProductChange = (productCode: string) => {
    const product = products.find(p => p.productCode === productCode);
    if (product) {
      form.setFieldsValue({
        productDescription: product.description || product.productName || '',
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'default',
      approved: 'success',
      in_production: 'processing',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'default',
      normal: 'blue',
      high: 'orange',
    };
    return colors[priority] || 'default';
  };

  const getActionMenuItems = (order: SalesOrder): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: 'View Details',
      onClick: () => message.info('View details coming soon'),
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit Order',
      onClick: () => handleEdit(order),
      disabled: order.status === 'completed' || order.status === 'cancelled',
    },
    { type: 'divider' },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Order',
      danger: true,
      onClick: () => handleDelete(order),
      disabled: order.status === 'in_production' || order.status === 'completed',
    },
  ];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <SalesOrdersTutorial />;
  }

  const columns: ColumnsType<SalesOrder> = [
    {
      title: 'SO ID',
      dataIndex: 'salesOrderId',
      key: 'salesOrderId',
      width: 100,
      fixed: 'left',
    },
    {
      title: 'Customer Order',
      dataIndex: 'customerOrderId',
      key: 'customerOrderId',
      width: 120,
    },
    {
      title: 'Product',
      dataIndex: 'productCode',
      key: 'productCode',
      render: (code) => {
        const product = products.find((p) => p.productCode === code);
        return product?.productName || code;
      },
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      sorter: (a, b) => a.quantity - b.quantity,
      render: (qty) => qty.toLocaleString(),
    },
    {
      title: 'Manufacturing Plant',
      dataIndex: 'manufacturingPlant',
      key: 'manufacturingPlant',
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date) => dayjs(date).format('MMM DD, YYYY'),
      sorter: (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority) => (
        <Tag color={getPriorityColor(priority)}>
          {priority.toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Low', value: 'low' },
        { text: 'Normal', value: 'normal' },
        { text: 'High', value: 'high' },
      ],
      onFilter: (value, record) => record.priority === value,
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
        { text: 'Pending', value: 'pending' },
        { text: 'Approved', value: 'approved' },
        { text: 'In Production', value: 'in_production' },
        { text: 'Completed', value: 'completed' },
        { text: 'Cancelled', value: 'cancelled' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Approved By',
      dataIndex: 'approvedBy',
      key: 'approvedBy',
      render: (approvedBy) => approvedBy || '-',
    },
    {
      title: 'Approval Date',
      dataIndex: 'approvalDate',
      key: 'approvalDate',
      render: (date) => date ? dayjs(date).format('MMM DD, YYYY HH:mm') : '-',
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
        <h1 className="text-3xl font-bold text-gray-800">Sales Orders</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          New Sales Order
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="salesOrderId"
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} sales orders`,
            pageSizeOptions: ['10', '25', '50', '100'],
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingOrder ? 'Edit Sales Order' : 'Create Sales Order'}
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
            name="customerOrderId"
            label="Customer Order"
            rules={[{ required: true, message: 'Customer order is required' }]}
          >
            <Select
              placeholder="Select customer order"
              onChange={handleCustomerOrderChange}
              options={customerOrders.map((co) => ({
                value: co.customerOrderId,
                label: `${co.customerOrderId} - ${co.customerName} (${co.quantity} units)`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="productCode"
            label="Product"
            rules={[{ required: true, message: 'Product is required' }]}
          >
            <Select
              placeholder="Select product"
              options={products.map((p) => ({
                value: p.productCode,
                label: `${p.productName} (${p.productCode})`,
              }))}
              onChange={handleProductChange}
            />
          </Form.Item>

          <Form.Item
            name="productDescription"
            label="Product Description"
          >
            <Input placeholder="Optional product description" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="quantity"
              label="Quantity"
              rules={[
                { required: true, message: 'Quantity is required' },
                { type: 'number', min: 1, message: 'Quantity must be at least 1' },
              ]}
              className="flex-1"
            >
              <InputNumber className="w-full" placeholder="Enter quantity" min={1} />
            </Form.Item>

            <Form.Item
              name="dueDate"
              label="Due Date"
              rules={[{ required: true, message: 'Due date is required' }]}
              className="flex-1"
            >
              <DatePicker className="w-full" />
            </Form.Item>
          </Space>

          <Form.Item
            name="manufacturingPlant"
            label="Manufacturing Plant"
            rules={[{ required: true, message: 'Manufacturing plant is required' }]}
          >
            <Select
              placeholder="Select manufacturing plant"
              options={[
                { value: 'Plant 1 - Chennai', label: 'Plant 1 - Chennai' },
                { value: 'Plant 2 - Bangalore', label: 'Plant 2 - Bangalore' },
                { value: 'Plant 3 - Mumbai', label: 'Plant 3 - Mumbai' },
              ]}
            />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="transportMode"
              label="Transport Mode"
              rules={[{ required: true, message: 'Transport mode is required' }]}
              className="flex-1"
            >
              <Select
                placeholder="Select transport mode"
                options={[
                  { value: 'Road', label: 'Road' },
                  { value: 'Rail', label: 'Rail' },
                  { value: 'Air', label: 'Air' },
                  { value: 'Sea', label: 'Sea' },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="priority"
              label="Priority"
              rules={[{ required: true, message: 'Priority is required' }]}
              initialValue="normal"
              className="flex-1"
            >
              <Select
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'high', label: 'High' },
                ]}
              />
            </Form.Item>
          </Space>

          <Form.Item
            name="productionNotes"
            label="Production Notes"
          >
            <TextArea rows={3} placeholder="Optional production notes" />
          </Form.Item>

          {editingOrder && (
            <>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true }]}
              >
                <Select>
                  <Select.Option value="pending">Pending</Select.Option>
                  <Select.Option value="approved">Approved</Select.Option>
                  <Select.Option value="released">Released</Select.Option>
                  <Select.Option value="in_production">In Production</Select.Option>
                  <Select.Option value="completed">Completed</Select.Option>
                  <Select.Option value="cancelled">Cancelled</Select.Option>
                </Select>
              </Form.Item>

              {editingOrder.approvedBy && (
                <Space className="w-full" size="large">
                  <Form.Item
                    label="Approved By"
                    className="flex-1"
                  >
                    <Input value={editingOrder.approvedBy} disabled />
                  </Form.Item>
                  <Form.Item
                    label="Approval Date"
                    className="flex-1"
                  >
                    <Input 
                      value={editingOrder.approvalDate ? dayjs(editingOrder.approvalDate).format('YYYY-MM-DD HH:mm') : 'N/A'} 
                      disabled 
                    />
                  </Form.Item>
                </Space>
              )}
            </>
          )}

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingOrder ? 'Update Sales Order' : 'Create Sales Order'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
