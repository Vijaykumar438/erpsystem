'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown, AutoComplete } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  SearchOutlined,
  MoreOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  FilterOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { CustomerOrder, Product } from '@/lib/types';
import { useAuthStore } from '@/lib/store/authStore';
import { useTenantStore } from '@/lib/store/tenantStore';
import { api } from '@/lib/utils/api-client';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [deliveryLocations, setDeliveryLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<CustomerOrder | null>(null);
  const [form] = Form.useForm();
  const { session } = useAuthStore();
  const { selectedTenantId } = useTenantStore();

  // Watch price, quantity, and tax to calculate total
  const quantity = Form.useWatch('quantity', form) || 0;
  const price = Form.useWatch('price', form) || 0;
  const tax = Form.useWatch('tax', form) || 0;

  const subtotal = price * quantity;
  const total = subtotal + tax;

  useEffect(() => {
    fetchOrders();
    fetchProducts();
    fetchDeliveryLocations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTenantId]); // Re-fetch when tenant changes

  useEffect(() => {
    form.setFieldsValue({ total: total.toFixed(2) });
  }, [total, form]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Use selected tenant for super_admin, or session tenantId for regular users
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

      const response = await api.get(`/api/orders/customer-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setOrders(data.data || []);
      } else {
        message.error(data.message || 'Failed to load orders');
      }
    } catch (error) {
      message.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const tenantId = session?.user?.role === 'super_admin' 
        ? selectedTenantId 
        : session?.user?.tenantId;
      
      if (!tenantId) return;
      
      const response = await api.get(`/api/products?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setProducts(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load products', error);
    }
  };

  const fetchDeliveryLocations = async () => {
    try {
      const tenantId = session?.user?.role === 'super_admin' 
        ? selectedTenantId 
        : session?.user?.tenantId;
      
      if (!tenantId) return;
      
      const response = await api.get(`/api/delivery-locations?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setDeliveryLocations(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load delivery locations');
    }
  };

  const saveDeliveryLocation = async (location: string) => {
    try {
      const tenantId = session?.user?.role === 'super_admin' 
        ? selectedTenantId 
        : session?.user?.tenantId;
      
      if (!tenantId) return;
      
      await api.post('/api/delivery-locations', { tenantId, location });
    } catch (error) {
      console.error('Failed to save location');
    }
  };

  const handleAdd = () => {
    setEditingOrder(null);
    form.resetFields();
    form.setFieldsValue({
      orderDate: dayjs(),
      tax: 0,
    });
    setModalOpen(true);
  };

  const handleEdit = (order: CustomerOrder) => {
    setEditingOrder(order);
    form.setFieldsValue({
      ...order,
      orderDate: dayjs(order.orderDate),
      deliveryDate: dayjs(order.deliveryDate),
    });
    setModalOpen(true);
  };

  const handleDelete = (order: CustomerOrder) => {
    Modal.confirm({
      title: 'Delete Order',
      content: `Are you sure you want to delete order ${order.customerOrderId}? This action cannot be undone.`,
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
          
          const response = await api.delete(`/api/orders/customer-orders/${order.customerOrderId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Order deleted successfully');
            fetchOrders();
          } else {
            message.error(data.message || 'Failed to delete order');
          }
        } catch (error) {
          message.error('Failed to delete order');
        }
      },
    });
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

      const orderData = {
        ...values,
        tenantId,
        orderDate: values.orderDate.toISOString(),
        deliveryDate: values.deliveryDate.toISOString(),
        total: parseFloat(values.total),
        createdBy: session?.user?.email,
      };

      // Save delivery location for autocomplete
      if (values.deliveryLocation) {
        await saveDeliveryLocation(values.deliveryLocation);
        // Refresh locations list
        await fetchDeliveryLocations();
      }

      const url = editingOrder
        ? `/api/orders/customer-orders/${editingOrder.customerOrderId}`
        : '/api/orders/customer-orders';
      
      const response = editingOrder
        ? await api.put(url, orderData)
        : await api.post(url, orderData);

      const data = await response.json();
      if (data.success) {
        message.success(`Order ${editingOrder ? 'updated' : 'created'} successfully`);
        setModalOpen(false);
        fetchOrders();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save order');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'default',
      submitted: 'processing',
      approved: 'success',
      in_production: 'warning',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const getActionMenuItems = (order: CustomerOrder): MenuProps['items'] => [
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

  const columns: ColumnsType<CustomerOrder> = [
    {
      title: 'Order ID',
      dataIndex: 'customerOrderId',
      key: 'customerOrderId',
      width: 120,
      fixed: 'left',
    },
    {
      title: 'Customer Name',
      dataIndex: 'customerName',
      key: 'customerName',
      sorter: (a, b) => a.customerName.localeCompare(b.customerName),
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
      title: 'Total Price',
      dataIndex: 'total',
      key: 'total',
      sorter: (a, b) => a.total - b.total,
      render: (total) => `₹${total.toLocaleString()}`,
    },
    {
      title: 'Order Date',
      dataIndex: 'orderDate',
      key: 'orderDate',
      render: (date) => dayjs(date).format('MMM DD, YYYY'),
      sorter: (a, b) => new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime(),
    },
    {
      title: 'Delivery Date',
      dataIndex: 'deliveryDate',
      key: 'deliveryDate',
      render: (date) => dayjs(date).format('MMM DD, YYYY'),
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
        { text: 'Submitted', value: 'submitted' },
        { text: 'Approved', value: 'approved' },
        { text: 'In Production', value: 'in_production' },
        { text: 'Completed', value: 'completed' },
        { text: 'Cancelled', value: 'cancelled' },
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
        <h1 className="text-3xl font-bold text-gray-800">Customer Orders</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          New Order
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="customerOrderId"
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} orders`,
            pageSizeOptions: ['10', '25', '50', '100'],
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingOrder ? 'Edit Customer Order' : 'Create Customer Order'}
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
            name="customerName"
            label="Customer Name"
            rules={[
              { required: true, message: 'Customer name is required' },
              { min: 3, max: 100, message: 'Name must be 3-100 characters' },
            ]}
          >
            <Input placeholder="Enter customer name" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="orderDate"
              label="Order Date"
              rules={[{ required: true, message: 'Order date is required' }]}
              className="flex-1"
            >
              <DatePicker className="w-full" />
            </Form.Item>

            <Form.Item
              name="deliveryDate"
              label="Delivery Date"
              rules={[
                { required: true, message: 'Delivery date is required' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || !getFieldValue('orderDate') || value >= getFieldValue('orderDate')) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Delivery date must be on or after order date'));
                  },
                }),
              ]}
              className="flex-1"
            >
              <DatePicker className="w-full" />
            </Form.Item>
          </Space>

          <Form.Item
            name="deliveryLocation"
            label="Delivery Location"
            rules={[
              { required: true, message: 'Delivery location is required' },
              { min: 3, max: 100, message: 'Location must be 3-100 characters' },
            ]}
          >
            <AutoComplete
              options={deliveryLocations.map(loc => ({ value: loc }))}
              placeholder="Start typing to see suggestions (e.g., Chennai, Delhi)"
              filterOption={(inputValue, option) =>
                option!.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
              }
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
              onChange={(value) => {
                const product = products.find((p) => p.productCode === value);
                if (product && product.standardPrice) {
                  form.setFieldsValue({ price: product.standardPrice });
                }
              }}
            />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="quantity"
              label="Quantity"
              rules={[
                { required: true, message: 'Quantity is required' },
                { type: 'number', min: 1, max: 100000, message: 'Quantity must be 1-100000' },
              ]}
            >
              <InputNumber className="w-full" placeholder="Enter quantity" min={1} />
            </Form.Item>

            <Form.Item
              name="price"
              label="Price (per unit)"
              rules={[
                { required: true, message: 'Price is required' },
                { type: 'number', min: 0.01, message: 'Price must be greater than 0' },
              ]}
            >
              <InputNumber className="w-full" placeholder="Enter price" min={0.01} step={0.01} prefix="₹" />
            </Form.Item>

            <Form.Item
              name="tax"
              label="Tax Amount (₹)"
              rules={[
                { required: true, message: 'Tax amount is required' },
                { type: 'number', min: 0, message: 'Tax cannot be negative' },
              ]}
              tooltip="Enter tax amount in Rupees"
            >
              <InputNumber className="w-full" placeholder="Enter tax amount" min={0} step={0.01} prefix="₹" />
            </Form.Item>
          </Space>

          <div className="bg-blue-50 p-4 rounded-lg mb-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax:</span>
                <span className="font-semibold">₹{tax.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <Form.Item
            name="total"
            label="Total Amount"
          >
            <Input
              disabled
              prefix="₹"
              className="font-bold text-lg"
              value={total.toFixed(2)}
            />
          </Form.Item>

          <Form.Item
            name="paymentTerms"
            label="Payment Terms"
            rules={[
              { required: true, message: 'Payment terms are required' },
              { max: 255, message: 'Payment terms must be max 255 characters' },
            ]}
          >
            <TextArea rows={2} placeholder="e.g., Net 30 days" />
          </Form.Item>

          <Form.Item
            name="internalNotes"
            label="Internal Notes"
            rules={[{ max: 500, message: 'Notes must be max 500 characters' }]}
          >
            <TextArea rows={3} placeholder="Optional internal notes" />
          </Form.Item>

          {editingOrder && (
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                <Select.Option value="draft">Draft</Select.Option>
                <Select.Option value="submitted">Submitted</Select.Option>
                <Select.Option value="approved">Approved</Select.Option>
                <Select.Option value="in_production">In Production</Select.Option>
                <Select.Option value="completed">Completed</Select.Option>
                <Select.Option value="cancelled">Cancelled</Select.Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingOrder ? 'Update Order' : 'Create Order'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

