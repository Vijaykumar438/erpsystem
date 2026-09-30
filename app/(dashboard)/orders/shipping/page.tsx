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
  CarOutlined,
  CheckCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { ShippingSchedule, SalesOrder, ProductionOrder, Quality } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ShippingScheduleTutorial from '@/components/tutorial/ShippingScheduleTutorial';

const { TextArea } = Input;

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

    const availableOrders = salesOrderCandidates.filter((salesOrder) =>
      salesOrder &&
      salesOrder.status &&
      approvedSalesOrderIds.has(salesOrder.salesOrderId) &&
      (
        salesOrder.status === 'released' ||
        salesOrder.status === 'approved' ||
        salesOrder.status === 'completed' ||
        salesOrder.status === 'in_production'
      )
    );

    setSalesOrders(availableOrders);
  }, [salesOrderCandidates, productionOrders, qualityInspections]);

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

  const handleDispatch = async (shipment: ShippingSchedule) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    try {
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
        // Show detailed error notification
        const status = response.status;
        const errorMessage = data.message || 'Failed to dispatch shipment';
        
        let errorType = 'Unknown Error';
        let troubleshootingTips: string[] = [];
        
        if (status === 400) {
          errorType = 'Validation Error';
          if (errorMessage.includes('Tenant ID')) {
            troubleshootingTips = [
              'Ensure you are logged in and have selected a tenant',
              'Try refreshing the page and logging in again',
            ];
          } else if (errorMessage.includes('No fields to update')) {
            troubleshootingTips = [
              'The shipment status may already be set to in_transit',
              'Try refreshing the page to see the current status',
            ];
          } else {
            troubleshootingTips = [
              'Please check all required fields are filled correctly',
              'Verify the shipment data is valid',
            ];
          }
        } else if (status === 404) {
          errorType = 'Not Found';
          troubleshootingTips = [
            'The shipment may have been deleted by another user',
            'Try refreshing the page to see the latest shipments',
            'Verify the shipment ID is correct',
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
              'A shipment with this ID or similar details already exists',
              'Try using a different shipment ID or check existing shipments',
            ];
          } else if (errorMessage.includes('Foreign key constraint') || errorMessage.includes('FOREIGN KEY')) {
            errorType = 'Reference Error';
            troubleshootingTips = [
              'The sales order ID or customer order ID may not exist',
              'Verify the referenced order IDs are valid',
              'Check that the orders exist in the system before dispatching',
            ];
          } else {
            troubleshootingTips = [
              'An unexpected error occurred on the server',
              'Try again in a few moments',
              'If the problem persists, contact support with the error details below',
            ];
          }
        }
        
        notification.error({
          message: 'Failed to Dispatch Shipment',
          description: (
            <div>
              <div style={{ marginBottom: '12px', color: '#262626' }}>
                {errorMessage}
              </div>
              <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7', marginBottom: '12px' }}>
                <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Error Details:</div>
                <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                  <div><strong>Error Type:</strong> {errorType}</div>
                  <div><strong>HTTP Status:</strong> {status}</div>
                  <div><strong>Shipment ID:</strong> {shipment.shippingId}</div>
                  {shipment.salesOrderId && (
                    <div><strong>Sales Order ID:</strong> {shipment.salesOrderId}</div>
                  )}
                  {shipment.customerOrderId && (
                    <div><strong>Customer Order ID:</strong> {shipment.customerOrderId}</div>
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
        message: 'Failed to Dispatch Shipment',
        description: (
          <div>
            <div style={{ marginBottom: '12px', color: '#262626' }}>
              {error.message || 'An unexpected error occurred while dispatching the shipment'}
            </div>
            <div style={{ padding: '8px', backgroundColor: '#fff2f0', borderRadius: '4px', border: '1px solid #ffccc7' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Possible Causes:</div>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#595959', lineHeight: '1.8' }}>
                <li>Network connection issue - check your internet connection</li>
                <li>Server is temporarily unavailable - try again in a few moments</li>
                <li>Request timeout - the dispatch operation may have taken too long</li>
              </ul>
            </div>
            <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
              <strong>Shipment ID:</strong> {shipment.shippingId}
            </div>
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
    }
  };

  const handleSubmit = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {

      const shipmentData = {
        ...values,
        tenantId,
        dispatchDate: values.dispatchDate.toISOString(),
        expectedDeliveryDate: values.expectedDeliveryDate ? values.expectedDeliveryDate.toISOString() : null,
        bottleIdsShipped: Array.isArray(values.bottleIdsShipped) && values.bottleIdsShipped.length > 0
          ? values.bottleIdsShipped.filter((id: any) => id && typeof id === 'string' && id.trim().length > 0).join(',') 
          : (values.bottleIdsShipped && typeof values.bottleIdsShipped === 'string' && values.bottleIdsShipped.trim().length > 0 ? values.bottleIdsShipped.trim() : null),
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
      const latestProductionEndDate = getLatestProductionEndDate(soId);
      form.setFieldsValue({
        quantity: so.quantity,
        customerOrderId: so.customerOrderId,
        productCode: so.productCode,
        dispatchDate: latestProductionEndDate ? dayjs(latestProductionEndDate) : undefined,
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'default',
      planned: 'blue',
      in_transit: 'processing',
      delivered: 'success',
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
    if (currentStatus === 'delivered') {
      return [];
    }

    const statusTransitions: Record<string, string[]> = {
      draft: ['planned'],
      planned: ['in_transit'],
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

    if (shipment.status === 'planned') {
      items.push({ type: 'divider' });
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
              className="flex-1"
            >
              <DatePicker showTime className="w-full" placeholder="Expected delivery" />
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
          >
            <Select
              mode="tags"
              placeholder="Enter or select traceability IDs (e.g., BOT-20241108-001, BOT-20241108-002)"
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
                <Select.Option value="draft">Draft</Select.Option>
                <Select.Option value="planned">Planned</Select.Option>
                <Select.Option value="in_transit">In Transit</Select.Option>
                <Select.Option value="delivered">Delivered</Select.Option>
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
