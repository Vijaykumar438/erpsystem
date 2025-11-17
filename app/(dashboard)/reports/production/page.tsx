'use client';

import { useState, useEffect } from 'react';
import { Card, Select, DatePicker, Row, Col, Statistic, Button } from 'antd';
import {
  DownloadOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import { ProductionOrder } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';

const { RangePicker } = DatePicker;

export default function ProductionReportPage() {
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();

  useEffect(() => {
    if (!tenantLoading && tenantId) {
      fetchProductionOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading]);

  const fetchProductionOrders = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/production/orders?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setProductionOrders(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load production orders');
    } finally {
      setLoading(false);
    }
  };

  // Calculate metrics
  const totalOrders = productionOrders.length;
  const completedOrders = productionOrders.filter(po => po.status === 'completed').length;
  const inProgressOrders = productionOrders.filter(po => po.status === 'in_progress').length;
  const cancelledOrders = productionOrders.filter(po => po.status === 'cancelled').length;

  const totalPlanned = productionOrders.reduce((sum, po) => sum + po.plannedQty, 0);
  const totalProduced = productionOrders.reduce((sum, po) => sum + po.producedQty, 0);
  const efficiency = totalPlanned > 0 ? ((totalProduced / totalPlanned) * 100).toFixed(1) : 0;

  const avgCycleTime = productionOrders.filter(po => po.actualCycleTime).length > 0
    ? (productionOrders
        .filter(po => po.actualCycleTime)
        .reduce((sum, po) => sum + (po.actualCycleTime || 0), 0) / 
       productionOrders.filter(po => po.actualCycleTime).length
      ).toFixed(1)
    : 0;

  // Daily production trend data
  const dailyTrendData = [
    { date: 'Nov 11', planned: 1200, produced: 1150 },
    { date: 'Nov 12', planned: 1500, produced: 1480 },
    { date: 'Nov 13', planned: 1300, produced: 1250 },
    { date: 'Nov 14', planned: 1400, produced: 1390 },
    { date: 'Nov 15', planned: 1600, produced: 1550 },
    { date: 'Nov 16', planned: 1800, produced: 1750 },
    { date: 'Nov 17', planned: 1700, produced: 1450 },
  ];

  // Production by product data
  const productData = [
    { name: 'Orange 500ml', value: 2450, percentage: 35 },
    { name: 'Blue 500ml', value: 1890, percentage: 27 },
    { name: 'Green 500ml', value: 1340, percentage: 19 },
    { name: 'Others', value: 1320, percentage: 19 },
  ];

  const COLORS = ['#ff7300', '#1890ff', '#52c41a', '#bfbfbf'];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Production Report</h1>
        <div className="flex gap-3">
          <RangePicker />
          <Select
            defaultValue="all"
            style={{ width: 150 }}
            options={[
              { value: 'all', label: 'All Lines' },
              { value: 'line1', label: 'Line 1' },
              { value: 'line2', label: 'Line 2' },
              { value: 'line3', label: 'Line 3' },
            ]}
          />
          <Button type="primary" icon={<DownloadOutlined />}>Export</Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Orders"
              value={totalOrders}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completed"
              value={completedOrders}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="In Progress"
              value={inProgressOrders}
              prefix={<SyncOutlined spin />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Cancelled"
              value={cancelledOrders}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} className="mb-6">
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Units Planned"
              value={totalPlanned}
              valueStyle={{ color: '#595959' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Units Produced"
              value={totalProduced}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Production Efficiency"
              value={efficiency}
              suffix="%"
              valueStyle={{ color: parseFloat(efficiency.toString()) >= 90 ? '#52c41a' : '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={16} className="mb-6">
        <Col span={16}>
          <Card title="Daily Production Trend">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="planned" fill="#bfbfbf" name="Planned" />
                <Bar dataKey="produced" fill="#1890ff" name="Produced" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Production by Product">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={productData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name} (${percentage}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {productData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Card title="Efficiency Trend (Last 7 Days)">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={dailyTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="produced" 
              stroke="#52c41a" 
              strokeWidth={2} 
              name="Units Produced"
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
