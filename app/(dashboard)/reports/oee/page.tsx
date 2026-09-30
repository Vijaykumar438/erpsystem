'use client';

import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Button, Select, Spin } from 'antd';
import {
  ThunderboltOutlined,
  ClockCircleOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import { OEE } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import OEEReportTutorial from '@/components/tutorial/OEEReportTutorial';


export default function OEEReportPage() {
  const [oeeData, setOeeData] = useState<OEE[]>([]);
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState<'7' | '30'>('7');
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchOEEData();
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

  const getOeeTimestamp = (oee: OEE) => {
    const calculationValue = dayjs(oee.calculationDate);
    if (calculationValue.isValid()) {
      return calculationValue;
    }

    return dayjs(oee.createdAt);
  };

  // Filter OEE data by period
  const filteredOeeData = (() => {
    if (period === '7') {
      const sevenDaysAgo = dayjs().subtract(7, 'day');
      return oeeData.filter(o => {
        const timestamp = getOeeTimestamp(o);
        return timestamp.isAfter(sevenDaysAgo) || timestamp.isSame(sevenDaysAgo);
      });
    } else {
      const thirtyDaysAgo = dayjs().subtract(30, 'day');
      return oeeData.filter(o => {
        const timestamp = getOeeTimestamp(o);
        return timestamp.isAfter(thirtyDaysAgo) || timestamp.isSame(thirtyDaysAgo);
      });
    }
  })();

  // Calculate metrics from filtered data
  const avgOEE = filteredOeeData.length > 0
    ? (filteredOeeData.reduce((sum, o) => sum + o.oeeValue, 0) / filteredOeeData.length).toFixed(1)
    : 0;
  const avgAvailability = filteredOeeData.length > 0
    ? (filteredOeeData.reduce((sum, o) => sum + o.availability, 0) / filteredOeeData.length).toFixed(1)
    : 0;
  const avgPerformance = filteredOeeData.length > 0
    ? (filteredOeeData.reduce((sum, o) => sum + o.performance, 0) / filteredOeeData.length).toFixed(1)
    : 0;
  const avgQuality = filteredOeeData.length > 0
    ? (filteredOeeData.reduce((sum, o) => sum + o.quality, 0) / filteredOeeData.length).toFixed(1)
    : 0;

  // Trend data - use actual dates and sort by date
  const trendData = filteredOeeData
    .sort((a, b) => getOeeTimestamp(a).valueOf() - getOeeTimestamp(b).valueOf())
    .map((o) => ({
      date: getOeeTimestamp(o).format('MMM DD'),
      oee: o.oeeValue,
      availability: o.availability,
      performance: o.performance,
      quality: o.quality,
    }));

  // Component breakdown
  const componentData = [
    { name: 'Availability', value: parseFloat(avgAvailability.toString()), color: '#1890ff' },
    { name: 'Performance', value: parseFloat(avgPerformance.toString()), color: '#faad14' },
    { name: 'Quality', value: parseFloat(avgQuality.toString()), color: '#52c41a' },
  ];

  // Downtime analysis - calculate from actual OEE data
  // Note: This is a simplified breakdown. For accurate breakdown by reason,
  // downtime reasons need to be tracked in operations or a dedicated downtime table
  const calculateDowntimeBreakdown = () => {
    const totalDowntime = filteredOeeData.reduce((sum, o) => sum + o.downtime, 0);
    
    if (totalDowntime === 0) {
      return [];
    }
    
    // If we have operations data with downtime reasons, we could aggregate by reason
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

  const COLORS = ['#1890ff', '#faad14', '#52c41a', '#f5222d', '#bfbfbf'];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <OEEReportTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && oeeData.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading OEE report..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">OEE Report</h1>
        <div className="flex gap-3">
          <Select
            value={period}
            onChange={(value) => {
              setPeriod(value);
              // Data will be filtered automatically when period changes
            }}
            style={{ width: 150 }}
            options={[
              { value: '7', label: 'Last 7 Days' },
              { value: '30', label: 'Last 30 Days' },
            ]}
          />
        </div>
      </div>

      {/* Summary Metrics */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Average OEE"
              value={avgOEE}
              suffix="%"
              prefix={<ThunderboltOutlined />}
              valueStyle={{ color: parseFloat(avgOEE.toString()) >= 85 ? '#52c41a' : '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Avg Availability"
              value={avgAvailability}
              suffix="%"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Avg Performance"
              value={avgPerformance}
              suffix="%"
              prefix={<ThunderboltOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Avg Quality"
              value={avgQuality}
              suffix="%"
              prefix={<SafetyOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* OEE Trend */}
      <Card title={`OEE Trend (Last ${period} Days)`} className="mb-6">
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
            <Line type="monotone" dataKey="oee" stroke="#722ed1" strokeWidth={3} name="OEE %" strokeDasharray="5 5" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Component Breakdown and Downtime */}
      <Row gutter={16}>
        <Col span={12}>
          <Card title="OEE Component Breakdown">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={componentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="value" name="Percentage">
                  {componentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={12}>
          <Card 
            title="Downtime Analysis (Estimated / Speculative)"
            extra={<span className="text-xs text-amber-600">Estimated split only</span>}
          >
            <div className="mb-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
              These percentages are a heuristic estimate of total downtime and are not actual reason-by-reason measurements.
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={downtimeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ reason, percentage }) => `${reason} (${percentage}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="minutes"
                >
                  {downtimeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {downtimeData.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index] }}
                    />
                    <span>{item.reason}</span>
                  </div>
                  <span className="font-semibold">{item.minutes} min</span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
