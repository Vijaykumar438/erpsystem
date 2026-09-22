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
  CheckCircleOutlined,
  CloseCircleOutlined,
  CheckOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { ProductionOrder, Product, SalesOrder, Quality } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ProductionOrdersTutorial from '@/components/tutorial/ProductionOrdersTutorial';
import { SHIFT_OPTIONS } from '@/lib/utils/shifts';
import { mmssToSeconds, secondsToMmss, isValidMMSS } from '@/lib/utils/time-format';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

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
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [completingOrder, setCompletingOrder] = useState<ProductionOrder | null>(null);
  const [qualityInspections, setQualityInspections] = useState<Quality[]>([]);
  const [loadingInspections, setLoadingInspections] = useState(false);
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

  const getAllocatedProductionQty = (salesOrderId: string) => {
    return orders
      .filter((order) => order.salesOrderId === salesOrderId && order.status !== 'cancelled')
      .reduce((sum, order) => sum + (order.plannedQty || 0), 0);
  };

  const getRemainingSalesOrderQty = (salesOrderId?: string) => {
    if (!salesOrderId) return 0;

    const salesOrder = salesOrders.find((so) => so.salesOrderId === salesOrderId);
    if (!salesOrder) return 0;

    const allocatedQty = getAllocatedProductionQty(salesOrderId);
    return Math.max((salesOrder.quantity || 0) - allocatedQty, 0);
  };

  const showMaterialShortageNotification = (shortMaterials: any[]) => {
    const materialList = shortMaterials.map((mat: any, index: number) => (
      <div key={index} style={{ marginBottom: '8px', padding: '4px 0', borderBottom: index < shortMaterials.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
        <div style={{ fontWeight: 500, color: '#262626' }}>{mat.materialCode}</div>
        <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '2px' }}>
          Material Order: {mat.materialOrderId}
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
    form.setFieldsValue({
      tactTime: 30,
      priority: 'normal',
    });
    setModalOpen(true);
  };

  const handleEdit = (order: ProductionOrder) => {
    setEditingOrder(order);
    // Convert actualCycleTime from seconds to mm:ss format for display
    const formValues: any = {
      ...order,
      dateRange: [dayjs(order.startDate), dayjs(order.endDate)],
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
      // Convert actualCycleTime from mm:ss to seconds for storage
      const orderData: any = {
        ...values,
        tenantId,
        startDate: values.dateRange[0].toISOString(),
        endDate: values.dateRange[1].toISOString(),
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

  const fetchQualityInspections = async (productionOrderId: string) => {
    if (!tenantId) return;
    setLoadingInspections(true);
    try {
      const response = await api.get(`/api/quality/inspections?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        // Filter inspections for this production order
        const filtered = (data.data || []).filter((qi: Quality) => 
          qi.productionOrderId === productionOrderId
        );
        // Sort by inspection date (most recent first)
        filtered.sort((a: Quality, b: Quality) => 
          new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
        );
        setQualityInspections(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch quality inspections:', error);
      setQualityInspections([]);
    } finally {
      setLoadingInspections(false);
    }
  };

  const handleCompleteProduction = async () => {
    if (!tenantId || !completingOrder) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {
      const response = await api.put(`/api/production/orders/${completingOrder.productionOrderId}?tenantId=${tenantId}`, { 
        status: 'completed',
        tenantId,
      });
      const data = await response.json();
      if (data.success) {
        message.success('Production completed successfully');
        setCompleteModalOpen(false);
        setCompletingOrder(null);
        setQualityInspections([]);
        fetchOrders();
      } else {
        message.error(data.message || 'Failed to complete production');
      }
    } catch (error) {
      message.error('Failed to complete production');
    } finally {
      setLoading(false);
    }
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

    if (order.status === 'scheduled') {
      items.push({
        key: 'start',
        icon: <PlayCircleOutlined />,
        label: 'Start Production',
        onClick: async () => {
          try {
            if (!tenantId) {
              message.error('Please select a tenant');
              return;
            }

            const response = await api.put(`/api/production/orders/${order.productionOrderId}?tenantId=${tenantId}`, { 
              status: 'in_progress',
              tenantId,
            });
            
            const data = await response.json();
            
            if (data.success) {
              message.success('Production started');
              fetchOrders();
            } else {
              // Check if this is a material shortage error (status 400 with PRODUCTION_BLOCKED)
              if ((response.status === 400 || !response.ok) && data.error === 'PRODUCTION_BLOCKED' && data.shortMaterials && data.shortMaterials.length > 0) {
                showMaterialShortageNotification(data.shortMaterials);
              } else {
                message.error(data.message || 'Failed to start production');
              }
            }
          } catch (error: any) {
            // Handle network errors or JSON parsing errors
            console.error('Error starting production:', error);
            message.error('Failed to start production');
          }
        },
      });
    }

    if (order.status === 'in_progress') {
      items.push({
        key: 'pause',
        icon: <PauseCircleOutlined />,
        label: 'Pause Production',
        onClick: async () => {
          try {
            if (!tenantId) {
              message.error('Please select a tenant');
              return;
            }

            const response = await api.put(`/api/production/orders/${order.productionOrderId}?tenantId=${tenantId}`, { 
              status: 'scheduled',
              tenantId,
            });
            const data = await response.json();
            if (data.success) {
              message.success('Production paused');
              fetchOrders();
            } else {
              message.error(data.message || 'Failed to pause production');
            }
          } catch (error) {
            message.error('Failed to pause production');
          }
        },
      });
      items.push({
        key: 'move_to_quality',
        icon: <CheckOutlined />,
        label: 'Move to Quality Check',
        onClick: async () => {
          Modal.confirm({
            title: 'Move to Quality Check',
            content: `Are you sure production is complete and ready for quality inspection?`,
            okText: 'Yes, Move to Quality',
            onOk: async () => {
              try {
                if (!tenantId) {
                  message.error('Please select a tenant');
                  return;
                }

                const response = await api.put(`/api/production/orders/${order.productionOrderId}?tenantId=${tenantId}`, { 
                  status: 'quality_check',
                  tenantId,
                });
                const data = await response.json();
                if (data.success) {
                  message.success('Production moved to quality check');
                  fetchOrders();
                } else {
                  message.error(data.message || 'Failed to move to quality check');
                }
              } catch (error) {
                message.error('Failed to move to quality check');
              }
            },
          });
        },
      });
    }

    if (order.status === 'quality_check') {
      items.push({
        key: 'complete',
        icon: <CheckCircleOutlined />,
        label: 'Complete Production',
        onClick: async () => {
          setCompletingOrder(order);
          await fetchQualityInspections(order.productionOrderId);
          setCompleteModalOpen(true);
        },
      });
    }

    // Add Cancel Order option for draft, scheduled, or in_progress orders
    if (order.status === 'draft' || order.status === 'scheduled' || order.status === 'in_progress') {
      items.push({
        key: 'cancel',
        icon: <CloseCircleOutlined />,
        label: 'Cancel Order',
        danger: true,
        onClick: () => {
          Modal.confirm({
            title: 'Cancel Production Order',
            content: `Are you sure you want to cancel production order ${order.productionOrderId}? This action cannot be undone.`,
            okText: 'Yes, Cancel',
            okType: 'danger',
            onOk: async () => {
              try {
                if (!tenantId) {
                  message.error('Please select a tenant');
                  return;
                }

                const response = await api.put(`/api/production/orders/${order.productionOrderId}?tenantId=${tenantId}`, { 
                  status: 'cancelled',
                  tenantId,
                });
                const data = await response.json();
                if (data.success) {
                  message.success('Production order cancelled');
                  fetchOrders();
                } else {
                  message.error(data.message || 'Failed to cancel production order');
                }
              } catch (error) {
                message.error('Failed to cancel production order');
              }
            },
          });
        },
      });
    }

    items.push({ type: 'divider' });
    items.push({
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Order',
      danger: true,
      onClick: () => handleDelete(order),
      disabled: order.status === 'in_progress' || order.status === 'completed',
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
      render: (date) => dayjs(date).format('MMM DD, YYYY'),
    },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      key: 'endDate',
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

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <ProductionOrdersTutorial />;
  }

  // Show loading spinner during initial load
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
            />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="plannedQty"
              label="Planned Quantity"
              rules={[
                { required: true, message: 'Planned quantity is required' },
                { type: 'number', min: 1, message: 'Quantity must be at least 1' },
              ]}
              className="flex-1"
              extra={selectedSalesOrderId ? `Maximum allowed for this sales order: ${getRemainingSalesOrderQty(selectedSalesOrderId).toLocaleString()} units` : 'Select a sales order to auto-fill the quantity.'}
            >
              <InputNumber
                className="w-full"
                placeholder="Enter quantity"
                min={1}
                max={selectedSalesOrderId ? getRemainingSalesOrderQty(selectedSalesOrderId) : undefined}
                disabled={!selectedSalesOrderId || !!editingOrder}
              />
            </Form.Item>
          </Space>

          <Form.Item
            name="dateRange"
            label="Production Schedule"
            rules={[{ required: true, message: 'Date range is required' }]}
          >
            <RangePicker className="w-full" showTime />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="tactTime"
              label="TACT Time (minutes)"
              rules={[
                { required: true, message: 'TACT time is required' },
                { type: 'number', min: 0.01, message: 'TACT time must be at least 0.01 minutes' },
              ]}
              className="flex-1"
              tooltip="Standard cycle time per unit in minutes"
            >
              <InputNumber className="w-full" placeholder="e.g., 0.5" min={0.01} step={0.01} />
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
            >
              <Select
                placeholder="Select shift"
                options={SHIFT_OPTIONS}
                allowClear
              />
            </Form.Item>

            <Form.Item
              name="operatorName"
              label="Operator Name"
              className="flex-1"
            >
              <Input placeholder="Enter operator name" />
            </Form.Item>
          </Space>

          {editingOrder && (
            <Form.Item
              name="actualCycleTime"
              label="Actual Cycle Time (mm:ss)"
              tooltip="Enter time in minutes:seconds format, e.g., 1:30 for 1 minute 30 seconds"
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
              <Input className="w-full" placeholder="e.g., 1:30 (1 min 30 sec)" />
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
                <Select.Option value="in_progress">In Progress</Select.Option>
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
                    {dayjs(viewingOrder.startDate).format('MMM DD, YYYY HH:mm')}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">End Date</label>
                  <p className="font-medium">
                    {dayjs(viewingOrder.endDate).format('MMM DD, YYYY HH:mm')}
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

      {/* Complete Production Modal with Quality Inspection Summary */}
      <Modal
        title="Complete Production - Quality Inspection Summary"
        open={completeModalOpen}
        onCancel={() => {
          setCompleteModalOpen(false);
          setCompletingOrder(null);
          setQualityInspections([]);
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setCompleteModalOpen(false);
            setCompletingOrder(null);
            setQualityInspections([]);
          }}>
            Cancel
          </Button>,
          <Button 
            key="complete" 
            type="primary" 
            onClick={handleCompleteProduction}
            loading={loading}
            icon={<CheckCircleOutlined />}
          >
            Complete Production
          </Button>,
        ]}
        width={900}
      >
        {loadingInspections ? (
          <div className="text-center py-8">
            <Spin size="large" tip="Loading quality inspection data..." />
          </div>
        ) : (
          <div className="space-y-6 mt-4">
            {completingOrder && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Production Order</h3>
                <div className="bg-gray-50 p-4 rounded">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-500">Production Order ID</label>
                      <p className="font-medium">{completingOrder.productionOrderId}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Product</label>
                      <p className="font-medium">{completingOrder.productCode}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Produced Quantity</label>
                      <p className="font-medium">{completingOrder.producedQty.toLocaleString()} units</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Good Count</label>
                      <p className="font-medium">{completingOrder.goodCount.toLocaleString()} units</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {qualityInspections.length === 0 ? (
              <div className="mb-4">
                <Alert
                  message="No Quality Inspections Found"
                  description={
                    <div>
                      <p className="mb-2">
                        No quality inspections have been recorded for this production order.
                      </p>
                      <p className="text-sm text-gray-600">
                        It's recommended to perform quality inspections before completing production.
                        You can create inspections from the <strong>Quality → Quality Inspection</strong> page.
                      </p>
                    </div>
                  }
                  type="warning"
                  showIcon
                  className="mb-4"
                />
                <Alert
                  message="Proceed with Caution"
                  description="You are completing production without quality inspection records. This may affect traceability and quality reporting."
                  type="warning"
                  showIcon
                />
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">
                    Quality Inspection Results
                  </h3>
                  <Tag color="blue">{qualityInspections.length} Inspection{qualityInspections.length > 1 ? 's' : ''} Found</Tag>
                </div>

                {/* Latest Inspection Summary */}
                {qualityInspections[0] && (
                  <div className="mb-6">
                    <h4 className="font-semibold mb-3 text-blue-600">Latest Inspection</h4>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <label className="text-xs text-gray-500">Inspected Qty</label>
                          <p className="font-semibold text-lg">{qualityInspections[0].inspectedQty.toLocaleString()}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Passed</label>
                          <p className="font-semibold text-lg text-green-600">{qualityInspections[0].passed.toLocaleString()}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Failed</label>
                          <p className="font-semibold text-lg text-red-600">{qualityInspections[0].failed.toLocaleString()}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Pass Rate</label>
                          <p className="font-semibold text-lg">
                            <Tag color={qualityInspections[0].passRate >= 95 ? 'success' : qualityInspections[0].passRate >= 80 ? 'warning' : 'error'}>
                              {qualityInspections[0].passRate.toFixed(2)}%
                            </Tag>
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="text-xs text-gray-500">Disposition</label>
                          <p>
                            <Tag color={getDispositionColor(qualityInspections[0].disposition)}>
                              {qualityInspections[0].disposition?.replace('_', ' ').toUpperCase() || 'N/A'}
                            </Tag>
                          </p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Inspector</label>
                          <p className="font-medium">{qualityInspections[0].inspector}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Inspection Date</label>
                          <p className="font-medium">{dayjs(qualityInspections[0].inspectionDate).format('MMM DD, YYYY HH:mm')}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Approved for Shipping</label>
                          <p>
                            <Tag color={qualityInspections[0].approvedForShipping ? 'success' : 'default'}>
                              {qualityInspections[0].approvedForShipping ? 'YES' : 'NO'}
                            </Tag>
                          </p>
                        </div>
                      </div>
                      {qualityInspections[0].remarks && (
                        <div className="mt-3 pt-3 border-t border-blue-200">
                          <label className="text-xs text-gray-500">Remarks</label>
                          <p className="text-sm">{qualityInspections[0].remarks}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Defect Breakdown */}
                {qualityInspections[0] && (
                  <div className="mb-6">
                    <h4 className="font-semibold mb-3">Defect Breakdown</h4>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {qualityInspections[0].visualDefects > 0 && (
                          <div>
                            <label className="text-xs text-gray-500">Visual Defects</label>
                            <p className="font-semibold text-red-600">{qualityInspections[0].visualDefects}</p>
                          </div>
                        )}
                        {qualityInspections[0].dimensionIssues > 0 && (
                          <div>
                            <label className="text-xs text-gray-500">Dimension Issues</label>
                            <p className="font-semibold text-red-600">{qualityInspections[0].dimensionIssues}</p>
                          </div>
                        )}
                        {qualityInspections[0].weightDeviation > 0 && (
                          <div>
                            <label className="text-xs text-gray-500">Weight Deviation</label>
                            <p className="font-semibold text-red-600">{qualityInspections[0].weightDeviation}</p>
                          </div>
                        )}
                        {qualityInspections[0].capDefects > 0 && (
                          <div>
                            <label className="text-xs text-gray-500">Cap Defects</label>
                            <p className="font-semibold text-red-600">{qualityInspections[0].capDefects}</p>
                          </div>
                        )}
                        {qualityInspections[0].labelIssues > 0 && (
                          <div>
                            <label className="text-xs text-gray-500">Label Issues</label>
                            <p className="font-semibold text-red-600">{qualityInspections[0].labelIssues}</p>
                          </div>
                        )}
                        {qualityInspections[0].otherDefects > 0 && (
                          <div>
                            <label className="text-xs text-gray-500">Other Defects</label>
                            <p className="font-semibold text-red-600">{qualityInspections[0].otherDefects}</p>
                          </div>
                        )}
                      </div>
                      {qualityInspections[0].visualDefects === 0 && 
                       qualityInspections[0].dimensionIssues === 0 && 
                       qualityInspections[0].weightDeviation === 0 && 
                       qualityInspections[0].capDefects === 0 && 
                       qualityInspections[0].labelIssues === 0 && 
                       qualityInspections[0].otherDefects === 0 && (
                        <p className="text-sm text-gray-500 mt-2">No defects recorded</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Multiple Inspections Warning */}
                {qualityInspections.length > 1 && (
                  <Alert
                    message={`${qualityInspections.length} inspections found`}
                    description={`Showing the most recent inspection. All ${qualityInspections.length} inspections are available in the Quality Inspection page.`}
                    type="info"
                    showIcon
                    className="mb-4"
                  />
                )}

                {/* Warning if disposition is reject */}
                {qualityInspections[0]?.disposition?.toLowerCase() === 'reject' && (
                  <Alert
                    message="Rejection Detected"
                    description="The latest inspection has a REJECT disposition. Please review before completing production."
                    type="error"
                    showIcon
                    className="mb-4"
                  />
                )}

                {/* Warning if not approved for shipping */}
                {qualityInspections[0] && !qualityInspections[0].approvedForShipping && (
                  <Alert
                    message="Not Approved for Shipping"
                    description="This inspection is not approved for shipping. Please review the inspection results."
                    type="warning"
                    showIcon
                    className="mb-4"
                  />
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
