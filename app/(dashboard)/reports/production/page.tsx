'use client';

import { useState, useEffect } from 'react';
import { Card, Select, Row, Col, Statistic, Button, Spin } from 'antd';
import {
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import { ProductionOrder } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import ProductionReportTutorial from '@/components/tutorial/ProductionReportTutorial';
import {
  TREND_RANGE_OPTIONS,
  TrendRange,
  getTrendRangeLabel,
  getTrendRangeStart,
  isHourlyTrendRange,
} from '@/lib/utils/trend-ranges';


export default function ProductionReportPage() {
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTrendRange, setSelectedTrendRange] = useState<TrendRange>('7d');
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchProductionOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode, selectedTrendRange]);

  const fetchProductionOrders = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const startDate = getTrendRangeStart(selectedTrendRange).toISOString();
      const endDate = dayjs().toISOString();
      
      const response = await api.get(
        `/api/production/orders?tenantId=${tenantId}&startDate=${startDate}&endDate=${endDate}`
      );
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

  // Generate production trend from actual data
  const generateTrendData = (range: TrendRange) => {
    const useHours = isHourlyTrendRange(range);
    const unit = useHours ? 'hour' : 'day';
    const bucketKeyFormat = useHours ? 'YYYY-MM-DD HH:00' : 'YYYY-MM-DD';
    const bucketLabelFormat = useHours ? 'HH:mm' : 'MMM DD';
    const start = getTrendRangeStart(range).startOf(unit);
    const end = dayjs().endOf(unit);

    const buckets = new Map<string, { date: string; planned: number; produced: number }>();
    let cursor = start;

    while (cursor.isBefore(end) || cursor.isSame(end)) {
      const key = cursor.format(bucketKeyFormat);
      buckets.set(key, {
        date: cursor.format(bucketLabelFormat),
        planned: 0,
        produced: 0,
      });
      cursor = cursor.add(1, unit as 'hour' | 'day');
    }

    productionOrders.forEach(po => {
      const orderDate = dayjs(po.startDate);
      if (orderDate.isBefore(start)) {
        return;
      }

      const key = orderDate.startOf(unit).format(bucketKeyFormat);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.planned += po.plannedQty;
        bucket.produced += po.producedQty;
      }
    });

    return Array.from(buckets.values());
  };

  const trendLabel = getTrendRangeLabel(selectedTrendRange);
  const trendData = generateTrendData(selectedTrendRange);

  // Production by product from actual data
  const generateProductData = () => {
    const productMap = new Map<string, number>();
    
    productionOrders.forEach(po => {
      const current = productMap.get(po.productCode) || 0;
      productMap.set(po.productCode, current + po.producedQty);
    });

    const total = Array.from(productMap.values()).reduce((sum, val) => sum + val, 0);
    
    const productArray = Array.from(productMap.entries())
      .map(([code, value]) => ({
        name: code,
        value,
        percentage: total > 0 ? Math.round((value / total) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    // If more than 4 products, group the rest as "Others"
    if (productMap.size > 4) {
      const othersValue = Array.from(productMap.values())
        .sort((a, b) => b - a)
        .slice(4)
        .reduce((sum, val) => sum + val, 0);
      
      productArray[3] = {
        name: 'Others',
        value: othersValue,
        percentage: total > 0 ? Math.round((othersValue / total) * 100) : 0,
      };
    }

    return productArray;
  };

  const productData = generateProductData();

  const COLORS = ['#ff7300', '#1890ff', '#52c41a', '#bfbfbf'];

  // Production lines removed - all production goes through 6 fixed stations sequentially
  // Using product codes for grouping instead
  const uniqueProducts = Array.from(
    new Set(
      productionOrders
        .map(po => po.productCode)
        .filter(Boolean)
    )
  ).sort();

  // Build product filter options
  const productOptions = [
    { value: 'all', label: 'All Products' },
    ...uniqueProducts.map(product => ({
      value: product,
      label: product,
    })),
  ];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <ProductionReportTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && productionOrders.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading production report..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Production Report</h1>
        <div className="flex gap-3 flex-wrap justify-end">
          <Select
            defaultValue="all"
            style={{ width: 150 }}
            options={productOptions}
          />
          <Select
            value={selectedTrendRange}
            onChange={setSelectedTrendRange}
            style={{ width: 170 }}
            options={TREND_RANGE_OPTIONS}
          />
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
          <Card title={`Production Trend (${trendLabel})`}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData}>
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

      <Card 
        title={
          <div className="flex justify-between items-center">
            <span>
              Efficiency Trend ({trendLabel})
            </span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={trendData}>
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
