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
  SyncOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { ShippingSchedule, SalesOrder, ProductionOrder, Quality } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ShippingScheduleTutorial from '@/components/tutorial/ShippingScheduleTutorial';

const { TextArea } = Input;

const normalizeTraceabilityIds = (value: unknown): string[] => {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .flatMap((item) => (Array.isArray(item) ? item : [item]))
      .map((item) => String(item).trim().toUpperCase())
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim().toUpperCase())
      .filter(Boolean);
  }

  return [String(value).trim().toUpperCase()].filter(Boolean);
};

export default function ShippingPage() {
  const [shipments, setShipments] = useState<ShippingSchedule[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [salesOrderCandidates, setSalesOrderCandidates] = useState<SalesOrder[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [qualityInspections, setQualityInspections] = useState<Quality[]>([]);
  const [bottleIds, setBottleIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState<ShippingSchedule | null>(null);
  const [viewDetailsModalOpen, setViewDetailsModalOpen] = useState(false);
  const [viewingShipment, setViewingShipment] = useState<ShippingSchedule | null>(null);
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
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchShipments();
      fetchSalesOrders();
      fetchProductionOrders();
      fetchQualityInspections();
      fetchBottleIds();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchBottleIds = async () => {
    if (!tenantId) return;
    try {
      // Fetch bottle IDs from Quality Inspections where they are entered
      const response = await api.get(`/api/quality/inspections?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        // Extract unique bottle IDs from quality inspections
        const ids: string[] = data.data
          .map((inspection: any) => inspection.bottleId)
          .filter((id: any): id is string => id && typeof id === 'string' && id.length > 0);
        // Remove duplicates
        const uniqueIds: string[] = Array.from(new Set<string>(ids));
        setBottleIds(uniqueIds);
      }
    } catch (error) {
      // Silently fail - bottle IDs are optional
      setBottleIds([]);
    }
  };

  const fetchShipments = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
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
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/orders/sales-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setSalesOrderCandidates(data.data || []);
      } else {
        setSalesOrderCandidates([]);
      }
    } catch (error) {
      // Silently fail - will retry on next render
      setSalesOrderCandidates([]);
    }
  };

  const fetchQualityInspections = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/quality/inspections?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setQualityInspections(data.data);
      } else {
        setQualityInspections([]);
      }
    } catch (error) {
      setQualityInspections([]);
    }
  };

  const fetchProductionOrders = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/production/orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setProductionOrders(data.data);
      } else {
        setProductionOrders([]);
      }
    } catch (error) {
      setProductionOrders([]);
    }
  };

  const getLatestProductionEndDate = (salesOrderId: string) => {
    const approvedProductionOrderIds = new Set(
      qualityInspections
        .filter((inspection) => inspection.approvedForShipping)
        .map((inspection) => inspection.productionOrderId)
    );

    const linkedProductionOrders = productionOrders
      .filter((po) => po.salesOrderId === salesOrderId && po.status !== 'cancelled' && approvedProductionOrderIds.has(po.productionOrderId))
      .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());

    return linkedProductionOrders[0]?.endDate || null;
  };

  useEffect(() => {
    const approvedProductionOrderIds = new Set(
      qualityInspections
        .filter((inspection) => inspection.approvedForShipping)
        .map((inspection) => inspection.productionOrderId)
    );

    const approvedSalesOrderIds = new Set(
      productionOrders
        .filter((productionOrder) => approvedProductionOrderIds.has(productionOrder.productionOrderId))
        .map((productionOrder) => productionOrder.salesOrderId)
    );

    const usedSalesOrderIds = new Set(
      shipments
        .filter((shipment) => shipment.salesOrderId && shipment.status !== 'cancelled')
        .map((shipment) => shipment.salesOrderId)
    );

    const availableOrders = salesOrderCandidates.filter((salesOrder) =>
      salesOrder &&
      salesOrder.status &&
      approvedSalesOrderIds.has(salesOrder.salesOrderId) &&
      salesOrder.status === 'in_production' &&
      !usedSalesOrderIds.has(salesOrder.salesOrderId)
    );

    setSalesOrders(availableOrders);
  }, [salesOrderCandidates, productionOrders, qualityInspections, shipments]);

  useEffect(() => {
    if (!modalOpen || editingShipment) return;

    const selectedSalesOrderId = form.getFieldValue('salesOrderId');
    if (!selectedSalesOrderId) return;

    const latestProductionEndDate = getLatestProductionEndDate(selectedSalesOrderId);
    if (latestProductionEndDate) {
      form.setFieldsValue({
        dispatchDate: dayjs(latestProductionEndDate),
      });
    }
  }, [modalOpen, editingShipment, productionOrders, form]);

  const handleAdd = () => {
    setEditingShipment(null);
    form.resetFields();
    form.setFieldsValue({});
    setModalOpen(true);
  };

  const handleEdit = (shipment: ShippingSchedule) => {
    setEditingShipment(shipment);
    const bottleIdsArray = shipment.bottleIdsShipped 
      ? (typeof shipment.bottleIdsShipped === 'string' && shipment.bottleIdsShipped.includes(',') 
          ? shipment.bottleIdsShipped.split(',').map(id => id.trim()).filter(id => id.length > 0)
          : [shipment.bottleIdsShipped].filter(id => id && id.length > 0))
      : [];
    form.setFieldsValue({
      ...shipment,
      dispatchDate: shipment.dispatchDate ? dayjs(shipment.dispatchDate) : dayjs(),
      expectedDeliveryDate: shipment.expectedDeliveryDate ? dayjs(shipment.expectedDeliveryDate) : null,
      bottleIdsShipped: bottleIdsArray,
    });
    setModalOpen(true);
  };

  const handleDelete = (shipment: ShippingSchedule) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

    Modal.confirm({
      title: 'Delete Shipment',
      content: `Are you sure you want to delete shipment ${shipment.shippingId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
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

  const handleSubmit = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {

      const normalizedBottleIds = normalizeTraceabilityIds(values.bottleIdsShipped);
      if (normalizedBottleIds.length === 0) {
        message.error('Traceability ID is required.');
        setLoading(false);
        return;
      }

      const shipmentData = {
        ...values,
        tenantId,
        dispatchDate: values.dispatchDate.toISOString(),
        expectedDeliveryDate: values.expectedDeliveryDate ? values.expectedDeliveryDate.toISOString() : null,
        bottleIdsShipped: normalizedBottleIds.join(','),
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

  const handleSalesOrderChange = async (soId: string) => {
    const so = salesOrders.find(s => s.salesOrderId === soId);
    if (!so) return;

    let linkedCustomerDeliveryDate: Date | null = null;
    if (so.customerOrderId && tenantId) {
      try {
        const response = await api.get(`/api/orders/customer-orders/${so.customerOrderId}?tenantId=${tenantId}`);
        const data = await response.json();
        if (data.success && data.data?.deliveryDate) {
          linkedCustomerDeliveryDate = new Date(data.data.deliveryDate);
        }
      } catch {
        linkedCustomerDeliveryDate = null;
      }
    }

    const latestProductionEndDate = getLatestProductionEndDate(soId);
    form.setFieldsValue({
      quantity: so.quantity,
      customerOrderId: so.customerOrderId,
      productCode: so.productCode,
      dispatchDate: latestProductionEndDate ? dayjs(latestProductionEndDate) : undefined,
      expectedDeliveryDate: linkedCustomerDeliveryDate ? dayjs(linkedCustomerDeliveryDate) : undefined,
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'default',
      planned: 'blue',
      in_transit: 'processing',
      delivered: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const handleStatusUpdate = async (shipment: ShippingSchedule, newStatus: string) => {
    if (!tenantId) return;

    if (shipment.status === 'delivered') {
      message.warning('Cannot change status of delivered shipments');
      return;
    }

    Modal.confirm({
      title: 'Update Shipment Status',
      content: `Are you sure you want to change the status from "${shipment.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}" to "${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}"?`,
      okText: 'Yes, Update',
      okType: 'primary',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          setLoading(true);
          const response = await api.put(`/api/orders/shipping/${shipment.shippingId}?tenantId=${tenantId}`, {
            tenantId,
            status: newStatus,
            bottleIdsShipped: shipment.bottleIdsShipped,
          });
          const data = await response.json();

          if (data.success) {
            message.success(`Shipment status updated to ${newStatus.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`);
            fetchShipments();
          } else {
            message.error(data.message || 'Failed to update shipment status');
          }
        } catch (error) {
          message.error('Failed to update shipment status');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const getAvailableStatuses = (currentStatus: string): string[] => {
    if (currentStatus === 'delivered' || currentStatus === 'cancelled') {
      return [];
    }

    const statusTransitions: Record<string, string[]> = {
      draft: ['planned', 'cancelled'],
      planned: ['in_transit', 'cancelled'],
      in_transit: ['delivered'],
    };

    return statusTransitions[currentStatus] || [];
  };

  const handleViewDetails = async (shipment: ShippingSchedule) => {
    setDetailLoading(true);
    try {
      if (!tenantId) {
        message.error('Please select a tenant');
        return;
      }
      const response = await api.get(`/api/orders/shipping/${shipment.shippingId}?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setViewingShipment(data.data);
        setViewDetailsModalOpen(true);
      } else {
        message.error(data.message || 'Failed to load shipment details');
      }
    } catch (error) {
      message.error('Failed to load shipment details');
    } finally {
      setDetailLoading(false);
    }
  };

  const getActionMenuItems = (shipment: ShippingSchedule): MenuProps['items'] => {
    const availableStatuses = getAvailableStatuses(shipment.status);
    const statusMenuItems: MenuProps['items'] = availableStatuses.map((status) => ({
      key: `status-${status}`,
      label: status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      onClick: () => handleStatusUpdate(shipment, status),
    }));

    const items: MenuProps['items'] = [
      {
        key: 'view',
        icon: <EyeOutlined />,
        label: 'View Details',
        onClick: () => handleViewDetails(shipment),
      },
      {
        key: 'edit',
        icon: <EditOutlined />,
        label: 'Edit Shipment',
        onClick: () => handleEdit(shipment),
        disabled: shipment.status === 'delivered',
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
      label: 'Delete Shipment',
      danger: true,
      onClick: () => handleDelete(shipment),
      disabled: !canDeleteRecords,
    });

    return items;
  };

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <ShippingScheduleTutorial />;
  }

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
      title: 'Customer Order',
      dataIndex: 'customerOrderId',
      key: 'customerOrderId',
      render: (id) => id || '-',
    },
    {
      title: 'Product Code',
      dataIndex: 'productCode',
      key: 'productCode',
      render: (code) => code || '-',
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
      title: 'Expected Delivery',
      dataIndex: 'expectedDeliveryDate',
      key: 'expectedDeliveryDate',
      render: (date) => date ? dayjs(date).format('MMM DD, YYYY HH:mm') : '-',
    },
    {
      title: 'Shipped IDs',
      dataIndex: 'bottleIdsShipped',
      key: 'bottleIdsShipped',
      render: (ids) => {
        if (!ids || typeof ids !== 'string') return '-';
        const idArray = ids.includes(',') ? ids.split(',').slice(0, 2).map(id => id.trim()).filter(id => id.length > 0) : [ids.trim()].filter(id => id.length > 0);
        if (idArray.length === 0) return '-';
        const totalCount = ids.includes(',') ? ids.split(',').filter(id => id.trim().length > 0).length : 1;
        return (
          <Space wrap>
            {idArray.map((id: string, idx: number) => (
              <Tag key={idx} color="blue">{id}</Tag>
            ))}
            {totalCount > 2 && (
              <Tag>+{totalCount - 2} more</Tag>
            )}
          </Space>
        );
      },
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
        { text: 'Planned', value: 'planned' },
        { text: 'In Transit', value: 'in_transit' },
        { text: 'Delivered', value: 'delivered' },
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
        <h1 className="text-3xl font-bold text-gray-800">Shipping Schedule</h1>
        <Space>
          <Button
            icon={<SyncOutlined />}
            onClick={() => {
              fetchSalesOrders();
              message.success('Sales orders refreshed');
            }}
            size="large"
          >
            Refresh Sales Orders
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="large"
          >
            Create Shipping Schedule
          </Button>
        </Space>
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
              disabled={!!editingShipment}
            />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="customerOrderId"
              label="Customer Order ID"
              className="flex-1"
            >
              <Input 
                disabled 
                placeholder="Auto-filled from Sales Order"
              />
            </Form.Item>
            <Form.Item
              name="productCode"
              label="Product Code"
              className="flex-1"
            >
              <Input 
                disabled 
                placeholder="Auto-filled from Sales Order"
              />
            </Form.Item>
          </Space>

          <Space className="w-full" size="large">
            <Form.Item
              name="dispatchDate"
              label="Dispatch Date & Time"
              rules={[{ required: true, message: 'Dispatch date is required' }]}
              className="flex-1"
              extra="Auto-filled from the latest production order end date for the selected sales order."
            >
              <DatePicker showTime className="w-full" disabled />
            </Form.Item>
            <Form.Item
              name="expectedDeliveryDate"
              label="Expected Delivery Date"
              rules={[
                () => ({
                  validator(_, value) {
                    if (!value) {
                      return Promise.resolve();
                    }

                    if (dayjs(value).isBefore(dayjs().startOf('day'))) {
                      return Promise.reject(new Error('Expected delivery date cannot be in the past.'));
                    }

                    return Promise.resolve();
                  },
                }),
              ]}
              className="flex-1"
            >
              <DatePicker
                showTime
                className="w-full"
                placeholder="Expected delivery"
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </Form.Item>
          </Space>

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
            name="bottleIdsShipped"
            label="Shipped IDs"
            tooltip="Enter traceability IDs (comma-separated) or select from traceability"
            rules={[
              {
                validator: (_, value) => {
                  if (!value || (Array.isArray(value) && value.length === 0)) {
                    return Promise.reject(new Error('Traceability ID is required.'));
                  }

                  const ids = normalizeTraceabilityIds(value);

                  if (ids.length === 0) {
                    return Promise.reject(new Error('Traceability ID is required.'));
                  }

                  if (ids.every((id) => /^Q([1-9]\d*)$/.test(id))) {
                    return Promise.resolve();
                  }

                  return Promise.reject(new Error('Use traceability IDs in Q1 to Qn format with uppercase Q.'));
                },
              },
            ]}
          >
            <Select
              mode="tags"
              placeholder="Enter or select traceability IDs (e.g., Q1, Q2)"
              options={bottleIds.filter(id => id && typeof id === 'string' && id.length > 0).map(id => ({ value: id, label: id }))}
              filterOption={(inputValue, option) =>
                (option?.label || '').toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
              }
              tokenSeparators={[',']}
              notFoundContent={bottleIds.length === 0 ? 'No traceability IDs available. Generate IDs during production.' : 'No matching traceability IDs'}
            />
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
                <Select.Option value="planned">Planned</Select.Option>
                <Select.Option value="in_transit">In Transit</Select.Option>
                <Select.Option value="delivered">Delivered</Select.Option>
                <Select.Option value="cancelled">Cancelled</Select.Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                {editingShipment ? 'Update Schedule' : 'Save'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        title={`Shipping Schedule Details - ${viewingShipment?.shippingId || ''}`}
        open={viewDetailsModalOpen}
        onCancel={() => {
          setViewDetailsModalOpen(false);
          setViewingShipment(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setViewDetailsModalOpen(false);
            setViewingShipment(null);
          }}>
            Close
          </Button>,
          viewingShipment && viewingShipment.status !== 'delivered' && (
            <Button 
              key="edit" 
              type="primary" 
              onClick={() => {
                setViewDetailsModalOpen(false);
                handleEdit(viewingShipment);
              }}
            >
              Edit Shipment
            </Button>
          ),
        ]}
        width={800}
      >
        {detailLoading ? (
          <div className="text-center py-8">
            <Spin size="large" />
          </div>
        ) : viewingShipment ? (
          <div className="space-y-6 mt-4">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Shipping ID</label>
                  <p className="font-medium">{viewingShipment.shippingId}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Sales Order ID</label>
                  <p className="font-medium">{viewingShipment.salesOrderId}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Customer Order ID</label>
                  <p className="font-medium">{viewingShipment.customerOrderId}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Status</label>
                  <p>
                    <Tag color={getStatusColor(viewingShipment.status)}>
                      {viewingShipment.status.replace('_', ' ').toUpperCase()}
                    </Tag>
                  </p>
                </div>
              </div>
            </div>

            {/* Shipping Details */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Shipping Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Dispatch Date</label>
                  <p className="font-medium">
                    {dayjs(viewingShipment.dispatchDate).format('MMM DD, YYYY')}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Expected Delivery Date</label>
                  <p className="font-medium">
                    {viewingShipment.expectedDeliveryDate 
                      ? dayjs(viewingShipment.expectedDeliveryDate).format('MMM DD, YYYY')
                      : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Destination</label>
                  <p className="font-medium">{viewingShipment.destination}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Quantity</label>
                  <p className="font-medium">{viewingShipment.quantity.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Vehicle & Driver Information */}
            {(viewingShipment.vehicleNumber || viewingShipment.driverName || viewingShipment.driverContact) && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-4">Vehicle & Driver Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  {viewingShipment.vehicleNumber && (
                    <div>
                      <label className="text-sm text-gray-500">Vehicle Number</label>
                      <p className="font-medium">{viewingShipment.vehicleNumber}</p>
                    </div>
                  )}
                  {viewingShipment.driverName && (
                    <div>
                      <label className="text-sm text-gray-500">Driver Name</label>
                      <p className="font-medium">{viewingShipment.driverName}</p>
                    </div>
                  )}
                  {viewingShipment.driverContact && (
                    <div>
                      <label className="text-sm text-gray-500">Driver Contact</label>
                      <p className="font-medium">{viewingShipment.driverContact}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Bottle IDs */}
            {viewingShipment.bottleIdsShipped && (
              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold mb-4">Bottle IDs Shipped</h3>
                <div className="max-h-40 overflow-y-auto">
                  <p className="text-sm text-gray-700 font-mono break-words">
                    {Array.isArray(viewingShipment.bottleIdsShipped) 
                      ? viewingShipment.bottleIdsShipped.join(', ')
                      : viewingShipment.bottleIdsShipped}
                  </p>
                </div>
              </div>
            )}

            {/* Timeline Information */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Timeline</h3>
              <div className="grid grid-cols-2 gap-4">
                {viewingShipment.dispatchedAt && (
                  <div>
                    <label className="text-sm text-gray-500">Dispatched At</label>
                    <p className="font-medium">
                      {dayjs(viewingShipment.dispatchedAt).format('MMM DD, YYYY HH:mm')}
                    </p>
                  </div>
                )}
                {viewingShipment.deliveredAt && (
                  <div>
                    <label className="text-sm text-gray-500">Delivered At</label>
                    <p className="font-medium">
                      {dayjs(viewingShipment.deliveredAt).format('MMM DD, YYYY HH:mm')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Audit Information */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-4">Audit Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Created By</label>
                  <p className="font-medium">{viewingShipment.createdBy}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Created At</label>
                  <p className="font-medium">
                    {dayjs(viewingShipment.createdAt).format('MMM DD, YYYY HH:mm')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
