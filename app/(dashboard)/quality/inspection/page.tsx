'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Progress, Card, Statistic, Row, Col, Checkbox, notification, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Quality, ProductionOrder, Product, SalesOrder } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import QualityInspectionTutorial from '@/components/tutorial/QualityInspectionTutorial';

const { TextArea } = Input;

export default function QualityInspectionPage() {
  const [inspections, setInspections] = useState<Quality[]>([]);
  const [allProductionOrders, setAllProductionOrders] = useState<ProductionOrder[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [shippingApprovalReady, setShippingApprovalReady] = useState(false);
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

  // Watch fields for auto-calculation
  const inspectedQty = Form.useWatch('inspectedQty', form) || 0;
  const passed = Form.useWatch('passed', form) || 0;
  const selectedProductionOrderId = Form.useWatch('productionOrderId', form);
  const failed = (inspectedQty - passed) || 0;
  const passRate = inspectedQty > 0 ? ((passed / inspectedQty) * 100).toFixed(2) : 0;

  // Watch defect fields for validation
  const capDefects = Form.useWatch('capDefects', form) || 0;
  const ballPresenceDefects = Form.useWatch('ballPresenceDefects', form) || 0;
  const ballAndCapDefects = Form.useWatch('ballAndCapDefects', form) || 0;
  const totalDefects = capDefects + ballPresenceDefects + ballAndCapDefects;
  const hasDefectCounts = failed > 0 || totalDefects > 0;
  const shippingApprovalAllowed = shippingApprovalReady;

  useEffect(() => {
    if (!shippingApprovalReady) {
      form.setFieldValue('approvedForShipping', false);
    }
  }, [shippingApprovalReady, form]);

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchInspections();
      fetchProductionOrders();
      fetchSalesOrders();
      fetchProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  useEffect(() => {
    form.setFieldsValue({ 
      failed: failed,
      passRate: passRate,
    });
  }, [failed, passRate, form]);

  const fetchInspections = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/quality/inspections?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setInspections(data.data || []);
      } else {
        message.error(data.message || 'Failed to load quality inspections');
      }
    } catch (error) {
      message.error('Failed to load quality inspections');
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
        const allOrders = data.data || [];
        setAllProductionOrders(allOrders);
        const availableOrders = allOrders.filter((po: ProductionOrder) => po.status === 'quality_check');
        setProductionOrders(availableOrders);
      }
    } catch (error) {
      console.error('Failed to load production orders');
    }
  };

  const fetchSalesOrders = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/orders/sales-orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setSalesOrders(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load sales orders');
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

  const handleAdd = () => {
    form.resetFields();
    setShippingApprovalReady(false);
    form.setFieldsValue({
      inspectionDate: dayjs(),
      inspector: session?.user?.fullName,
      disposition: 'accept',
      approvedForShipping: false,
      capDefects: 0,
      ballPresenceDefects: 0,
      ballAndCapDefects: 0,
    });
    setModalOpen(true);
  };

  const syncShippingApprovalState = (po: ProductionOrder | null, currentPoGoodCount?: number) => {
    if (!po) {
      setShippingApprovalReady(false);
      form.setFieldsValue({ approvedForShipping: false });
      return;
    }

    const relatedOrders = allProductionOrders.filter(
      (order) => order.salesOrderId === po.salesOrderId
        && !['cancelled', 'rejected', 'failed'].includes(String(order.status || '').trim().toLowerCase())
    );

    const allLinkedOrdersComplete = relatedOrders.length > 0
      && relatedOrders.every((order) => ['completed', 'quality_check'].includes(String(order.status).toLowerCase()));

    const salesOrder = salesOrders.find((order) => order.salesOrderId === po.salesOrderId);
    const salesOrderQty = Number(salesOrder?.quantity || 0);
    const totalGoodCount = relatedOrders.reduce((sum, order) => {
      const goodCount = order.productionOrderId === po.productionOrderId
        ? currentPoGoodCount ?? Number(order.goodCount || 0)
        : Number(order.goodCount || 0);
      return sum + goodCount;
    }, 0);
    const goodCountMatchesSalesOrderQty = salesOrderQty > 0 ? totalGoodCount === salesOrderQty : true;

    const isReady = allLinkedOrdersComplete && goodCountMatchesSalesOrderQty;

    setShippingApprovalReady(isReady);
    form.setFieldsValue({ approvedForShipping: isReady });
  };

  useEffect(() => {
    const selectedOrder = allProductionOrders.find(
      (order) => order.productionOrderId === selectedProductionOrderId
    ) || null;
    syncShippingApprovalState(selectedOrder, Number(passed));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductionOrderId, passed, allProductionOrders, salesOrders]);

  const handleProductionOrderChange = async (poId: string) => {
    const po = productionOrders.find(p => p.productionOrderId === poId);
    if (po) {
      // Try to get produced quantity from production order first
      let producedQty = po.producedQty || po.goodCount;

      // Fetch SCADA quality tags: S4_Q_OK_CNT / S4_Q_NOTOK_CNT and new defect tags
      let scadaPassed: number | null = null;
      let scadaFailed: number | null = null;
      let scadaCapDefects: number | null = null;
      let scadaBallPresenceDefects: number | null = null;
      let scadaBallAndCapDefects: number | null = null;
      try {
        const response = await api.get(`/api/scada/data?tenantId=${tenantId}`);
        const data = await response.json();
        if (data.success && data.data) {
          for (const tag of data.data) {
            const normalizedTagName = (tag.tagName || '').replace(/[\s_-]+/g, '').toLowerCase();

            if (tag.tagName === 'S4_Q_OK_CNT' && tag.tagValue != null) {
              scadaPassed = parseInt(tag.tagValue);
            }
            if (tag.tagName === 'S4_Q_NOTOK_CNT' && tag.tagValue != null) {
              scadaFailed = parseInt(tag.tagValue);
            }
            if (
              ['capdefect', 'capdefects', 'cap_defect', 'cap_defects', 's4capdefect', 's4capdefects'].includes(normalizedTagName)
              && tag.tagValue != null
            ) {
              scadaCapDefects = parseInt(tag.tagValue);
            }
            if (
              ['ballpresencedefect', 'ballpresencedefects', 'ballpresence', 'ballpresences', 'ball_presence_defect', 'ball_presence_defects'].includes(normalizedTagName)
              && tag.tagValue != null
            ) {
              scadaBallPresenceDefects = parseInt(tag.tagValue);
            }
            if (
              ['ballcapdefect', 'ballcapdefects', 'ballandcapdefect', 'ballandcapdefects', 'ball_cap_defect', 'ball_cap_defects', 'ball_and_cap_defect', 'ball_and_cap_defects'].includes(normalizedTagName)
              && tag.tagValue != null
            ) {
              scadaBallAndCapDefects = parseInt(tag.tagValue);
            }
            // Legacy fallback for GoodCount
            if (tag.tagName === 'GoodCount' && tag.tagValue != null && (!producedQty || producedQty === 0)) {
              producedQty = parseInt(tag.tagValue);
            }
          }
        }
      } catch (error) {
        console.warn('Failed to fetch SCADA data:', error);
      }

      // Auto-populate from SCADA quality counts and new defect variables
      const formValues: any = {};
      if (scadaPassed != null && scadaFailed != null) {
        formValues.inspectedQty = scadaPassed + scadaFailed;
        formValues.passed = scadaPassed;
      } else {
        formValues.inspectedQty = producedQty || 0;
      }
      formValues.passed = scadaPassed ?? Number(po.goodCount || 0);
      if (scadaCapDefects != null) {
        formValues.capDefects = scadaCapDefects;
      }
      if (scadaBallPresenceDefects != null) {
        formValues.ballPresenceDefects = scadaBallPresenceDefects;
      }
      if (scadaBallAndCapDefects != null) {
        formValues.ballAndCapDefects = scadaBallAndCapDefects;
      }
      form.setFieldsValue(formValues);
      syncShippingApprovalState(po, formValues.passed);
    }
  };

  const handleSubmit = async (values: any) => {
    if (values.approvedForShipping && !shippingApprovalAllowed) {
      message.error('Approved for Shipping is only available when all linked production orders are complete and the combined good count matches the sales order quantity.');
      return;
    }
    // Validate defect classification using the two required variables only
    if (failed > 0 && totalDefects !== failed) {
      const difference = totalDefects - failed;
      const isOver = difference > 0;

      const defectBreakdown = [
        { name: 'Cap Defects', value: capDefects },
        { name: 'Ball Presence Defects', value: ballPresenceDefects },
        { name: 'Ball & Cap Defects', value: ballAndCapDefects },
      ];

      notification.error({
        message: 'Defect Classification Mismatch',
        description: (
          <div>
            <div style={{ marginBottom: '12px', color: '#262626' }}>
              The defect classification must match the Failed Quantity.
            </div>
            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#595959' }}>
              <div><strong>Failed Quantity:</strong> {failed}</div>
              <div><strong>Total Defects:</strong> {totalDefects}</div>
              <div style={{ color: isOver ? '#ff4d4f' : '#faad14', marginTop: '4px' }}>
                <strong>Difference:</strong> {isOver ? '+' : ''}{difference} ({isOver ? 'Over by' : 'Under by'} {Math.abs(difference)})
              </div>
            </div>
            <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Defect Classification:</div>
              <div style={{ fontSize: '12px', color: '#595959', lineHeight: '1.8' }}>
                {defectBreakdown.map((defect, index) => (
                  <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span>{defect.name}:</span>
                    <span style={{ fontWeight: 500 }}>{defect.value}</span>
                  </div>
                ))}
                <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                  <span>Total:</span>
                  <span style={{ color: totalDefects !== failed ? '#ff4d4f' : '#52c41a' }}>{totalDefects}</span>
                </div>
              </div>
            </div>
            <div style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
              {isOver
                ? `Please reduce defect counts by ${Math.abs(difference)} to match the Failed Quantity.`
                : `Please increase defect counts by ${Math.abs(difference)} to match the Failed Quantity.`
              }
            </div>
          </div>
        ),
        placement: 'topRight',
        duration: 0,
        style: {
          width: 500,
        },
      });
      return;
    }

    // Warn on low pass rate
    if (parseFloat(passRate.toString()) < 85) {
      Modal.confirm({
        title: 'Low Pass Rate Detected',
        content: `Pass rate is ${passRate}% which is below acceptable threshold of 85%. Do you want to continue?`,
        onOk: async () => await submitInspection(values),
      });
    } else {
      await submitInspection(values);
    }
  };

  const submitInspection = async (values: any) => {
    if (!tenantId) {
      message.error('Please select a tenant');
      return;
    }

    setLoading(true);
    try {

      const inspectionData = {
        ...values,
        tenantId,
        inspectionDate: values.inspectionDate.toISOString(),
        passed: passed,
        failed: failed,
        passRate: parseFloat(passRate.toString()),
        createdBy: session?.user?.email,
      };

      const response = await api.post('/api/quality/inspections', inspectionData);
      const data = await response.json();
      if (data.success) {
        message.success('Quality inspection saved successfully');
        setModalOpen(false);
        fetchInspections();
      } else {
        message.error(data.message || 'Operation failed');
      }
    } catch (error) {
      message.error('Failed to save inspection');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (inspection: Quality) => {
    if (!canDeleteRecords) {
      showDeleteRestrictedNotification();
      return;
    }

    Modal.confirm({
      title: 'Delete Inspection',
      content: `Are you sure you want to delete inspection ${inspection.qualityId}?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          if (!tenantId) {
            message.error('Please select a tenant');
            return;
          }

          const response = await api.delete(`/api/quality/inspections/${inspection.qualityId}?tenantId=${tenantId}`);
          const data = await response.json();
          if (data.success) {
            message.success('Inspection deleted successfully');
            fetchInspections();
          } else {
            message.error(data.message || 'Failed to delete inspection');
          }
        } catch (error) {
          message.error('Failed to delete inspection');
        }
      },
    });
  };

  const getPassRateColor = (rate: number) => {
    if (rate >= 95) return 'success';
    if (rate >= 90) return 'success';
    if (rate >= 85) return 'warning';
    return 'error';
  };

  const getPassRateStatus = (rate: number) => {
    if (rate >= 95) return { text: 'Excellent', icon: <CheckCircleOutlined /> };
    if (rate >= 90) return { text: 'Good', icon: <CheckCircleOutlined /> };
    if (rate >= 85) return { text: 'Warning', icon: <WarningOutlined /> };
    return { text: 'Critical', icon: <CloseCircleOutlined /> };
  };

  // Calculate summary stats
  const totalInspected = inspections.reduce((sum, i) => sum + i.inspectedQty, 0);
  const totalPassed = inspections.reduce((sum, i) => sum + i.passed, 0);
  const totalFailed = inspections.reduce((sum, i) => sum + i.failed, 0);
  const avgPassRate = inspections.length > 0 
    ? (inspections.reduce((sum, i) => sum + i.passRate, 0) / inspections.length).toFixed(2)
    : 0;

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <QualityInspectionTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && inspections.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading quality inspections..." />
      </div>
    );
  }

  const columns: ColumnsType<Quality> = [
    {
      title: 'QC ID',
      dataIndex: 'qualityId',
      key: 'qualityId',
      width: 100,
      fixed: 'left',
    },
    {
      title: 'PO ID',
      dataIndex: 'productionOrderId',
      key: 'productionOrderId',
      width: 100,
    },
    {
      title: 'Inspector',
      dataIndex: 'inspector',
      key: 'inspector',
    },
    {
      title: 'Inspected',
      dataIndex: 'inspectedQty',
      key: 'inspectedQty',
      sorter: (a, b) => a.inspectedQty - b.inspectedQty,
    },
    {
      title: 'Passed',
      dataIndex: 'passed',
      key: 'passed',
      render: (val) => <span className="text-green-600 font-semibold">{val}</span>,
    },
    {
      title: 'Failed',
      dataIndex: 'failed',
      key: 'failed',
      render: (val) => <span className="text-red-600 font-semibold">{val}</span>,
    },
    {
      title: 'Pass Rate',
      dataIndex: 'passRate',
      key: 'passRate',
      sorter: (a, b) => a.passRate - b.passRate,
      render: (rate) => {
        const status = getPassRateStatus(rate);
        return (
          <Tag color={getPassRateColor(rate)} icon={status.icon}>
            {rate.toFixed(2)}% {status.text}
          </Tag>
        );
      },
    },
    {
      title: 'Date',
      dataIndex: 'inspectionDate',
      key: 'inspectionDate',
      render: (date) => dayjs(date).format('MMM DD, YYYY HH:mm'),
      sorter: (a, b) => new Date(a.inspectionDate).getTime() - new Date(b.inspectionDate).getTime(),
    },
    {
      title: 'Disposition',
      dataIndex: 'disposition',
      key: 'disposition',
      render: (disp) => (
        <Tag color={disp === 'accept' ? 'green' : disp === 'reject' ? 'red' : 'orange'}>
          {disp.replace('_', ' ').toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record)}
        />
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Quality Inspection</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          size="large"
        >
          New Inspection
        </Button>
      </div>

      {/* Summary Cards */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Inspections"
              value={inspections.length}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Average Pass Rate"
              value={avgPassRate}
              suffix="%"
              valueStyle={{ color: parseFloat(avgPassRate.toString()) >= 90 ? '#52c41a' : '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Passed"
              value={totalPassed}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Failed"
              value={totalFailed}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={inspections}
          rowKey="qualityId"
          loading={loading}
          scroll={{ x: 1300 }}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} inspections`,
          }}
        />
      </div>

      {/* Add Inspection Modal */}
      <Modal
        title="Create Quality Inspection"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={900}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="mt-6"
        >
          <Form.Item
            name="productionOrderId"
            label="Production Order"
            rules={[{ required: true, message: 'Production order is required' }]}
          >
            <Select
              placeholder="Select production order"
              onChange={handleProductionOrderChange}
              options={productionOrders.map((po) => ({
                value: po.productionOrderId,
                label: `${po.productionOrderId} - ${po.productCode}`,
              }))}
            />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="inspectionDate"
              label="Inspection Date & Time"
              rules={[{ required: true }]}
              className="flex-1"
            >
              <DatePicker showTime className="w-full" />
            </Form.Item>

            <Form.Item
              name="inspector"
              label="Inspector Name"
              rules={[{ required: true }]}
              className="flex-1"
            >
              <Input placeholder="Inspector name" />
            </Form.Item>
          </Space>

          <div className="bg-blue-50 p-4 rounded-lg mb-4">
            <h3 className="font-semibold mb-3">Inspection Results</h3>
            <Space className="w-full" size="large">
              <Form.Item
                name="inspectedQty"
                label="Inspected Qty (Produced Quantity)"
                rules={[{ required: true, message: 'Required' }]}
                className="flex-1"
                tooltip="Auto-populated from SCADA GoodCount tag if not provided. This represents the total quantity produced and is locked to avoid manual mismatch."
              >
                <InputNumber className="w-full bg-gray-100 text-gray-500" min={1} readOnly disabled />
              </Form.Item>

              <Form.Item
                name="passed"
                label="Passed Qty"
                rules={[
                  { required: true, message: 'Required' },
                  { type: 'number', max: inspectedQty, message: 'Cannot exceed inspected qty' },
                ]}
                className="flex-1"
              >
                <InputNumber className="w-full bg-gray-100 text-gray-500" min={0} max={inspectedQty} readOnly disabled />
              </Form.Item>

              <Form.Item
                name="failed"
                label="Failed Qty"
                className="flex-1"
              >
                <Input disabled value={failed} className="font-bold" />
              </Form.Item>

              <Form.Item
                name="passRate"
                label="Pass Rate %"
                className="flex-1"
              >
                <Input 
                  disabled 
                  value={`${passRate}%`} 
                  className={`font-bold ${parseFloat(passRate.toString()) >= 85 ? 'text-green-600' : 'text-red-600'}`}
                />
              </Form.Item>
            </Space>
          </div>

          {failed > 0 && (
            <div className="bg-red-50 p-4 rounded-lg mb-4">
              <h3 className="font-semibold mb-3">Defect Classification</h3>
              <p className="text-sm text-gray-600 mb-3">
                Total defects must equal {failed}. Current total: {totalDefects}
                {totalDefects !== failed && <span className="text-red-600 font-semibold"> ⚠️ Mismatch!</span>}
              </p>
              <Row gutter={[16, 16]}>
                <Col span={8}>
                  <Form.Item name="capDefects" label="Cap Defects" className="mb-2">
                    <InputNumber
                      className="w-full bg-gray-100 text-gray-500"
                      min={0}
                      max={failed}
                      readOnly
                      disabled
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="ballPresenceDefects" label="Ball Presence Defects" className="mb-2">
                    <InputNumber
                      className="w-full bg-gray-100 text-gray-500"
                      min={0}
                      max={failed}
                      readOnly
                      disabled
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="ballAndCapDefects" label="Ball & Cap Defects" className="mb-2">
                    <InputNumber
                      className="w-full bg-gray-100 text-gray-500"
                      min={0}
                      max={failed}
                      readOnly
                      disabled
                    />
                  </Form.Item>
                </Col>
              </Row>

            </div>
          )}

          <Form.Item
            name="remarks"
            label="Remarks"
          >
            <TextArea rows={3} placeholder="Inspection remarks and observations" />
          </Form.Item>

          <Space className="w-full" size="large">
            <Form.Item
              name="inspectionResult"
              label="Inspection Result"
              className="flex-1"
            >
              <Select placeholder="Select result">
                <Select.Option value="Pass">Pass</Select.Option>
                <Select.Option value="Fail">Fail</Select.Option>
                <Select.Option value="Conditional">Conditional</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="disposition"
              label="Disposition"
              rules={[{ required: true }]}
              className="flex-1"
            >
              <Select>
                <Select.Option value="accept">Accept Batch</Select.Option>
                <Select.Option value="conditional_accept">Conditional Accept</Select.Option>
                <Select.Option value="reject">Reject Batch</Select.Option>
              </Select>
            </Form.Item>
          </Space>

          <Form.Item
            name="rejectionReason"
            label="Rejection Reason (if rejected)"
          >
            <TextArea rows={2} placeholder="Specify reason for rejection" />
          </Form.Item>

          <Form.Item
            name="approvedForShipping"
            valuePropName="checked"
            extra={
              shippingApprovalReady
                ? 'All linked production orders for this sales order are complete and the total good count matches the SO quantity.'
                : 'Approved for Shipping is only enabled after all linked production orders for this sales order are complete and the combined good count matches the SO quantity.'
            }
          >
            <Checkbox disabled={!shippingApprovalReady}>Approved for Shipping</Checkbox>
          </Form.Item>

          <Form.Item className="mb-0 mt-6">
            <Space className="w-full justify-end">
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                Save Inspection
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
