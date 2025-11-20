'use client';

import { useState, useEffect } from 'react';
import { Table, Card, Tag, Select, Row, Col, Statistic, Button, Space, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  LineChartOutlined,
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import dayjs from 'dayjs';
import { SPC } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import SPCMonitoringTutorial from '@/components/tutorial/SPCMonitoringTutorial';

export default function SPCMonitoringPage() {
  const [spcData, setSpcData] = useState<SPC[]>([]);
  const [selectedParameter, setSelectedParameter] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchSPCData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchSPCData = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/quality/spc?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        const fetchedData = data.data || [];
        setSpcData(fetchedData);
        
        // Auto-select first parameter if none selected and data exists
        if (fetchedData.length > 0) {
          const firstParamId = fetchedData[0].parameterId;
          setSelectedParameter(prev => prev || firstParamId);
        }
      }
    } catch (error) {
      console.error('Failed to load SPC data');
    } finally {
      setLoading(false);
    }
  };

  const inControlCount = spcData.filter(s => s.status === 'ok' && !s.outOfControl).length;
  const warningCount = spcData.filter(s => s.status === 'warning').length;
  const outOfControlCount = spcData.filter(s => s.status === 'out_of_control' || s.outOfControl).length;

  const getStatusIcon = (status: string) => {
    if (status === 'ok') return <CheckCircleOutlined className="text-green-500" />;
    if (status === 'warning') return <WarningOutlined className="text-orange-500" />;
    return <CloseCircleOutlined className="text-red-500" />;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      ok: 'success',
      warning: 'warning',
      out_of_control: 'error',
    };
    return colors[status] || 'default';
  };

  // Filter data for selected parameter
  const parameterData = spcData.filter(s => s.parameterId === selectedParameter);
  
  // Prepare chart data
  const chartData = parameterData.map((s, index) => ({
    index: index + 1,
    value: s.recordedValue,
    ucl: s.ucl,
    lcl: s.lcl,
    target: s.targetValue,
    time: dayjs(s.measuredAt).format('HH:mm'),
    outOfControl: s.outOfControl || s.status === 'out_of_control',
  }));

  // Get control limits from first record
  const limits = parameterData[0] || { ucl: 510, lcl: 490, targetValue: 500 };

  const columns: ColumnsType<SPC> = [
    {
      title: 'SPC ID',
      dataIndex: 'spcId',
      key: 'spcId',
      width: 100,
    },
    {
      title: 'PO ID',
      dataIndex: 'productionOrderId',
      key: 'productionOrderId',
      width: 100,
    },
    {
      title: 'Parameter',
      dataIndex: 'parameterName',
      key: 'parameterName',
    },
    {
      title: 'Recorded Value',
      dataIndex: 'recordedValue',
      key: 'recordedValue',
      render: (val) => <span className="font-semibold">{val}</span>,
    },
    {
      title: 'Target',
      dataIndex: 'targetValue',
      key: 'targetValue',
    },
    {
      title: 'UCL',
      dataIndex: 'ucl',
      key: 'ucl',
    },
    {
      title: 'LCL',
      dataIndex: 'lcl',
      key: 'lcl',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => (
        <Space direction="vertical" size="small">
          <Tag color={getStatusColor(status)} icon={getStatusIcon(status)}>
            {status.replace('_', ' ').toUpperCase()}
          </Tag>
          {record.outOfControl && (
            <Tag color="red">OUT OF CONTROL</Tag>
          )}
        </Space>
      ),
      filters: [
        { text: 'In Control', value: 'ok' },
        { text: 'Warning', value: 'warning' },
        { text: 'Out of Control', value: 'out_of_control' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Control Chart Type',
      dataIndex: 'controlChartType',
      key: 'controlChartType',
      render: (type) => type ? <Tag>{type}</Tag> : '-',
    },
    {
      title: 'Time',
      dataIndex: 'measuredAt',
      key: 'measuredAt',
      render: (date) => dayjs(date).format('HH:mm'),
    },
  ];

  // Get unique parameters from actual data
  const getAvailableParameters = () => {
    const uniqueParams = new Map<string, string>();
    spcData.forEach(item => {
      if (!uniqueParams.has(item.parameterId)) {
        uniqueParams.set(item.parameterId, item.parameterName);
      }
    });
    
    // Convert to array and sort by parameter name
    return Array.from(uniqueParams.entries())
      .map(([id, name]) => ({ value: id, label: name }))
      .sort((a, b) => a.label.localeCompare(b.label));
  };

  const parameters = getAvailableParameters();
  
  // If no parameters available, show default options
  const defaultParameters = [
    { value: 'WEIGHT', label: 'Product Weight (grams)' },
    { value: 'HEIGHT', label: 'Bottle Height (cm)' },
    { value: 'CAP_TORQUE', label: 'Cap Torque (Nm)' },
  ];
  
  const displayParameters = parameters.length > 0 ? parameters : defaultParameters;

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <SPCMonitoringTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && spcData.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading SPC data..." />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">SPC Monitoring</h1>

      {/* Summary Statistics */}
      <Row gutter={16} className="mb-6">
        <Col span={8}>
          <Card>
            <Statistic
              title="In Control"
              value={inControlCount}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Warning"
              value={warningCount}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Out of Control"
              value={outOfControlCount}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Control Chart */}
      <Card 
        title={
          <div className="flex justify-between items-center">
            <span>SPC Control Chart</span>
            <Select
              value={selectedParameter}
              onChange={setSelectedParameter}
              style={{ width: 250 }}
              options={displayParameters}
              placeholder="Select parameter"
              notFoundContent={spcData.length === 0 ? "No data available" : "No parameters found"}
            />
          </div>
        }
        className="mb-6"
      >
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time" 
                label={{ value: 'Time', position: 'insideBottom', offset: -5 }} 
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis label={{ value: 'Value', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <ReferenceLine y={limits.ucl} stroke="#f5222d" strokeDasharray="3 3" label={{ value: 'UCL', position: 'right' }} />
              <ReferenceLine y={limits.lcl} stroke="#f5222d" strokeDasharray="3 3" label={{ value: 'LCL', position: 'right' }} />
              <ReferenceLine y={limits.targetValue} stroke="#1890ff" strokeDasharray="5 5" label={{ value: 'Target', position: 'right' }} />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#52c41a" 
                strokeWidth={2} 
                name="Measured Value"
                dot={(props: any) => {
                  const isOutOfControl = chartData[props.payload?.index]?.outOfControl;
                  return (
                    <circle
                      cx={props.cx}
                      cy={props.cy}
                      r={4}
                      fill={isOutOfControl ? '#f5222d' : '#52c41a'}
                      stroke={isOutOfControl ? '#f5222d' : '#52c41a'}
                      strokeWidth={isOutOfControl ? 2 : 1}
                    />
                  );
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-[400px] border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
            <LineChartOutlined className="text-6xl text-gray-400 mb-4" />
            <p className="text-lg text-gray-600 font-semibold mb-2">No Data Available</p>
            <p className="text-sm text-gray-500">
              {selectedParameter 
                ? `No data found for selected parameter. Try selecting a different parameter.`
                : 'Please select a parameter to view chart data.'}
            </p>
          </div>
        )}

        <div className="mt-6 grid grid-cols-4 gap-4 p-4 bg-gray-50 rounded">
          <div className="text-center">
            <div className="text-sm text-gray-600">Target</div>
            <div className="text-lg font-bold text-blue-600">{limits.targetValue}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">UCL</div>
            <div className="text-lg font-bold text-red-600">{limits.ucl}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">LCL</div>
            <div className="text-lg font-bold text-red-600">{limits.lcl}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-600">Data Points</div>
            <div className="text-lg font-bold text-gray-800">{chartData.length}</div>
          </div>
        </div>
      </Card>

      {/* SPC Data Table */}
      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={spcData}
          rowKey="spcId"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} measurements`,
          }}
        />
      </div>
    </div>
  );
}
