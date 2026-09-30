'use client';

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, InputNumber, Select, message, Tag, Space, Progress, Card, Statistic, Row, Col, Checkbox, AutoComplete, notification, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { Quality, ProductionOrder, Product } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import QualityInspectionTutorial from '@/components/tutorial/QualityInspectionTutorial';

const { TextArea } = Input;

export default function QualityInspectionPage() {
  const [inspections, setInspections] = useState<Quality[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [bottleIds, setBottleIds] = useState<string[]>([]);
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

  // Watch fields for auto-calculation
  const inspectedQty = Form.useWatch('inspectedQty', form) || 0;
  const passed = Form.useWatch('passed', form) || 0;
  const failed = (inspectedQty - passed) || 0;
  const passRate = inspectedQty > 0 ? ((passed / inspectedQty) * 100).toFixed(2) : 0;

  // Watch defect fields for validation
  const visualDefects = Form.useWatch('visualDefects', form) || 0;
  const dimensionIssues = Form.useWatch('dimensionIssues', form) || 0;
  const weightDeviation = Form.useWatch('weightDeviation', form) || 0;
  const capDefects = Form.useWatch('capDefects', form) || 0;
  const labelIssues = Form.useWatch('labelIssues', form) || 0;
  const otherDefects = Form.useWatch('otherDefects', form) || 0;
  const totalDefects = visualDefects + dimensionIssues + weightDeviation + capDefects + labelIssues + otherDefects;

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchInspections();
      fetchProductionOrders();
      fetchProducts();
      fetchBottleIds();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchBottleIds = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/traceability?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setBottleIds((data.data || []).map((b: any) => b.bottleId));
      }
    } catch (error) {
      console.error('Failed to load bottle IDs');
    }
  };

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
        const availableOrders = (data.data || []).filter((po: ProductionOrder) => po.status === 'quality_check');
        setProductionOrders(availableOrders);
      }
    } catch (error) {
      console.error('Failed to load production orders');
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
    form.setFieldsValue({
      inspectionDate: dayjs(),
      inspector: session?.user?.fullName,
      disposition: 'accept',
      visualDefects: 0,
      dimensionIssues: 0,
      weightDeviation: 0,
      capDefects: 0,
      labelIssues: 0,
      otherDefects: 0,
    });
    setModalOpen(true);
  };

  const handleProductionOrderChange = async (poId: string) => {
    const po = productionOrders.find(p => p.productionOrderId === poId);
    if (po) {
      // Try to get produced quantity from production order first
      let producedQty = po.producedQty || po.goodCount;

      // Fetch SCADA quality tags: S4_Q_OK_CNT (passed) and S4_Q_NOTOK_CNT (failed)
      let scadaPassed: number | null = null;
      let scadaFailed: number | null = null;
      try {
        const response = await api.get(`/api/scada/data?tenantId=${tenantId}`);
        const data = await response.json();
        if (data.success && data.data) {
          for (const tag of data.data) {
            if (tag.tagName === 'S4_Q_OK_CNT' && tag.tagValue != null) {
              scadaPassed = parseInt(tag.tagValue);
            }
            if (tag.tagName === 'S4_Q_NOTOK_CNT' && tag.tagValue != null) {
              scadaFailed = parseInt(tag.tagValue);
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

      // Auto-populate from SCADA quality counts
      const formValues: any = {};
      if (scadaPassed != null && scadaFailed != null) {
        formValues.inspectedQty = scadaPassed + scadaFailed;
        formValues.passed = scadaPassed;
      } else {
        formValues.inspectedQty = producedQty || 0;
      }
      form.setFieldsValue(formValues);
    }
  };

  const handleSubmit = async (values: any) => {
    // Validate defect breakdown
    if (failed > 0 && totalDefects !== failed) {
      const difference = totalDefects - failed;
      const isOver = difference > 0;
      const isUnder = difference < 0;
      
      const defectBreakdown = [
        { name: 'Visual Defects', value: visualDefects },
        { name: 'Dimension Issues', value: dimensionIssues },
        { name: 'Weight Deviation', value: weightDeviation },
        { name: 'Cap Defects', value: capDefects },
        { name: 'Label Issues', value: labelIssues },
        { name: 'Other Defects', value: otherDefects },
      ];

      notification.error({
        message: 'Defect Breakdown Mismatch',
        description: (
          <div>
            <div style={{ marginBottom: '12px', color: '#262626' }}>
              The total defect breakdown does not match the Failed Quantity.
            </div>
            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#595959' }}>
              <div><strong>Failed Quantity:</strong> {failed}</div>
              <div><strong>Total Defects:</strong> {totalDefects}</div>
              <div style={{ color: isOver ? '#ff4d4f' : '#faad14', marginTop: '4px' }}>
                <strong>Difference:</strong> {isOver ? '+' : ''}{difference} ({isOver ? 'Over by' : 'Under by'} {Math.abs(difference)})
              </div>
            </div>
            <div style={{ padding: '8px', backgroundColor: '#fff7e6', borderRadius: '4px', border: '1px solid #ffe58f' }}>
              <div style={{ fontWeight: 500, color: '#262626', marginBottom: '8px' }}>Defect Breakdown:</div>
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
        duration: 0, // Don't auto-close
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

          <Form.Item
            name="bottleId"
            label="Traceability ID (Optional)"
            tooltip="For unit-level inspection tracking"
            rules={[
              {
                validator: (_, value) => {
                  if (!value) {
                    return Promise.resolve();
                  }

                  if (/^Q([1-9]\d*)$/i.test(String(value).trim())) {
                    return Promise.resolve();
                  }

                  return Promise.reject(new Error('Use Q1 to Qn format, such as Q1 or Q25'));
                },
              },
            ]}
          >
            <AutoComplete
              placeholder="Enter or select traceability ID (e.g., Q1, Q2)"
              options={bottleIds.map(id => ({ value: id }))}
              filterOption={(inputValue, option) =>
                option!.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
              }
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
                tooltip="Auto-populated from SCADA GoodCount tag if not provided. This represents the total quantity produced."
              >
                <InputNumber className="w-full" min={1} />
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
                <InputNumber className="w-full" min={0} max={inspectedQty} />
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
                <Col span={12}>
                  <Form.Item name="visualDefects" label="Visual Defects" className="mb-2">
                    <InputNumber className="w-full" min={0} max={failed} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="visualDefectsText" label="Visual Defects Description" className="mb-2">
                    <Input placeholder="Describe visual defects" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="dimensionIssues" label="Dimension Issues" className="mb-2">
                    <InputNumber className="w-full" min={0} max={failed} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="weightDeviation" label="Weight Deviation" className="mb-2">
                    <InputNumber className="w-full" min={0} max={failed} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="capDefects" label="Closure Defects" className="mb-2">
                    <InputNumber className="w-full" min={0} max={failed} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="capTightness" label="Closure Tightness" className="mb-2">
                    <Select placeholder="Select result">
                      <Select.Option value="Pass">Pass</Select.Option>
                      <Select.Option value="Fail">Fail</Select.Option>
                      <Select.Option value="Marginal">Marginal</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="labelIssues" label="Label Issues" className="mb-2">
                    <InputNumber className="w-full" min={0} max={failed} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="otherDefects" label="Other Defects" className="mb-2">
                    <InputNumber className="w-full" min={0} max={failed} />
                  </Form.Item>
                </Col>
              </Row>

              <Space className="w-full" size="large">
                <Form.Item name="ballCount" label="Ball Count" className="flex-1">
                  <InputNumber className="w-full" min={0} placeholder="Number of balls" />
                </Form.Item>
                <Form.Item name="ballColorMatch" valuePropName="checked" className="flex-1" style={{ marginTop: 32 }}>
                  <Checkbox>Ball Color Match</Checkbox>
                </Form.Item>
                <Form.Item name="leakTest" label="Seal Test" className="flex-1">
                  <Select placeholder="Select result">
                    <Select.Option value="Pass">Pass</Select.Option>
                    <Select.Option value="Fail">Fail</Select.Option>
                  </Select>
                </Form.Item>
              </Space>

              {otherDefects > 0 && (
                <Form.Item name="otherDescription" label="Other Defects Description">
                  <TextArea rows={2} placeholder="Specify other defects" />
                </Form.Item>
              )}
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
          >
            <Checkbox>Approved for Shipping</Checkbox>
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
