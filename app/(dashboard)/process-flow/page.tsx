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
      title: 'Material Requisition',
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
    <div className="h-screen overflow-hidden p-4 md:p-6 flex flex-col bg-slate-50">
      <div className="flex-none mb-3">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Process Flow Visualizer</h1>
        <p className="text-sm text-gray-500 mt-1">One-screen order-to-cash overview</p>
      </div>

      <Card className="flex-none mb-3" loading={loading}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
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
      <Card title="Order-to-Cash Flow" className="flex-1 overflow-hidden" loading={loading}>
        {flowNodes.length === 0 && !loading ? (
          <div className="h-full flex items-center justify-center text-center text-gray-500">
            <div>
              <p>No active orders in the process flow</p>
              <p className="text-sm mt-2">Create orders to see them in the flow visualization</p>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-between gap-3 py-2 overflow-hidden">
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 lg:gap-4 items-stretch">
              {flowNodes.map((node) => (
                <button
                  key={node.id}
                  onClick={() => handleNodeClick(node)}
                  className="bg-white border-2 rounded-xl p-3 lg:p-4 hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer min-h-[120px] lg:min-h-[150px]"
                  style={{ borderColor: node.color }}
                >
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                    <div style={{ color: node.color }}>{node.icon}</div>
                    <h3 className="font-semibold text-sm lg:text-base text-gray-800 leading-tight">{node.title}</h3>
                    <div className="flex items-center gap-2">
                      <div 
                        className="text-2xl lg:text-3xl font-bold"
                        style={{ color: node.color }}
                      >
                        {node.count}
                      </div>
                      {node.id === 'production-orders' && node.count > 0 && (
                        <Tag color="processing" className="m-0">ACTIVE</Tag>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-gray-500">
              <span>Click any node to see details</span>
              <span>Flow: Customer Order → Sales Order → Production → Materials → Quality → Shipping</span>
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
