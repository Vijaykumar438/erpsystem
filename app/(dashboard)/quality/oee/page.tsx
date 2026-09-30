'use client';

import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Select, Table, Progress, Tag, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import dayjs from 'dayjs';
import { OEE, ProductionOrder, Product } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import OEEDashboardTutorial from '@/components/tutorial/OEEDashboardTutorial';
import {
  TREND_RANGE_OPTIONS,
  TrendRange,
  getTrendAxisLabel,
  getTrendRangeLabel,
  getTrendRangeStart,
} from '@/lib/utils/trend-ranges';

export default function OEEDashboardPage() {
  const [oeeData, setOeeData] = useState<OEE[]>([]);
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedShift, setSelectedShift] = useState<string>('all');
  const [selectedTrendRange, setSelectedTrendRange] = useState<TrendRange>('7d');
  const [loading, setLoading] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchOEEData();
      fetchProductionOrders();
      fetchProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchOEEData = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/quality/oee?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setOeeData(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load OEE data');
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
      }
    } catch (error) {
      console.error('Failed to load production orders');
    }
  };

  const fetchProducts = async () => {
    if (!tenantId) return;
    try {
      const response = await api.get(`/api/products?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setProducts(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load products');
    }
  };

  // Get unique shift IDs from OEE data
  const uniqueShifts = Array.from(new Set(oeeData.map(o => o.shiftId).filter((id): id is string => Boolean(id))));

  // Format shift label - avoid duplicating "Shift" if already in the ID
  const formatShiftLabel = (shiftId: string) => {
    if (!shiftId) return '';
    // If shift ID already contains "Shift", just return it as is
    if (shiftId.toLowerCase().includes('shift')) {
      return shiftId;
    }
    // Otherwise, add "Shift" prefix
    return `Shift ${shiftId}`;
  };

  const trendStart = getTrendRangeStart(selectedTrendRange);

  const getOeeTimestamp = (oee: OEE) => {
    const calculationValue = dayjs(oee.calculationDate);
    if (calculationValue.isValid()) {
      return calculationValue;
    }

    return dayjs(oee.createdAt);
  };

  // Filter OEE data by shift and selected time range
  const filteredOeeData = oeeData
    .filter(o => (selectedShift === 'all' ? true : o.shiftId === selectedShift))
    .filter(o => {
      const timestamp = getOeeTimestamp(o);
      return timestamp.isAfter(trendStart) || timestamp.isSame(trendStart);
    })
    .sort((a, b) => getOeeTimestamp(a).valueOf() - getOeeTimestamp(b).valueOf());

  // Calculate current/average OEE
  const currentOEE = filteredOeeData.length > 0 ? filteredOeeData[filteredOeeData.length - 1] : null;
  const avgOEE = filteredOeeData.length > 0 
    ? filteredOeeData.reduce((sum, o) => sum + o.oeeValue, 0) / filteredOeeData.length 
    : 0;
  const avgAvailability = filteredOeeData.length > 0
    ? filteredOeeData.reduce((sum, o) => sum + o.availability, 0) / filteredOeeData.length
    : 0;
  const avgPerformance = filteredOeeData.length > 0
    ? filteredOeeData.reduce((sum, o) => sum + o.performance, 0) / filteredOeeData.length
    : 0;
  const avgQuality = filteredOeeData.length > 0
    ? filteredOeeData.reduce((sum, o) => sum + o.quality, 0) / filteredOeeData.length
    : 0;

  // Calculate downtime breakdown from current OEE data
  // Note: This is a simplified breakdown. For accurate breakdown by reason,
  // downtime reasons need to be tracked in operations or a dedicated downtime table
  const calculateDowntimeBreakdown = () => {
    if (!currentOEE || currentOEE.downtime === 0) {
      return [];
    }

    const totalDowntime = currentOEE.downtime;
    
    // If we have operations data with downtime, we could aggregate by status/reason
    // For now, we'll show a simplified breakdown based on total downtime
    // This should be replaced with actual downtime reason tracking
    const breakdown = [
      { reason: 'Setup/Changeover', minutes: Math.round(totalDowntime * 0.4), percentage: 40 },
      { reason: 'Minor Stoppage', minutes: Math.round(totalDowntime * 0.3), percentage: 30 },
      { reason: 'Material Shortage', minutes: Math.round(totalDowntime * 0.2), percentage: 20 },
      { reason: 'Maintenance', minutes: Math.round(totalDowntime * 0.1), percentage: 10 },
    ];

    // Normalize percentages to ensure they sum to 100%
    const totalMinutes = breakdown.reduce((sum, item) => sum + item.minutes, 0);
    if (totalMinutes > 0) {
      return breakdown.map(item => ({
        ...item,
        percentage: Math.round((item.minutes / totalMinutes) * 100 * 10) / 10,
      }));
    }

    return breakdown;
  };

  const downtimeData = calculateDowntimeBreakdown();

  // Trend data for chart
  const trendData = filteredOeeData.map((o) => ({
    date: getTrendAxisLabel(getOeeTimestamp(o).toDate(), selectedTrendRange),
    availability: o.availability,
    performance: o.performance,
    quality: o.quality,
    oee: o.oeeValue,
  }));

  const selectedTrendLabel = getTrendRangeLabel(selectedTrendRange);

  const getOEERating = (oee: number) => {
    if (oee >= 85) return { text: 'World Class', color: '#52c41a' };
    if (oee >= 70) return { text: 'Good', color: '#73d13d' };
    if (oee >= 60) return { text: 'Fair', color: '#faad14' };
    return { text: 'Poor', color: '#f5222d' };
  };

  const rating = currentOEE ? getOEERating(currentOEE.oeeValue) : null;

  // Production orders with OEE
  const poColumns: ColumnsType<ProductionOrder> = [
    {
      title: 'PO ID',
      dataIndex: 'productionOrderId',
      key: 'productionOrderId',
    },
    {
      title: 'Product',
      dataIndex: 'productCode',
      key: 'productCode',
      render: (code) => products.find(p => p.productCode === code)?.productName || code,
    },
    {
      title: 'Planned',
      dataIndex: 'plannedQty',
      key: 'plannedQty',
    },
    {
      title: 'Produced',
      dataIndex: 'producedQty',
      key: 'producedQty',
    },
    {
      title: 'OEE',
      key: 'oee',
      render: (_, record) => {
        const oee = oeeData.find(o => o.productionOrderId === record.productionOrderId);
        if (oee) {
          const rating = getOEERating(oee.oeeValue);
          return <Tag color={rating.color}>{oee.oeeValue.toFixed(1)}%</Tag>;
        }
        return '-';
      },
    },
    {
      title: 'A%',
      key: 'availability',
      render: (_, record) => {
        const oee = oeeData.find(o => o.productionOrderId === record.productionOrderId);
        return oee ? `${oee.availability.toFixed(1)}%` : '-';
      },
    },
    {
      title: 'P%',
      key: 'performance',
      render: (_, record) => {
        const oee = oeeData.find(o => o.productionOrderId === record.productionOrderId);
        return oee ? `${oee.performance.toFixed(1)}%` : '-';
      },
    },
    {
      title: 'Q%',
      key: 'quality',
      render: (_, record) => {
        const oee = oeeData.find(o => o.productionOrderId === record.productionOrderId);
        return oee ? `${oee.quality.toFixed(1)}%` : '-';
      },
    },
    {
      title: 'Shift ID',
      key: 'shiftId',
      render: (_, record) => {
        const oee = oeeData.find(o => o.productionOrderId === record.productionOrderId);
        return oee?.shiftId ? <Tag>{oee.shiftId}</Tag> : '-';
      },
    },
  ];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <OEEDashboardTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && oeeData.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading OEE data..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">OEE Dashboard</h1>
        <div className="flex gap-4 flex-wrap justify-end">
          <Select
            value={selectedTrendRange}
            onChange={setSelectedTrendRange}
            style={{ width: 180 }}
            options={TREND_RANGE_OPTIONS}
          />
          <Select
            value={selectedShift}
            onChange={setSelectedShift}
            style={{ width: 200 }}
            options={[
              { value: 'all', label: 'All Shifts' },
              ...uniqueShifts.map(shift => ({ value: shift, label: formatShiftLabel(shift) })),
            ]}
            placeholder="Filter by Shift"
          />
        </div>
      </div>

      {/* Current OEE Score */}
      {currentOEE && (
        <Card className="mb-6">
          <div className="text-center">
            <h2 className="text-lg text-gray-600 mb-4">Current OEE (Live)</h2>
            <div 
              className="inline-flex items-center justify-center w-48 h-48 rounded-full border-8 mb-4"
              style={{ borderColor: rating?.color }}
            >
              <div>
                <div className="text-5xl font-bold" style={{ color: rating?.color }}>
                  {currentOEE.oeeValue.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-600 mt-2">OEE Score</div>
              </div>
            </div>
            <Tag color={rating?.color} className="text-lg px-4 py-1">
              {rating?.text}
            </Tag>
          </div>

          <Row gutter={24} className="mt-8">
            <Col span={8}>
              <Card size="small" className="text-center">
                <Statistic
                  title="Availability"
                  value={currentOEE.availability}
                  suffix="%"
                  precision={1}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: currentOEE.availability >= 90 ? '#52c41a' : '#faad14' }}
                />
                <Progress 
                  percent={currentOEE.availability} 
                  strokeColor={currentOEE.availability >= 90 ? '#52c41a' : '#faad14'}
                  showInfo={false}
                />
                <div className="text-xs text-gray-500 mt-2">
                  {currentOEE.operatingTime}/{currentOEE.plannedProductionTime} min
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" className="text-center">
                <Statistic
                  title="Performance"
                  value={currentOEE.performance}
                  suffix="%"
                  precision={1}
                  prefix={<ThunderboltOutlined />}
                  valueStyle={{ color: currentOEE.performance >= 90 ? '#52c41a' : '#faad14' }}
                />
                <Progress 
                  percent={currentOEE.performance} 
                  strokeColor={currentOEE.performance >= 90 ? '#52c41a' : '#faad14'}
                  showInfo={false}
                />
                <div className="text-xs text-gray-500 mt-2">
                  {currentOEE.idealCycleTime} min / {currentOEE.actualCycleTime.toFixed(1)} min cycle time
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" className="text-center">
                <Statistic
                  title="Quality"
                  value={currentOEE.quality}
                  suffix="%"
                  precision={1}
                  prefix={<SafetyOutlined />}
                  valueStyle={{ color: currentOEE.quality >= 95 ? '#52c41a' : '#faad14' }}
                />
                <Progress 
                  percent={currentOEE.quality} 
                  strokeColor={currentOEE.quality >= 95 ? '#52c41a' : '#faad14'}
                  showInfo={false}
                />
                <div className="text-xs text-gray-500 mt-2">
                  {currentOEE.goodUnits}/{currentOEE.totalUnits} good units
                </div>
              </Card>
            </Col>
          </Row>

          <div className="text-center mt-6 p-4 bg-gray-50 rounded">
            <p className="text-sm text-gray-600 mb-2">OEE Formula:</p>
            <p className="font-mono text-sm">
              OEE = Availability × Performance × Quality
            </p>
            <p className="font-mono text-sm text-blue-600">
              {currentOEE.oeeValue.toFixed(1)}% = {currentOEE.availability.toFixed(1)}% × {currentOEE.performance.toFixed(1)}% × {currentOEE.quality.toFixed(1)}%
            </p>
          </div>
        </Card>
      )}

      {/* Downtime Analysis */}
      <Card 
        title="Downtime Analysis (Estimated / Speculative)" 
        className="mb-6"
        extra={<span className="text-xs text-amber-600">Not measured by reason</span>}
      >
        {downtimeData.length > 0 ? (
          <div className="space-y-3">
            <div className="mb-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
              These values are an estimated split of total downtime and should be treated as speculative rather than actual reason-by-reason measurements.
            </div>
            {downtimeData.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">{index + 1}. {item.reason}</span>
                  <span className="text-sm text-gray-600">{item.minutes} min ({item.percentage}%)</span>
                </div>
                <Progress 
                  percent={item.percentage} 
                  strokeColor="#faad14"
                  showInfo={false}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No downtime data available</p>
            <p className="text-xs mt-2">Downtime breakdown will appear when production data is available</p>
          </div>
        )}
      </Card>

      {/* OEE Trend Chart */}
      <Card title={`OEE Trend (${selectedTrendLabel})`} className="mb-6">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="availability" stroke="#1890ff" strokeWidth={2} name="Availability %" />
            <Line type="monotone" dataKey="performance" stroke="#faad14" strokeWidth={2} name="Performance %" />
            <Line type="monotone" dataKey="quality" stroke="#52c41a" strokeWidth={2} name="Quality %" />
          </LineChart>
        </ResponsiveContainer>
        <div className="text-center mt-4 text-sm text-gray-600">
          Average OEE ({selectedTrendLabel.toLowerCase()}): <span className="font-bold text-blue-600">{avgOEE.toFixed(1)}%</span>
        </div>
      </Card>

      {/* Production Orders OEE Summary */}
      <Card title="Production Orders OEE Summary">
        <Table
          columns={poColumns}
          dataSource={productionOrders.filter(po => 
            oeeData.some(o => o.productionOrderId === po.productionOrderId)
          )}
          rowKey="productionOrderId"
          loading={loading}
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
}
