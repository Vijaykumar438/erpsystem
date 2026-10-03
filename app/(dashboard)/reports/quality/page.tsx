'use client';

import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Button, Select, Spin } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { LineChart, Line, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import { Quality } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import QualityReportTutorial from '@/components/tutorial/QualityReportTutorial';


export default function QualityReportPage() {
  const [inspections, setInspections] = useState<Quality[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedQCPoints, setSelectedQCPoints] = useState<string[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchInspections();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  // Initialize selected QC points with top 10 most recent (only once on first load)
  useEffect(() => {
    if (inspections.length > 0 && !isInitialized) {
      // Sort by inspectionDate DESC (most recent first)
      const sortedInspections = [...inspections].sort((a, b) => 
        new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
      );
      // Take top 10 qualityIds
      const top10QualityIds = sortedInspections.slice(0, 10).map(insp => insp.qualityId);
      setSelectedQCPoints(top10QualityIds);
      setIsInitialized(true);
    }
  }, [inspections, isInitialized]);

  const fetchInspections = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/quality/inspections?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setInspections(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load inspections');
    } finally {
      setLoading(false);
    }
  };

  // Calculate metrics
  const totalInspections = inspections.length;
  const totalInspected = inspections.reduce((sum, i) => sum + i.inspectedQty, 0);
  const totalPassed = inspections.reduce((sum, i) => sum + i.passed, 0);
  const totalFailed = inspections.reduce((sum, i) => sum + i.failed, 0);
  const avgPassRate = totalInspections > 0
    ? (inspections.reduce((sum, i) => sum + i.passRate, 0) / totalInspections).toFixed(1)
    : 0;

  const selectedInspections = inspections.filter(
    (insp) => selectedQCPoints.length === 0 || selectedQCPoints.includes(insp.qualityId)
  );

  // Defect distribution - calculate from the currently selected QC points
  const totalDefects = {
    visual: selectedInspections.reduce((sum, i) => sum + i.visualDefects, 0),
    dimension: selectedInspections.reduce((sum, i) => sum + i.dimensionIssues, 0),
    weight: selectedInspections.reduce((sum, i) => sum + i.weightDeviation, 0),
    cap: selectedInspections.reduce((sum, i) => sum + i.capDefects, 0),
    label: selectedInspections.reduce((sum, i) => sum + i.labelIssues, 0),
    other: selectedInspections.reduce((sum, i) => sum + i.otherDefects, 0),
  };

  // Calculate total defects for percentage calculation
  const totalDefectCount = Object.values(totalDefects).reduce((sum, val) => sum + val, 0);

  // Build defect data with calculated percentages
  const defectData = [
    { name: 'Visual Defects', value: totalDefects.visual, percentage: totalDefectCount > 0 ? Math.round((totalDefects.visual / totalDefectCount) * 100) : 0 },
    { name: 'Dimension Issues', value: totalDefects.dimension, percentage: totalDefectCount > 0 ? Math.round((totalDefects.dimension / totalDefectCount) * 100) : 0 },
    { name: 'Weight Deviation', value: totalDefects.weight, percentage: totalDefectCount > 0 ? Math.round((totalDefects.weight / totalDefectCount) * 100) : 0 },
    { name: 'Cap Defects', value: totalDefects.cap, percentage: totalDefectCount > 0 ? Math.round((totalDefects.cap / totalDefectCount) * 100) : 0 },
    { name: 'Label Issues', value: totalDefects.label, percentage: totalDefectCount > 0 ? Math.round((totalDefects.label / totalDefectCount) * 100) : 0 },
    { name: 'Other', value: totalDefects.other, percentage: totalDefectCount > 0 ? Math.round((totalDefects.other / totalDefectCount) * 100) : 0 },
  ].filter(item => item.value > 0); // Only show defect types that have values

  // Get QC point options for dropdown
  const getQCPointOptions = () => {
    // Sort by inspectionDate DESC (most recent first)
    const sortedInspections = [...inspections].sort((a, b) => 
      new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
    );
    
    return sortedInspections.map(insp => ({
      value: insp.qualityId,
      label: `${insp.qualityId} - ${dayjs(insp.inspectionDate).format('MMM DD')}`,
    }));
  };

  // Pass rate trend - filter by selected QC points and include qualityId
  const passRateTrend = inspections
    .filter(insp => selectedQCPoints.length === 0 || selectedQCPoints.includes(insp.qualityId))
    .sort((a, b) => new Date(a.inspectionDate).getTime() - new Date(b.inspectionDate).getTime())
    .map((insp) => ({
      qualityId: insp.qualityId,
      inspection: `${insp.qualityId} - ${dayjs(insp.inspectionDate).format('MMM DD')}`,
      passRate: insp.passRate,
      target: 95,
    }));

  const COLORS = ['#f5222d', '#faad14', '#fa8c16', '#1890ff', '#52c41a', '#bfbfbf'];

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <QualityReportTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && inspections.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading quality report..." />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Quality Report</h1>
      </div>

      {/* Summary Metrics */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Inspections"
              value={totalInspections}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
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

      {/* Charts */}
      <Row gutter={16} className="mb-6">
        <Col span={16}>
          <Card 
            title="Pass Rate Trend"
            extra={
              <Select
                mode="multiple"
                value={selectedQCPoints}
                onChange={setSelectedQCPoints}
                options={getQCPointOptions()}
                placeholder="Select QC Points"
                showSearch
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                style={{ width: '100%', minWidth: 300 }}
                maxTagCount="responsive"
              />
            }
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={passRateTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="inspection" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="target" stroke="#bfbfbf" strokeDasharray="5 5" name="Target (95%)" />
                <Line type="monotone" dataKey="passRate" stroke="#52c41a" strokeWidth={2} name="Actual Pass Rate" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Defect Distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={defectData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {defectData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {defectData.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index] }}
                    />
                    <span>{item.name}</span>
                  </div>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      <Card title="Product-wise Quality Analysis">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={passRateTrend.slice(0, 6)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="inspection" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="passRate" fill="#52c41a" name="Pass Rate %" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
