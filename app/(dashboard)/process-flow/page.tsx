'use client';

import { useState, useEffect } from 'react';
import { Card, Statistic, Modal, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ShoppingCartOutlined,
  ShoppingOutlined,
  ToolOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  CarOutlined,
  WarningOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { CustomerOrder, SalesOrder, ProductionOrder, MaterialOrder, Quality, ShippingSchedule } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ProcessFlowVisualizerTutorial from '@/components/tutorial/ProcessFlowVisualizerTutorial';
import dayjs from 'dayjs';

interface FlowNode {
  id: string;
  title: string;
  count: number;
  icon: React.ReactNode;
  color: string;
  status: 'normal' | 'delayed' | 'bottleneck';
  data: any[];
}

export default function ProcessFlowPage() {
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [materialOrders, setMaterialOrders] = useState<MaterialOrder[]>([]);
  const [qualityInspections, setQualityInspections] = useState<Quality[]>([]);
  const [shipments, setShipments] = useState<ShippingSchedule[]>([]);
  const [selectedNode, setSelectedNode] = useState<FlowNode | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchAllData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchAllData = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const [coRes, soRes, poRes, moRes, qcRes, shRes] = await Promise.all([
        api.get(`/api/orders/customer-orders?tenantId=${tenantId}`),
        api.get(`/api/orders/sales-orders?tenantId=${tenantId}`),
        api.get(`/api/production/orders?tenantId=${tenantId}`),
        api.get(`/api/production/material-orders?tenantId=${tenantId}`),
        api.get(`/api/quality/inspections?tenantId=${tenantId}`),
        api.get(`/api/orders/shipping?tenantId=${tenantId}`),
      ]);

      const [coData, soData, poData, moData, qcData, shData] = await Promise.all([
        coRes.json(),
        soRes.json(),
        poRes.json(),
        moRes.json(),
        qcRes.json(),
        shRes.json(),
      ]);

      if (coData.success) setCustomerOrders(coData.data || []);
      if (soData.success) setSalesOrders(soData.data || []);
      if (poData.success) setProductionOrders(poData.data || []);
      if (moData.success) setMaterialOrders(moData.data || []);
      if (qcData.success) setQualityInspections(qcData.data || []);
      if (shData.success) setShipments(shData.data || []);
    } catch (error) {
      console.error('Failed to load flow data');
    } finally {
      setLoading(false);
    }
  };

  const activeCustomerOrders = customerOrders.filter(co => co.status !== 'cancelled' && co.status !== 'completed');
  const activeSalesOrders = salesOrders.filter(so => so.status !== 'cancelled' && so.status !== 'completed');
  const activeProductionOrders = productionOrders.filter(po => po.status === 'in_progress' || po.status === 'scheduled');

  const flowNodes: FlowNode[] = [
    {
      id: 'customer-orders',
      title: 'Customer Orders',
      count: activeCustomerOrders.length,
      icon: <ShoppingCartOutlined className="text-4xl" />,
      color: '#1890ff',
      status: 'normal',
      data: activeCustomerOrders,
    },
    {
      id: 'sales-orders',
      title: 'Sales Orders',
      count: activeSalesOrders.length,
      icon: <ShoppingOutlined className="text-4xl" />,
      color: '#13c2c2',
      status: 'normal',
      data: activeSalesOrders,
    },
    {
      id: 'production-orders',
      title: 'Production Orders',
      count: activeProductionOrders.length,
      icon: <ToolOutlined className="text-4xl" />,
      color: '#faad14',
      status: 'normal',
      data: activeProductionOrders,
    },
    {
      id: 'material-orders',
      title: 'Material Orders',
      count: materialOrders.length,
      icon: <InboxOutlined className="text-4xl" />,
      color: '#722ed1',
      status: 'normal',
      data: materialOrders,
    },
    {
      id: 'quality',
      title: 'Quality Inspection',
      count: qualityInspections.length,
      icon: <CheckCircleOutlined className="text-4xl" />,
      color: '#52c41a',
      status: 'normal',
      data: qualityInspections,
    },
    {
      id: 'shipping',
      title: 'Shipping',
      count: shipments.length,
      icon: <CarOutlined className="text-4xl" />,
      color: '#eb2f96',
      status: 'normal',
      data: shipments,
    },
  ];

  const handleNodeClick = (node: FlowNode) => {
    setSelectedNode(node);
    setModalOpen(true);
  };

  const getTableColumns = (): ColumnsType<any> => {
    if (!selectedNode) return [];

    if (selectedNode.id === 'customer-orders') {
      return [
        { title: 'Order ID', dataIndex: 'customerOrderId', key: 'id' },
        { title: 'Customer', dataIndex: 'customerName', key: 'customer' },
        { title: 'Quantity', dataIndex: 'quantity', key: 'qty' },
        {
          title: 'Status',
          dataIndex: 'status',
          key: 'status',
          render: (status) => <Tag>{status}</Tag>,
        },
      ];
    }

    if (selectedNode.id === 'production-orders') {
      return [
        { title: 'PO ID', dataIndex: 'productionOrderId', key: 'id' },
        { title: 'Product', dataIndex: 'productCode', key: 'product' },
        { title: 'Planned', dataIndex: 'plannedQty', key: 'planned' },
        { title: 'Produced', dataIndex: 'producedQty', key: 'produced' },
        {
          title: 'Status',
          dataIndex: 'status',
          key: 'status',
          render: (status) => <Tag color="processing">{status}</Tag>,
        },
      ];
    }

    return [
      { title: 'ID', dataIndex: Object.keys(selectedNode.data[0] || {})[0], key: 'id' },
      { title: 'Details', dataIndex: Object.keys(selectedNode.data[0] || {})[1], key: 'details' },
    ];
  };

  // Calculate average processing time from actual data
  const calculateAvgProcessingTime = () => {
    const completedOrders = customerOrders.filter(co => co.status === 'completed');
    if (completedOrders.length === 0) return 0;

    const totalDays = completedOrders.reduce((sum, co) => {
      const orderDate = dayjs(co.orderDate);
      const deliveryDate = dayjs(co.deliveryDate);
      const days = deliveryDate.diff(orderDate, 'day', true);
      return sum + days;
    }, 0);

    return (totalDays / completedOrders.length).toFixed(1);
  };

  // Detect bottlenecks - stages with unusually high counts or delays
  const detectBottlenecks = () => {
    let bottlenecks = 0;
    
    // Check if production orders are accumulating (high count relative to sales orders)
    if (activeProductionOrders.length > activeSalesOrders.length * 1.5 && activeSalesOrders.length > 0) {
      bottlenecks++;
    }
    
    // Check if material orders are high but production is low (material shortage bottleneck)
    if (materialOrders.length > activeProductionOrders.length * 2 && activeProductionOrders.length > 0) {
      bottlenecks++;
    }
    
    // Check if quality inspections are low relative to production (quality bottleneck)
    if (activeProductionOrders.length > 0 && qualityInspections.length < activeProductionOrders.length * 0.5) {
      bottlenecks++;
    }

    return bottlenecks;
  };

  const avgTime = calculateAvgProcessingTime();
  const bottlenecks = detectBottlenecks();

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <ProcessFlowVisualizerTutorial />;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Process Flow Visualizer</h1>

      {/* Summary Stats */}
      <Card className="mb-6" loading={loading}>
        <div className="flex gap-6 justify-center">
          <Statistic 
            title="Active Orders" 
            value={activeCustomerOrders.length + activeSalesOrders.length}
            prefix={<ShoppingCartOutlined />}
          />
          <Statistic 
            title="Bottlenecks" 
            value={bottlenecks} 
            valueStyle={{ color: bottlenecks > 0 ? '#f5222d' : '#52c41a' }}
            prefix={<WarningOutlined />}
          />
          <Statistic 
            title="Avg Processing Time" 
            value={avgTime} 
            suffix="days"
            prefix={<ClockCircleOutlined />}
          />
        </div>
      </Card>

      {/* Flow Visualization */}
      <Card title="Order-to-Cash Flow" className="mb-6" loading={loading}>
        {flowNodes.length === 0 && !loading ? (
          <div className="text-center py-12 text-gray-500">
            <p>No active orders in the process flow</p>
            <p className="text-sm mt-2">Create orders to see them in the flow visualization</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-8 py-8">
            {flowNodes.map((node, index) => (
              <div key={node.id}>
                <button
                  onClick={() => handleNodeClick(node)}
                  className="bg-white border-2 rounded-xl p-6 w-64 hover:shadow-lg transition-all transform hover:scale-105 cursor-pointer"
                  style={{ borderColor: node.color }}
                >
                  <div className="flex flex-col items-center gap-3">
                    <div style={{ color: node.color }}>{node.icon}</div>
                    <h3 className="font-bold text-lg text-gray-800">{node.title}</h3>
                    <div className="flex items-center gap-2">
                      <div 
                        className="text-3xl font-bold"
                        style={{ color: node.color }}
                      >
                        {node.count}
                      </div>
                      {node.id === 'production-orders' && node.count > 0 && (
                        <Tag color="processing">ACTIVE</Tag>
                      )}
                    </div>
                  </div>
                </button>
                
                {index < flowNodes.length - 1 && (
                  <div className="flex justify-center py-2">
                    <div className="text-4xl text-gray-300">↓</div>
                  </div>
                )}
              </div>
            ))}
            <div className="text-center text-sm text-gray-500 mt-6">
              Click any node to see details
            </div>
          </div>
        )}
      </Card>

      {/* Detail Modal */}
      <Modal
        title={selectedNode?.title}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={800}
      >
        {selectedNode && (
          <div>
            <div className="mb-4 p-4 bg-gray-50 rounded">
              <Statistic
                title={`Total ${selectedNode.title}`}
                value={selectedNode.count}
                prefix={selectedNode.icon}
                valueStyle={{ color: selectedNode.color }}
              />
            </div>
            {selectedNode.data.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No items found in this stage</p>
              </div>
            ) : (
              <Table
                columns={getTableColumns()}
                dataSource={selectedNode.data}
                pagination={{ pageSize: 5 }}
                size="small"
                rowKey={(record) => {
                  if (selectedNode.id === 'customer-orders') return record.customerOrderId;
                  if (selectedNode.id === 'production-orders') return record.productionOrderId;
                  return record[Object.keys(record)[0]] || Math.random().toString();
                }}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
