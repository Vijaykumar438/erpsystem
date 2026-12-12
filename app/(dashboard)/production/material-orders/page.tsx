'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Select, Input, message, Tag, Space, Card, Statistic, Alert, notification } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { MaterialOrder, ProductionOrder, BOM, Inventory } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import MaterialOrdersTutorial from '@/components/tutorial/MaterialOrdersTutorial';

export default function MaterialOrdersPage() {
  const [orders, setOrders] = useState<MaterialOrder[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [boms, setBoms] = useState<BOM[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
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
      fetchProductionOrders();
      fetchBOMs();
      fetchInventory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchOrders = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/production/material-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setOrders(data.data || []);
      } else {
        message.error(data.message || 'Failed to load material requisitions');
      }
    } catch (error) {
      message.error('Failed to load material requisitions');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductionOrders = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/production/orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setProductionOrders(data.data || []);
      } else {
        console.error('Failed to load production orders:', data.message);
        message.error(data.message || 'Failed to load production orders');
      }
    } catch (error) {
      console.error('Failed to load production orders:', error);
      message.error('Failed to load production orders');
    }
  };

  const fetchBOMs = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/bom?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setBoms(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load BOMs');
    }
  };

  const fetchInventory = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/inventory?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setInventory(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load inventory');
    }
  };

  const handleAutoGenerate = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const handleGenerateMaterials = async (values: any) => {
    const { productionOrderId } = values;
    const po = productionOrders.find(p => p.productionOrderId === productionOrderId);
    
    if (!po) {
      message.error('Production order not found');
      return;
    }

    // Get BOM for the product
    const productBOM = boms.filter(b => b.productCode === po.productCode);
    
    if (productBOM.length === 0) {
      message.error('No BOM configured for this product');
      return;
    }

    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {
      // Create material requisitions for each BOM item
      for (const bomItem of productBOM) {
        const materialInfo = inventory.find(i => i.materialCode === bomItem.materialCode);
        const quantityRequired = po.plannedQty * bomItem.quantityPerUnit;

        await api.post('/api/production/material-orders', {
          tenantId,
          productionOrderId: po.productionOrderId,
          materialCode: bomItem.materialCode,
          materialName: materialInfo?.materialDescription,
          materialDescription: materialInfo?.materialDescription,
          unitOfMeasure: materialInfo?.unitOfMeasure,
          quantityRequired: quantityRequired,
          quantityIssued: 0,
          status: 'draft',
          createdBy: session?.user?.email,
        });
      }

      message.success(`Generated ${productBOM.length} material requisitions for ${productionOrderId}`);
      setModalOpen(false);
      fetchOrders();
    } catch (error) {
      message.error('Failed to generate material requisitions');
    } finally {
      setLoading(false);
    }
  };

  const handleIssue = async (order: MaterialOrder) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    try {
      const response = await api.put(`/api/production/material-orders/${order.materialOrderId}?tenantId=${tenantId}`, {
        tenantId,
        quantityIssued: order.quantityRequired,
        issueDate: new Date().toISOString(),
        status: 'issued',
      });
      const data = await response.json();
      if (data.success) {
        // Check if shortage was detected after issuing
        if (data.data?.shortageFlag) {
          const materialOrder = data.data;
          const remainingRequired = materialOrder.quantityRequired - materialOrder.quantityIssued;
          
          notification.warning({
            message: 'Material Shortage Detected After Issue',
            description: (
              <div>
                <div style={{ marginBottom: '12px', color: '#262626' }}>
                  Material has been issued, but inventory is now insufficient to meet remaining requirements.
                </div>
                <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
                  <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Material Details:</div>
                  <div style={{ fontSize: '13px', color: '#595959', lineHeight: '1.6' }}>
                    <div><strong>Material Code:</strong> {materialOrder.materialCode}</div>
                    <div><strong>Material:</strong> {materialOrder.materialDescription || materialOrder.materialName || 'N/A'}</div>
                    <div><strong>Quantity Required:</strong> {materialOrder.quantityRequired.toLocaleString()} {materialOrder.unitOfMeasure || 'units'}</div>
                    <div><strong>Quantity Issued:</strong> {materialOrder.quantityIssued.toLocaleString()} {materialOrder.unitOfMeasure || 'units'}</div>
                    <div style={{ color: '#ff4d4f', marginTop: '4px' }}>
                      <strong>Remaining Required:</strong> {remainingRequired.toLocaleString()} {materialOrder.unitOfMeasure || 'units'}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                  Please check inventory levels and consider creating a purchase order for additional materials.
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
          message.success('Material issued successfully');
        }
        fetchOrders();
      } else {
        message.error(data.message || 'Failed to issue material');
      }
    } catch (error) {
      message.error('Failed to issue material');
    }
  };

  const handleDelete = (order: MaterialOrder) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

    Modal.confirm({
      title: 'Delete Material Requisition',
      content: (order.quantityIssued || 0) > 0
        ? `Are you sure you want to delete material requisition ${order.materialOrderId}? The issued quantity will be added back to inventory.`
        : `Are you sure you want to delete material requisition ${order.materialOrderId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }

          const response = await api.delete(`/api/production/material-orders/${order.materialOrderId}?tenantId=${tenantId}`);
          const data = await response.json();

          if (data.success) {
            message.success('Material requisition deleted successfully');
            fetchOrders();
          } else {
            message.error(data.message || 'Failed to delete material requisition');
          }
        } catch (error) {
          message.error('Failed to delete material requisition');
        }
      },
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'default',
      partial: 'processing',
      issued: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const totalRequired = orders.reduce((sum, o) => sum + o.quantityRequired, 0);
  const totalIssued = orders.reduce((sum, o) => sum + o.quantityIssued, 0);

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <MaterialOrdersTutorial />;
  }

  const columns: ColumnsType<MaterialOrder> = [
    {
      title: 'Requisition ID',
      dataIndex: 'materialOrderId',
      key: 'materialOrderId',
      width: 100,
    },
    {
      title: 'PO ID',
      dataIndex: 'productionOrderId',
      key: 'productionOrderId',
      width: 100,
    },
    {
      title: 'Material',
      key: 'material',
      render: (_, record) => (
        <div>
          <div className="font-medium">{record.materialName || record.materialDescription || record.materialCode}</div>
          {record.materialDescription && record.materialName && (
            <div className="text-xs text-gray-500">{record.materialDescription}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Material Code',
      dataIndex: 'materialCode',
      key: 'materialCode',
    },
    {
      title: 'Unit',
      dataIndex: 'unitOfMeasure',
      key: 'unitOfMeasure',
      render: (unit) => unit || '-',
    },
    {
      title: 'Required',
      dataIndex: 'quantityRequired',
      key: 'quantityRequired',
      render: (qty, record) => `${qty.toLocaleString()} ${record.unitOfMeasure || ''}`,
    },
    {
      title: 'Issued',
      dataIndex: 'quantityIssued',
      key: 'quantityIssued',
      render: (qty, record) => `${qty.toLocaleString()} ${record.unitOfMeasure || ''}`,
    },
    {
      title: 'Shortage',
      dataIndex: 'shortageFlag',
      key: 'shortageFlag',
      render: (flag) => flag ? <Tag color="red">SHORTAGE</Tag> : <Tag color="green">OK</Tag>,
    },
    {
      title: 'Issue Date',
      dataIndex: 'issueDate',
      key: 'issueDate',
      render: (date) => date ? dayjs(date).format('MMM DD, YYYY') : '-',
    },
    {
      title: 'Issued By',
      dataIndex: 'issuedBy',
      key: 'issuedBy',
      render: (issuedBy) => issuedBy || '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {status.toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Draft', value: 'draft' },
        { text: 'Shortage', value: 'shortage' },
        { text: 'Partial', value: 'partial' },
        { text: 'Issued', value: 'issued' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            type="primary"
            onClick={() => handleIssue(record)}
            disabled={record.status === 'issued'}
          >
            Issue Material
          </Button>
          {canDeleteRecords && (
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            >
              Delete
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Material Requisition</h1>
        <Button
          type="primary"
          icon={<ThunderboltOutlined />}
          onClick={handleAutoGenerate}
          size="large"
        >
          Auto-Generate from PO
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <Statistic
            title="Total Orders"
            value={orders.length}
            prefix={<PlusOutlined />}
          />
        </Card>
        <Card>
          <Statistic
            title="Total Required"
            value={totalRequired}
            prefix="📦"
          />
        </Card>
        <Card>
          <Statistic
            title="Total Issued"
            value={totalIssued}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: '#52c41a' }}
          />
        </Card>
      </div>

      {orders.some(o => o.shortageFlag) && (
        <Alert
          message="Material Shortages Detected"
          description={`${orders.filter(o => o.shortageFlag).length} material requisition(s) have insufficient inventory. Please review and restock.`}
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
          dataSource={orders}
          rowKey="materialOrderId"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} material requisitions`,
            pageSizeOptions: ['10', '25', '50', '100'],
          }}
          rowClassName={(record) => record.shortageFlag ? 'bg-red-50' : ''}
        />
      </div>

      {/* Auto-Generate Modal */}
      <Modal
        title="Auto-Generate Material Requisitions from BOM"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleGenerateMaterials}
          className="mt-6"
        >
          <Form.Item
            name="productionOrderId"
            label="Select Production Order"
            rules={[{ required: true, message: 'Production order is required' }]}
          >
            <Select
              placeholder="Select production order"
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={productionOrders
                .filter(po => po.status !== 'completed' && po.status !== 'cancelled')
                .map((po) => ({
                  value: po.productionOrderId,
                  label: `${po.productionOrderId} - ${po.productCode} (${po.plannedQty} units) - ${po.status}`,
                }))}
              notFoundContent={productionOrders.length === 0 ? 'No production orders found. Please create a production order first.' : 'No active production orders'}
            />
          </Form.Item>

          <Form.Item className="mb-0">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading} icon={<ThunderboltOutlined />}>
                Generate Material Requisitions
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
