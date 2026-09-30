'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown, notification, Spin } from 'antd';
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
  const [viewDetailsModalOpen, setViewDetailsModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<SalesOrder | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [form] = Form.useForm();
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
      console.error('Failed to load products from BOM');
    }
  };

  const fetchCustomerOrders = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/orders/customer-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        // Show customer orders that are eligible for sales-order creation
        const availableOrders = (data.data || []).filter((co: CustomerOrder) => 
          ['approved'].includes(co.status)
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
      approvalDate: order.approvalDate ? dayjs(order.approvalDate) : undefined,
    });
    setModalOpen(true);
  };

  const handleDelete = (order: SalesOrder) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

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
        approvalDate: values.approvalDate ? values.approvalDate.toISOString().slice(0, 19).replace('T', ' ') : undefined,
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
        // Check if sales order approval created material-order shortages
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
                    Sales order approved successfully. Production order created with {materialOrders.length} material order(s), but {shortages.length} material(s) have shortages.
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
        customerOrderId: customerOrder.customerOrderId,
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

  const handleViewDetails = async (order: SalesOrder) => {
    setDetailLoading(true);
    try {
      if (!tenantId) {
        message.error('Please select a tenant');
        return;
      }
      const response = await api.get(`/api/orders/sales-orders/${order.salesOrderId}?tenantId=${tenantId}`);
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

  const handleStatusUpdate = async (order: SalesOrder, newStatus: string) => {
    if (!tenantId) return;

    if (order.status === 'completed' || order.status === 'cancelled') {
      message.warning('Cannot change status of completed or cancelled sales orders');
      return;
    }

    Modal.confirm({
      title: 'Update Sales Order Status',
      content: `Are you sure you want to change the status from "${order.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}" to "${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}"?`,
      okText: 'Yes, Update',
      okType: 'primary',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          setLoading(true);
          const response = await api.put(`/api/orders/sales-orders/${order.salesOrderId}?tenantId=${tenantId}`, {
            tenantId,
            status: newStatus,
            approvedBy: newStatus === 'approved' ? (session?.user?.email || undefined) : undefined,
            approvalDate: newStatus === 'approved' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : undefined,
          });
          const data = await response.json();

          if (data.success) {
            message.success(`Sales order status updated to ${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`);
            fetchOrders();
          } else {
            message.error(data.message || 'Failed to update sales order status');
          }
        } catch (error) {
          message.error('Failed to update sales order status');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const getAvailableStatuses = (currentStatus: string): string[] => {
    if (currentStatus === 'completed' || currentStatus === 'cancelled') {
      return [];
    }

    const statusTransitions: Record<string, string[]> = {
      pending: ['approved', 'cancelled'],
      approved: ['in_production', 'cancelled'],
      in_production: ['completed', 'cancelled'],
      released: ['in_production', 'cancelled'],
    };

    return statusTransitions[currentStatus] || [];
  };

  const getActionMenuItems = (order: SalesOrder): MenuProps['items'] => {
    const availableStatuses = getAvailableStatuses(order.status);
    const statusMenuItems: MenuProps['items'] = availableStatuses.map((status) => ({
      key: `status-${status}`,
      label: status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      onClick: () => handleStatusUpdate(order, status),
    }));

    const items: MenuProps['items'] = [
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

    if (statusMenuItems.length > 0) {
      items.push(
        { type: 'divider' },
        {
          key: 'status',
          label: 'Update Status',
          children: statusMenuItems,
        }
      );
    }

    items.push(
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

    return items;
  };

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <SalesOrdersTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && orders.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading sales orders..." />
      </div>
    );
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
                <InputNumber
                  className="w-full"
                  placeholder="Auto-filled from customer order"
                  min={1}
                  disabled
                />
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
                <Select
                  onChange={(value) => {
                    // If changing to approved, ensure approval fields are filled
                    if (value === 'approved') {
                      const currentApprovedBy = form.getFieldValue('approvedBy');
                      const currentApprovalDate = form.getFieldValue('approvalDate');
                      if (!currentApprovedBy) {
                        form.setFieldsValue({ approvedBy: session?.user?.email || '' });
                      }
                      if (!currentApprovalDate) {
                        form.setFieldsValue({ approvalDate: dayjs() });
                      }
                    }
                  }}
                >
                  <Select.Option value="pending">Pending</Select.Option>
                  <Select.Option value="approved">Approved</Select.Option>
                  <Select.Option value="in_production">In Production</Select.Option>
                  <Select.Option value="completed">Completed</Select.Option>
                  <Select.Option value="cancelled">Cancelled</Select.Option>
                </Select>
              </Form.Item>

              <Space className="w-full" size="large">
                <Form.Item
                  name="approvedBy"
                  label="Approved By"
                  className="flex-1"
                  rules={[
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const status = getFieldValue('status');
                        if (status === 'approved' && !value) {
                          return Promise.reject(new Error('Approved By is required before approving order'));
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <Input placeholder="Approver name or email" />
                </Form.Item>

                <Form.Item
                  name="approvalDate"
                  label="Approval Date"
                  className="flex-1"
                  rules={[
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const status = getFieldValue('status');
                        if (status === 'approved' && !value) {
                          return Promise.reject(new Error('Approval Date is required before approving order'));
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <DatePicker showTime className="w-full" placeholder="Select approval date and time" />
                </Form.Item>
              </Space>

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

      {/* View Details Modal */}
      <Modal
        title={`Sales Order Details - ${viewingOrder?.salesOrderId || ''}`}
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
                  <label className="text-sm text-gray-500">Sales Order ID</label>
                  <p className="font-medium">{viewingOrder.salesOrderId}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Customer Order ID</label>
                  <p className="font-medium">{viewingOrder.customerOrderId}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Product Code</label>
                  <p className="font-medium">{viewingOrder.productCode}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Product Description</label>
                  <p className="font-medium">{viewingOrder.productDescription || '-'}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Status</label>
                  <p>
                    <Tag color={getStatusColor(viewingOrder.status)}>
                      {viewingOrder.status.replace('_', ' ').toUpperCase()}
                    </Tag>
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Priority</label>
                  <p>
                    <Tag color={getPriorityColor(viewingOrder.priority)}>
                      {viewingOrder.priority.toUpperCase()}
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
                  <label className="text-sm text-gray-500">Quantity</label>
                  <p className="font-medium">{viewingOrder.quantity.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Manufacturing Plant</label>
                  <p className="font-medium">{viewingOrder.manufacturingPlant}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Due Date</label>
                  <p className="font-medium">
                    {dayjs(viewingOrder.dueDate).format('MMM DD, YYYY')}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Transport Mode</label>
                  <p className="font-medium">{viewingOrder.transportMode}</p>
                </div>
              </div>
            </div>

            {/* Approval Information */}
            {(viewingOrder.approvedBy || viewingOrder.approvalDate) && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-4">Approval Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  {viewingOrder.approvedBy && (
                    <div>
                      <label className="text-sm text-gray-500">Approved By</label>
                      <p className="font-medium">{viewingOrder.approvedBy}</p>
                    </div>
                  )}
                  {viewingOrder.approvalDate && (
                    <div>
                      <label className="text-sm text-gray-500">Approval Date</label>
                      <p className="font-medium">
                        {dayjs(viewingOrder.approvalDate).format('MMM DD, YYYY HH:mm')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Production Notes */}
            {viewingOrder.productionNotes && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-4">Production Notes</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{viewingOrder.productionNotes}</p>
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
