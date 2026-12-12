'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Dropdown, Progress, notification, Spin, Alert } from 'antd';
import type { MenuProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  MoreOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { ProductionOrder, Product, SalesOrder, Quality } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ProductionOrdersTutorial from '@/components/tutorial/ProductionOrdersTutorial';
import { SHIFT_OPTIONS } from '@/lib/utils/shifts';
import { mmssToSeconds, secondsToMmss, isValidMMSS } from '@/lib/utils/time-format';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault('Asia/Kolkata');

const { TextArea } = Input;
const { RangePicker } = DatePicker;
const IST_TIMEZONE = 'Asia/Kolkata';

const validateProductionDateRange = (_: unknown, value: [dayjs.Dayjs, dayjs.Dayjs] | null | undefined) => {
  if (!value || !Array.isArray(value) || value.length !== 2 || !value[0] || !value[1]) {
    return Promise.resolve();
  }

  if (dayjs(value[0]).tz(IST_TIMEZONE).isBefore(dayjs.tz(new Date(), IST_TIMEZONE).startOf('day'))) {
    return Promise.reject(new Error('Start date cannot be before today.'));
  }

  if (dayjs(value[1]).tz(IST_TIMEZONE).isBefore(dayjs(value[0]).tz(IST_TIMEZONE))) {
    return Promise.reject(new Error('End date and time must be on or after the start date and time.'));
  }

  return Promise.resolve();
};

const formatIstDateTimeForDatabase = (value: dayjs.Dayjs | Date | string | null | undefined) => {
  if (!value) {
    return null;
  }

  const parsed = dayjs(value);
  if (!parsed.isValid()) {
    return null;
  }

  return parsed.tz(IST_TIMEZONE).format('YYYY-MM-DD HH:mm:ss');
};

const parseIstDate = (value: string | Date | dayjs.Dayjs | null | undefined) => {
  if (!value) {
    return null;
  }

  if (dayjs.isDayjs(value)) {
    return value.tz(IST_TIMEZONE);
  }

  if (value instanceof Date) {
    return dayjs(value).tz(IST_TIMEZONE);
  }

  const raw = String(value).trim();
  if (!raw) {
    return null;
  }

  const hasExplicitTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/.test(raw);
  if (!hasExplicitTimezone) {
    const formats = [
      'YYYY-MM-DD HH:mm:ss',
      'YYYY-MM-DD HH:mm',
      'YYYY-MM-DD',
      'YYYY-MM-DDTHH:mm:ss',
      'YYYY-MM-DDTHH:mm:ss.SSS',
      'YYYY-MM-DDTHH:mm',
    ];

    for (const format of formats) {
      const parsed = dayjs.tz(raw, format, IST_TIMEZONE);
      if (parsed.isValid()) {
        return parsed;
      }
    }
  }

  const parsed = dayjs(raw);
  return parsed.isValid() ? parsed.tz(IST_TIMEZONE) : null;
};

export default function ProductionOrdersPage() {
  const [orders, setOrders] = useState<ProductionOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ProductionOrder | null>(null);
  const [viewDetailsModalOpen, setViewDetailsModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<ProductionOrder | null>(null);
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

  const getLockedScheduleStart = (order?: ProductionOrder | null) => {
    if (order) {
      const existingStart = parseIstDate(order.startDate);
      if (existingStart) {
        return existingStart;
      }
    }

    return dayjs.tz(new Date(), IST_TIMEZONE);
  };

  const lockScheduleStart = (dates: [dayjs.Dayjs, dayjs.Dayjs] | null) => {
    if (!dates || !dates[0]) {
      return;
    }

    const lockedStart = getLockedScheduleStart(editingOrder);
    const nextEnd = dates[1] ? dates[1] : lockedStart;
    const safeEnd = nextEnd.isBefore(lockedStart) ? lockedStart : nextEnd;
    form.setFieldValue('dateRange', [lockedStart, safeEnd]);
  };

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchOrders();
      fetchProducts();
      fetchSalesOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchOrders = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/production/orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setOrders(data.data || []);
      } else {
        message.error(data.message || 'Failed to load production orders');
      }
    } catch (error) {
      message.error('Failed to load production orders');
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

  const fetchSalesOrders = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/orders/sales-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        // Show sales orders that can still receive production orders
        const availableOrders = (data.data || []).filter((so: SalesOrder) => 
          ['approved', 'released', 'in_production'].includes(so.status)
        );
        setSalesOrders(availableOrders);
      }
    } catch (error) {
      console.error('Failed to load sales orders');
    }
  };

  const selectedSalesOrderId = Form.useWatch('salesOrderId', form);
  const selectedProductCode = Form.useWatch('productCode', form);

  const getAllocatedProductionQty = (salesOrderId: string) => {
    return orders
      .filter((order) => order.salesOrderId === salesOrderId && order.status !== 'cancelled')
      .reduce((sum, order) => sum + (order.plannedQty || 0), 0);
  };

  const getFailedProductionQty = (salesOrderId: string) => {
    return orders
      .filter((order) => order.salesOrderId === salesOrderId && order.status !== 'cancelled')
      .reduce((sum, order) => sum + (order.rejectCount || 0), 0);
  };

  const MAX_BOTTLES_PER_PRODUCTION_ORDER = 6;

  const getRemainingSalesOrderQty = (salesOrderId?: string) => {
    if (!salesOrderId) return 0;

    const salesOrder = salesOrders.find((so) => so.salesOrderId === salesOrderId);
    if (!salesOrder) return 0;

    const allocatedQty = getAllocatedProductionQty(salesOrderId);
    const failedQty = getFailedProductionQty(salesOrderId);
    return Math.max((salesOrder.quantity || 0) - allocatedQty + failedQty, 0);
  };

  const showMaterialShortageNotification = (shortMaterials: any[]) => {
    const materialList = shortMaterials.map((mat: any, index: number) => (
      <div key={index} style={{ marginBottom: '8px', padding: '4px 0', borderBottom: index < shortMaterials.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
        <div style={{ fontWeight: 500, color: '#262626' }}>{mat.materialCode}</div>
        <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '2px' }}>
          Material Requisition: {mat.materialOrderId}
        </div>
        <div style={{ fontSize: '12px', color: '#ff4d4f', marginTop: '2px' }}>
          Shortage Quantity: {mat.shortageQty.toLocaleString()}
        </div>
      </div>
    ));

    notification.error({
      message: 'Shortage in Materials Detected',
      description: (
        <div>
          <div style={{ marginBottom: '12px', color: '#262626' }}>
            Cannot start production due to material shortages. Please resolve the following material shortages:
          </div>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {materialList}
          </div>
        </div>
      ),
      placement: 'topRight',
      duration: 0, // Don't auto-close
      style: {
        width: 500,
      },
    });
  };

  const handleAdd = () => {
    setEditingOrder(null);
    form.resetFields();
    const now = dayjs.tz(new Date(), IST_TIMEZONE);
    form.setFieldsValue({
      tactTime: 10,
      priority: 'normal',
      dateRange: [now, now.add(1, 'day')],
    });
    setModalOpen(true);
  };

  const handleEdit = (order: ProductionOrder) => {
    setEditingOrder(order);
    // Convert actualCycleTime from seconds to mm:ss format for display
    const formValues: any = {
      ...order,
      dateRange: [parseIstDate(order.startDate), parseIstDate(order.endDate)],
    };
    if (order.actualCycleTime !== undefined && order.actualCycleTime !== null) {
      formValues.actualCycleTime = secondsToMmss(order.actualCycleTime);
    }
    form.setFieldsValue(formValues);
    setModalOpen(true);
  };

  const handleDelete = (order: ProductionOrder) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

    Modal.confirm({
      title: 'Delete Production Order',
      content: `Are you sure you want to delete production order ${order.productionOrderId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }

          const response = await api.delete(`/api/production/orders/${order.productionOrderId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Production order deleted successfully');
            fetchOrders();
          } else {
            message.error(data.message || 'Failed to delete production order');
          }
        } catch (error) {
          message.error('Failed to delete production order');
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
      const selectedRange = values.dateRange;
      if (!selectedRange || !Array.isArray(selectedRange) || selectedRange.length !== 2 || !selectedRange[0] || !selectedRange[1]) {
        message.error('Production schedule range is required');
        setLoading(false);
        return;
      }

      if (dayjs(selectedRange[0]).tz(IST_TIMEZONE).isBefore(dayjs.tz(new Date(), IST_TIMEZONE).startOf('day'))) {
        message.error('Start date cannot be before today.');
        setLoading(false);
        return;
      }

      if (dayjs(selectedRange[1]).tz(IST_TIMEZONE).isBefore(dayjs(selectedRange[0]).tz(IST_TIMEZONE))) {
        message.error('End date and time must be on or after the start date and time.');
        setLoading(false);
        return;
      }

      // Convert actualCycleTime from mm:ss to seconds for storage
      const orderData: any = {
        ...values,
        tenantId,
        tactTime: values.tactTime ?? 0,
        startDate: formatIstDateTimeForDatabase(selectedRange[0]),
        endDate: formatIstDateTimeForDatabase(selectedRange[1]),
        createdBy: session?.user?.email,
      };
      delete orderData.dateRange;
      
      // Convert mm:ss format to seconds
      if (orderData.actualCycleTime && typeof orderData.actualCycleTime === 'string') {
        const seconds = mmssToSeconds(orderData.actualCycleTime);
        if (seconds === null) {
          message.error('Invalid Actual Cycle Time format. Please use mm:ss format (e.g., 1:30)');
          setLoading(false);
          return;
        }
        orderData.actualCycleTime = seconds;
      }

      const url = editingOrder
        ? `/api/production/orders/${editingOrder.productionOrderId}?tenantId=${tenantId}`
        : '/api/production/orders';
      
      const response = editingOrder
        ? await api.put(url, orderData)
        : await api.post(url, orderData);

      const data = await response.json();
      if (data.success) {
        message.success(`Production order ${editingOrder ? 'updated' : 'created'} successfully`);
        setModalOpen(false);
        fetchOrders();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save production order');
    } finally {
      setLoading(false);
    }
  };

  const handleSalesOrderChange = (salesOrderId: string) => {
    const salesOrder = salesOrders.find(so => so.salesOrderId === salesOrderId);
    if (salesOrder) {
      form.setFieldsValue({
        productCode: salesOrder.productCode,
        plannedQty: getRemainingSalesOrderQty(salesOrderId),
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'default',
      scheduled: 'blue',
      in_progress: 'processing',
      quality_check: 'warning',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const handleViewDetails = async (order: ProductionOrder) => {
    setDetailLoading(true);
    try {
      if (!tenantId) {
        message.error('Please select a tenant');
        return;
      }
      const response = await api.get(`/api/production/orders/${order.productionOrderId}?tenantId=${tenantId}`);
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

  const handleStatusUpdate = async (order: ProductionOrder, newStatus: string) => {
    if (!tenantId) return;

    if (order.status === 'completed' || order.status === 'cancelled') {
      message.warning('Cannot change status of completed or cancelled production orders');
      return;
    }

    Modal.confirm({
      title: 'Update Production Order Status',
      content: `Are you sure you want to change the status from "${order.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}" to "${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}"?`,
      okText: 'Yes, Update',
      okType: 'primary',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          setLoading(true);
          const response = await api.put(`/api/production/orders/${order.productionOrderId}?tenantId=${tenantId}`, {
            tenantId,
            status: newStatus,
          });
          const data = await response.json();

          if (data.success) {
            message.success(`Production order status updated to ${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`);
            fetchOrders();
          } else {
            const materialList = Array.isArray(data.shortMaterials) && data.shortMaterials.length > 0
              ? data.shortMaterials.map((item: any, index: number) => (
                  <div key={index} style={{ marginBottom: '8px', padding: '4px 0', borderBottom: index < data.shortMaterials.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
                    <div style={{ fontWeight: 500, color: '#262626' }}>{item.materialCode}</div>
                    <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Order: {item.materialOrderId}</div>
                    <div style={{ fontSize: '12px', color: '#ff4d4f' }}>Pending: {item.shortageQty.toLocaleString()} units</div>
                  </div>
                ))
              : null;

            notification.error({
              message: 'Production blocked',
              description: (
                <div>
                  <div style={{ marginBottom: '8px', color: '#262626' }}>{data.message || 'Failed to update production order status'}</div>
                  {materialList && <div style={{ maxHeight: '220px', overflowY: 'auto' }}>{materialList}</div>}
                </div>
              ),
              placement: 'topRight',
              duration: 0,
              style: { width: 500 },
            });
          }
        } catch (error) {
          message.error('Failed to update production order status');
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
      draft: ['scheduled', 'cancelled'],
      scheduled: ['cancelled'],
      in_progress: ['quality_check', 'cancelled'],
      quality_check: ['completed', 'cancelled'],
    };

    return statusTransitions[currentStatus] || [];
  };

  const getDispositionColor = (disposition: string) => {
    switch (disposition?.toLowerCase()) {
      case 'accept':
        return 'success';
      case 'conditional_accept':
        return 'warning';
      case 'reject':
        return 'error';
      default:
        return 'default';
    }
  };

  const getActionMenuItems = (order: ProductionOrder): MenuProps['items'] => {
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

    items.push({ type: 'divider' });
    items.push({
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Order',
      danger: true,
      onClick: () => handleDelete(order),
      disabled: !canDeleteRecords,
    });

    return items;
  };

  const columns: ColumnsType<ProductionOrder> = [
    {
      title: 'PO ID',
      dataIndex: 'productionOrderId',
      key: 'productionOrderId',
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
      title: 'Product',
      dataIndex: 'productCode',
      key: 'productCode',
      render: (code) => {
        const product = products.find((p) => p.productCode === code);
        return product?.productName || code;
      },
    },
    {
      title: 'Progress',
      key: 'progress',
      width: 200,
      render: (_, record) => {
        const percentage = record.plannedQty > 0
          ? Math.round((record.producedQty / record.plannedQty) * 100)
          : 0;
        return (
          <div>
            <div className="text-xs text-gray-600 mb-1">
              {record.producedQty}/{record.plannedQty}
            </div>
            <Progress
              percent={percentage}
              size="small"
              status={percentage >= 100 ? 'success' : 'active'}
            />
          </div>
        );
      },
    },
    {
      title: 'Start Date',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date) => parseIstDate(date)?.format('MMM DD, YYYY HH:mm') || '-',
    },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date) => parseIstDate(date)?.format('MMM DD, YYYY HH:mm') || '-',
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
        { text: 'Scheduled', value: 'scheduled' },
        { text: 'In Progress', value: 'in_progress' },
        { text: 'Quality Check', value: 'quality_check' },
        { text: 'Completed', value: 'completed' },
        { text: 'Cancelled', value: 'cancelled' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Shift ID',
      dataIndex: 'shiftId',
      key: 'shiftId',
      render: (shiftId) => shiftId || '-',
    },
    {
      title: 'Operator',
      dataIndex: 'operatorName',
      key: 'operatorName',
      render: (operatorName) => operatorName || '-',
    },
    {
      title: 'Actual Cycle Time',
      dataIndex: 'actualCycleTime',
      key: 'actualCycleTime',
      render: (time) => time ? `${time}s` : '-',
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

  if (isTutorialMode) {
    return <ProductionOrdersTutorial />;
  }

  if (tenantLoading || (loading && orders.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading production orders..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Production Orders</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          New Production Order
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="productionOrderId"
          loading={loading}
          scroll={{ x: 1400 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} production orders`,
            pageSizeOptions: ['10', '25', '50', '100'],
          }}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={editingOrder ? 'Edit Production Order' : 'Create Production Order'}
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
            label="Sales Order"
            rules={[{ required: true, message: 'Sales order is required' }]}
          >
            <Select
              placeholder="Select sales order"
              onChange={handleSalesOrderChange}
              options={salesOrders.map((so) => ({
                value: so.salesOrderId,
                label: `${so.salesOrderId} - ${so.productCode} (${so.quantity} units, remaining ${getRemainingSalesOrderQty(so.salesOrderId)} units)`,
                disabled: getRemainingSalesOrderQty(so.salesOrderId) <= 0,
              }))}
              disabled={!!editingOrder}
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
              disabled={!!selectedProductCode}
            />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="plannedQty"
              label="Planned Quantity"
              rules={[
                { required: true, message: 'Planned quantity is required' },
                { type: 'number', min: 1, message: 'Quantity must be at least 1' },
                {
                  validator: (_, value) => {
                    if (value === undefined || value === null || value === '') {
                      return Promise.resolve();
                    }
                    const maxAllowed = Math.min(
                      MAX_BOTTLES_PER_PRODUCTION_ORDER,
                      selectedSalesOrderId ? getRemainingSalesOrderQty(selectedSalesOrderId) : MAX_BOTTLES_PER_PRODUCTION_ORDER
                    );
                    if (Number(value) > maxAllowed) {
                      return Promise.reject(new Error(`A single production order cannot exceed ${maxAllowed} bottles.`));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
              className="flex-1"
              extra={selectedSalesOrderId ? `Maximum allowed for this sales order: ${Math.min(MAX_BOTTLES_PER_PRODUCTION_ORDER, getRemainingSalesOrderQty(selectedSalesOrderId)).toLocaleString()} bottles` : `Maximum per production order: ${MAX_BOTTLES_PER_PRODUCTION_ORDER} bottles.`}
            >
              <InputNumber
                className="w-full"
                placeholder="Enter quantity"
                min={1}
                max={selectedSalesOrderId ? Math.min(MAX_BOTTLES_PER_PRODUCTION_ORDER, getRemainingSalesOrderQty(selectedSalesOrderId)) : MAX_BOTTLES_PER_PRODUCTION_ORDER}
                disabled={!selectedSalesOrderId || !!editingOrder}
              />
            </Form.Item>
          </Space>

          <Form.Item
            name="dateRange"
            label="Production Schedule"
            rules={[
              { required: true, message: 'Date range is required' },
              { validator: validateProductionDateRange },
            ]}
          >
            <RangePicker
              className="w-full"
              showTime
              allowClear={false}
              onCalendarChange={(dates) => {
                const nextDates = dates as [dayjs.Dayjs, dayjs.Dayjs] | null;
                if (!nextDates || !nextDates[0]) {
                  return;
                }

                lockScheduleStart(nextDates);
              }}
              disabledDate={(current) => {
                const lockedStart = getLockedScheduleStart(editingOrder);
                return !!current && current.isBefore(lockedStart, 'day');
              }}
              disabledTime={(current, type) => {
                if (type === 'start') {
                  return {};
                }

                const lockedStart = getLockedScheduleStart(editingOrder);
                if (!current || !current.isSame(lockedStart, 'day')) {
                  return {};
                }

                const startHour = lockedStart.hour();
                const startMinute = lockedStart.minute();
                const startSecond = lockedStart.second();

                return {
                  disabledHours: () => Array.from({ length: 24 }, (_, hour) => hour).filter((hour) => hour < startHour),
                  disabledMinutes: (selectedHour) => {
                    if (selectedHour !== startHour) {
                      return [];
                    }
                    return Array.from({ length: 60 }, (_, minute) => minute).filter((minute) => minute < startMinute);
                  },
                  disabledSeconds: (selectedHour, selectedMinute) => {
                    if (selectedHour !== startHour || selectedMinute !== startMinute) {
                      return [];
                    }
                    return Array.from({ length: 60 }, (_, second) => second).filter((second) => second < startSecond);
                  },
                };
              }}
            />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="tactTime"
              label="TACT Time (minutes)"
              className="flex-1"
              tooltip="Automatically set from the Planned Cycle Time of the operation when it completes"
            >
              <InputNumber className="w-full" placeholder="e.g., 0.5" min={0.01} step={0.01} disabled />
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

          <Space className="w-full" size="large">
            <Form.Item
              name="shiftId"
              label="Shift"
              className="flex-1"
              rules={[{ required: true, message: 'Shift is required' }]}
            >
              <Select
                placeholder="Select shift"
                options={SHIFT_OPTIONS}
                allowClear={false}
              />
            </Form.Item>

            <Form.Item
              name="operatorName"
              label="Operator Name"
              className="flex-1"
              rules={[{ required: true, message: 'Operator name is required' }]}
            >
              <Input placeholder="Enter operator name" />
            </Form.Item>
          </Space>

          {editingOrder && (
            <Form.Item
              name="actualCycleTime"
              label="Actual Cycle Time (mm:ss)"
              tooltip="Automatically set from the completed operation and shown as read-only"
              rules={[
                {
                  validator: (_, value) => {
                    if (!value) return Promise.resolve();
                    if (typeof value !== 'string') {
                      return Promise.reject(new Error('Please enter time in mm:ss format'));
                    }
                    if (!isValidMMSS(value)) {
                      return Promise.reject(new Error('Invalid format. Please use mm:ss (e.g., 1:30 or 0:28)'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input className="w-full" placeholder="e.g., 1:30 (1 min 30 sec)" disabled />
            </Form.Item>
          )}

          <Form.Item
            name="notes"
            label="Production Notes"
          >
            <TextArea rows={3} placeholder="Optional production notes" />
          </Form.Item>

          {editingOrder && (
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                <Select.Option value="draft">Draft</Select.Option>
                <Select.Option value="scheduled">Scheduled</Select.Option>
                <Select.Option value="quality_check">Quality Check</Select.Option>
                <Select.Option value="completed">Completed</Select.Option>
                <Select.Option value="cancelled">Cancelled</Select.Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingOrder ? 'Update Production Order' : 'Create Production Order'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        title={`Production Order Details - ${viewingOrder?.productionOrderId || ''}`}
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
                  <label className="text-sm text-gray-500">Production Order ID</label>
                  <p className="font-medium">{viewingOrder.productionOrderId}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Sales Order ID</label>
                  <p className="font-medium">{viewingOrder.salesOrderId}</p>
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
                <div>
                  <label className="text-sm text-gray-500">Priority</label>
                  <p>
                    <Tag color={viewingOrder.priority === 'high' ? 'red' : viewingOrder.priority === 'normal' ? 'blue' : 'default'}>
                      {viewingOrder.priority.toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </div>
            </div>

            {/* Production Metrics */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Production Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Planned Quantity</label>
                  <p className="font-medium">{viewingOrder.plannedQty.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Produced Quantity</label>
                  <p className="font-medium">{viewingOrder.producedQty.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Good Count</label>
                  <p className="font-medium">{viewingOrder.goodCount.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Reject Count</label>
                  <p className="font-medium">{viewingOrder.rejectCount.toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">TACT Time</label>
                  <p className="font-medium">{viewingOrder.tactTime} min</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Actual Cycle Time</label>
                  <p className="font-medium">
                    {viewingOrder.actualCycleTime ? `${viewingOrder.actualCycleTime} min` : '-'}
                  </p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-gray-500 mb-2 block">Progress</label>
                  <Progress 
                    percent={Math.round((viewingOrder.producedQty / viewingOrder.plannedQty) * 100)} 
                    status={viewingOrder.producedQty >= viewingOrder.plannedQty ? 'success' : 'active'}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {viewingOrder.producedQty} / {viewingOrder.plannedQty} units
                  </p>
                </div>
              </div>
            </div>

            {/* Schedule Information */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Schedule Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Start Date</label>
                  <p className="font-medium">
                    {parseIstDate(viewingOrder.startDate)?.format('MMM DD, YYYY HH:mm') || '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">End Date</label>
                  <p className="font-medium">
                    {parseIstDate(viewingOrder.endDate)?.format('MMM DD, YYYY HH:mm') || '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Shift</label>
                  <p className="font-medium">{viewingOrder.shiftId ? `Shift ${viewingOrder.shiftId}` : '-'}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Operator Name</label>
                  <p className="font-medium">{viewingOrder.operatorName || '-'}</p>
                </div>
              </div>
            </div>

            {/* Notes */}
            {viewingOrder.notes && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-4">Production Notes</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{viewingOrder.notes}</p>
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
