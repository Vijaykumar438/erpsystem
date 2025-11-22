'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown, AutoComplete, notification, Spin } from 'antd';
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
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import CustomerOrdersTutorial from '@/components/tutorial/CustomerOrdersTutorial';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [deliveryLocations, setDeliveryLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<CustomerOrder | null>(null);
  const [viewDetailsModalOpen, setViewDetailsModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<CustomerOrder | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form] = Form.useForm();
  const { tenantId, isLoading: tenantLoading, session } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  // Watch price, quantity, and tax to calculate total
  const quantity = Form.useWatch('quantity', form) || 0;
  const price = Form.useWatch('price', form) || 0;
  const tax = Form.useWatch('tax', form) || 0;

  const subtotal = price * quantity;
  const total = subtotal + tax;

  useEffect(() => {
    if (!tenantLoading && tenantId) {
      fetchOrders();
      fetchProducts();
      fetchDeliveryLocations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading]);

  useEffect(() => {
    form.setFieldsValue({ total: total.toFixed(2) });
  }, [total, form]);

  const fetchOrders = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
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
    if (!tenantId) return;
    try {
      // Get products from BOM table (products table removed)
      const response = await api.get(`/api/bom?tenantId=${tenantId}&includeInactive=false`);
      const data = await response.json();
      if (data.success) {
        // Extract unique products from BOM
        const uniqueProducts = new Map<string, Product>();
        (data.data || []).forEach((bom: any) => {
          if (!uniqueProducts.has(bom.productCode)) {
            uniqueProducts.set(bom.productCode, {
              productCode: bom.productCode,
              productName: bom.productDescription || bom.productCode,
              description: bom.productDescription,
              standardPrice: undefined, // Price not stored in BOM
              status: 'active' as const,
              createdAt: new Date().toISOString(),
              lastUpdated: undefined,
            });
          }
        });
        setProducts(Array.from(uniqueProducts.values()));
      }
    } catch (error) {
      console.error('Failed to load products from BOM', error);
    }
  };

  const fetchDeliveryLocations = async () => {
    if (!tenantId) return;
    try {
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
    if (!tenantId) return;
    try {
      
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
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {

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
        // Show detailed error notification
        const status = response.status;
        const errorMessage = data.message || 'Operation failed';
        
        // Check if this is a status change (approval/rejection)
        const isStatusChange = editingOrder && values.status && editingOrder.status !== values.status;
        const isApprovalRejection = isStatusChange && (values.status === 'approved' || values.status === 'rejected');
        
        let errorType = 'Unknown Error';
        let troubleshootingTips: string[] = [];
        
        if (status === 400) {
          errorType = 'Validation Error';
          if (errorMessage.includes('Tenant ID')) {
            troubleshootingTips = [
              'Ensure you are logged in and have selected a tenant',
              'Try refreshing the page and logging in again',
            ];
          } else {
            troubleshootingTips = [
              'Please check all required fields are filled correctly',
              'Verify the data format matches the expected type',
              isApprovalRejection && 'Ensure the order meets all requirements for approval/rejection',
            ].filter(Boolean) as string[];
          }
        } else if (status === 404) {
          errorType = 'Not Found';
          troubleshootingTips = [
            'The order may have been deleted by another user',
            'Try refreshing the page to see the latest orders',
            'Verify the order ID is correct',
          ];
        } else if (status === 500) {
          errorType = 'Server Error';
          if (errorMessage.includes('Database not configured')) {
            troubleshootingTips = [
              'Database connection is not properly configured',
              'Contact your system administrator',
            ];
          } else if (errorMessage.includes('Duplicate entry') || errorMessage.includes('UNIQUE constraint')) {
            errorType = 'Duplicate Entry';
            troubleshootingTips = [
              'An order with this ID or similar details already exists',
              'Try using a different order ID or check existing orders',
            ];
          } else if (errorMessage.includes('Foreign key constraint') || errorMessage.includes('FOREIGN KEY')) {
            errorType = 'Reference Error';
            troubleshootingTips = [
              'The product code or delivery location may not exist',
              'Verify the product code and delivery location are valid',
              'Check that the referenced records exist in the system',
            ];
          } else {
            troubleshootingTips = [
              'An unexpected error occurred on the server',
              'Try again in a few moments',
              isApprovalRejection && 'The order may not meet requirements for this status change',
              'If the problem persists, contact support with the error details below',
            ].filter(Boolean) as string[];
          }
        }
        
        notification.error({
          message: isApprovalRejection 
            ? `Failed to ${values.status === 'approved' ? 'Approve' : 'Reject'} Order`
            : `Failed to ${editingOrder ? 'Update' : 'Create'} Order`,
          description: (
            <div>
              <div style={{ marginBottom: '12px', color: '#262626' }}>
                {errorMessage}
              </div>
              {isStatusChange && (
                <div style={{ padding: '8px', backgroundColor: '#e6f7ff', borderRadius: '4px', border: '1px solid #91d5ff', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '4px' }}>Status Change:</div>
                  <div style={{ fontSize: '13px', color: '#595959' }}>
                    <div><strong>Previous Status:</strong> {editingOrder.status}</div>
                    <div><strong>New Status:</strong> {values.status}</div>
                  </div>
                </div>
              )}
              <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7', marginBottom: '12px' }}>
                <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Error Details:</div>
                <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                  <div><strong>Error Type:</strong> {errorType}</div>
                  <div><strong>HTTP Status:</strong> {status}</div>
                  {editingOrder && (
                    <div><strong>Order ID:</strong> {editingOrder.customerOrderId}</div>
                  )}
                  {values.customerName && (
                    <div><strong>Customer:</strong> {values.customerName}</div>
                  )}
                </div>
              </div>
              {troubleshootingTips.length > 0 && (
                <div>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Troubleshooting:</div>
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                    {troubleshootingTips.map((tip, index) => (
                      <li key={index}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ),
          placement: 'topRight',
          duration: 0, // Don't auto-close
          style: {
            width: 500,
          },
        });
      }
    } catch (error: any) {
      // Handle network errors or other exceptions
      notification.error({
        message: 'Failed to Save Order',
        description: (
          <div>
            <div style={{ marginBottom: '12px', color: '#262626' }}>
              {error.message || 'An unexpected error occurred while saving the order'}
            </div>
            <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Possible Causes:</div>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                <li>Network connection issue - check your internet connection</li>
                <li>Server is temporarily unavailable - try again in a few moments</li>
                <li>Request timeout - the operation may have taken too long</li>
              </ul>
            </div>
            {editingOrder && (
              <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                <strong>Order ID:</strong> {editingOrder.customerOrderId}
              </div>
            )}
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
              If this problem persists, please contact support.
            </div>
          </div>
        ),
        placement: 'topRight',
        duration: 0, // Don't auto-close
        style: {
          width: 500,
        },
      });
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

  const handleViewDetails = async (order: CustomerOrder) => {
    setDetailLoading(true);
    try {
      if (!tenantId) {
        message.error('Please select a tenant');
        return;
      }
      const response = await api.get(`/api/orders/customer-orders/${order.customerOrderId}?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setViewingOrder(data.data);
        setViewDetailsModalOpen(true);
      } else {
        message.error(data.message || 'Failed to load order details');
      }
    } catch (error) {
      message.error('Failed to load order details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusUpdate = async (order: CustomerOrder, newStatus: string) => {
    if (!tenantId) return;
    
    // Prevent changing from completed status
    if (order.status === 'completed') {
      message.warning('Cannot change status of completed orders');
      return;
    }

    // Show confirmation dialog
    Modal.confirm({
      title: 'Update Order Status',
      content: `Are you sure you want to change the status from "${order.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}" to "${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}"?`,
      okText: 'Yes, Update',
      okType: 'primary',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          setLoading(true);
          const response = await api.put(`/api/orders/customer-orders/${order.customerOrderId}`, {
            tenantId,
            status: newStatus,
          });
          const data = await response.json();
          
          if (data.success) {
            message.success(`Order status updated to ${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`);
            fetchOrders();
          } else {
            message.error(data.message || 'Failed to update status');
          }
        } catch (error) {
          message.error('Failed to update order status');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const getAvailableStatuses = (currentStatus: string): string[] => {
    // Completed status cannot be changed
    if (currentStatus === 'completed') {
      return [];
    }

    // Define valid status transitions
    const statusTransitions: Record<string, string[]> = {
      draft: ['submitted', 'approved', 'in_production', 'cancelled'],
      submitted: ['approved', 'in_production', 'cancelled'],
      approved: ['in_production', 'cancelled'],
      in_production: ['completed', 'cancelled'],
      cancelled: [], // Cancelled orders cannot be changed
    };

    return statusTransitions[currentStatus] || [];
  };

  const getActionMenuItems = (order: CustomerOrder): MenuProps['items'] => {
    const availableStatuses = getAvailableStatuses(order.status);
    const statusMenuItems: MenuProps['items'] = availableStatuses.map((status) => ({
      key: `status-${status}`,
      label: status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      onClick: () => handleStatusUpdate(order, status),
    }));

    const menuItems: MenuProps['items'] = [
      {
        key: 'view',
        icon: <EyeOutlined />,
        label: 'View Details',
        onClick: () => handleViewDetails(order),
      },
      {
        key: 'edit',
        icon: <EditOutlined />,
        label: 'Edit Order',
        onClick: () => handleEdit(order),
        disabled: order.status === 'completed' || order.status === 'cancelled',
      },
    ];

    // Add status update submenu if there are available statuses
    if (statusMenuItems.length > 0) {
      menuItems.push(
        {
          type: 'divider',
        },
        {
          key: 'status',
          label: 'Update Status',
          children: statusMenuItems,
        }
      );
    }

    menuItems.push(
      { type: 'divider' },
      {
        key: 'delete',
        icon: <DeleteOutlined />,
        label: 'Delete Order',
        danger: true,
        onClick: () => handleDelete(order),
        disabled: order.status === 'in_production' || order.status === 'completed',
      }
    );

    return menuItems;
  };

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

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <CustomerOrdersTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && orders.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading customer orders..." />
      </div>
    );
  }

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

      {/* View Details Modal */}
      <Modal
        title={`Customer Order Details - ${viewingOrder?.customerOrderId || ''}`}
        open={viewDetailsModalOpen}
        onCancel={() => {
          setViewDetailsModalOpen(false);
          setViewingOrder(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setViewDetailsModalOpen(false);
            setViewingOrder(null);
          }}>
            Close
          </Button>,
          viewingOrder && (viewingOrder.status !== 'completed' && viewingOrder.status !== 'cancelled') && (
            <Button 
              key="edit" 
              type="primary" 
              onClick={() => {
                setViewDetailsModalOpen(false);
                handleEdit(viewingOrder);
              }}
            >
              Edit Order
            </Button>
          ),
        ]}
        width={800}
      >
        {detailLoading ? (
          <div className="text-center py-8">
            <Spin size="large" />
          </div>
        ) : viewingOrder ? (
          <div className="space-y-6 mt-4">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Customer Order ID</label>
                  <p className="font-medium">{viewingOrder.customerOrderId}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Customer Name</label>
                  <p className="font-medium">{viewingOrder.customerName}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Product Code</label>
                  <p className="font-medium">{viewingOrder.productCode}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Product Name</label>
                  <p className="font-medium">
                    {products.find(p => p.productCode === viewingOrder.productCode)?.productName || '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Status</label>
                  <p>
                    <Tag color={getStatusColor(viewingOrder.status)}>
                      {viewingOrder.status.replace('_', ' ').toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </div>
            </div>

            {/* Order Details */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Order Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Order Date</label>
                  <p className="font-medium">
                    {dayjs(viewingOrder.orderDate).format('MMM DD, YYYY')}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Delivery Date</label>
                  <p className="font-medium">
                    {dayjs(viewingOrder.deliveryDate).format('MMM DD, YYYY')}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Delivery Location</label>
                  <p className="font-medium">{viewingOrder.deliveryLocation}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Quantity</label>
                  <p className="font-medium">{viewingOrder.quantity.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Price per Unit</label>
                  <p className="font-medium">₹{viewingOrder.price.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Tax Amount</label>
                  <p className="font-medium">₹{viewingOrder.tax.toLocaleString()}</p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-gray-500">Total Amount</label>
                  <p className="font-medium text-lg text-blue-600">₹{viewingOrder.total.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Payment Information</h3>
              <div>
                <label className="text-sm text-gray-500">Payment Terms</label>
                <p className="font-medium">{viewingOrder.paymentTerms}</p>
              </div>
            </div>

            {/* Internal Notes */}
            {viewingOrder.internalNotes && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-4">Internal Notes</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{viewingOrder.internalNotes}</p>
              </div>
            )}

            {/* Audit Information */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Audit Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Created By</label>
                  <p className="font-medium">{viewingOrder.createdBy}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Created At</label>
                  <p className="font-medium">
                    {dayjs(viewingOrder.createdAt).format('MMM DD, YYYY HH:mm')}
                  </p>
                </div>
                {viewingOrder.lastUpdated && (
                  <div>
                    <label className="text-sm text-gray-500">Last Updated</label>
                    <p className="font-medium">
                      {dayjs(viewingOrder.lastUpdated).format('MMM DD, YYYY HH:mm')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

