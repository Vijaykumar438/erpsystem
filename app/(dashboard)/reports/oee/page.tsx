'use client';

import { useState, useEffect } from 'react';
import { Card, DatePicker, Row, Col, Statistic, Button, Select } from 'antd';
import {
  DownloadOutlined,
  ThunderboltOutlined,
  ClockCircleOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { OEE } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';

const { RangePicker } = DatePicker;

export default function OEEReportPage() {
  const [oeeData, setOeeData] = useState<OEE[]>([]);
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState<'7' | '30'>('7');
  const { tenantId, isLoading: tenantLoading } = useTenantId();

  useEffect(() => {
    if (!tenantLoading && tenantId) {
      fetchOEEData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading]);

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

  // Calculate metrics
  const avgOEE = oeeData.length > 0
    ? (oeeData.reduce((sum, o) => sum + o.oeeValue, 0) / oeeData.length).toFixed(1)
    : 0;
  const avgAvailability = oeeData.length > 0
    ? (oeeData.reduce((sum, o) => sum + o.availability, 0) / oeeData.length).toFixed(1)
    : 0;
  const avgPerformance = oeeData.length > 0
    ? (oeeData.reduce((sum, o) => sum + o.performance, 0) / oeeData.length).toFixed(1)
    : 0;
  const avgQuality = oeeData.length > 0
    ? (oeeData.reduce((sum, o) => sum + o.quality, 0) / oeeData.length).toFixed(1)
    : 0;

  // Trend data
  const trendData = oeeData.map((o, index) => ({
    day: `Day ${index + 1}`,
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

  // Downtime analysis
  const downtimeData = [
    { reason: 'Setup/Changeover', minutes: 45, percentage: 35 },
    { reason: 'Minor Stoppage', minutes: 38, percentage: 30 },
    { reason: 'Material Shortage', minutes: 25, percentage: 20 },
    { reason: 'Maintenance', minutes: 12, percentage: 10 },
    { reason: 'Other', minutes: 6, percentage: 5 },
  ];

  const COLORS = ['#1890ff', '#faad14', '#52c41a', '#f5222d', '#bfbfbf'];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">OEE Report</h1>
        <div className="flex gap-3">
          <Select
            value={period}
            onChange={setPeriod}
            style={{ width: 150 }}
            options={[
              { value: '7', label: 'Last 7 Days' },
              { value: '30', label: 'Last 30 Days' },
            ]}
          />
          <Button type="primary" icon={<DownloadOutlined />}>Export PDF</Button>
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
            <XAxis dataKey="day" />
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
          <Card title="Downtime Analysis">
            <ResponsiveContainer width="100%" height={300}>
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
