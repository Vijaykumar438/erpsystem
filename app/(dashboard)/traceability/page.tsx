'use client';

import { useState, useEffect } from 'react';
import { Card, Timeline, Tag, Descriptions, Empty, message, Spin, Select, Space, Button } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CarOutlined,
  ToolOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { BottleTraceability } from '@/lib/types';
import { useTenantId } from '@/lib/hooks/useTenantId';
import { api } from '@/lib/utils/api-client';
import { useTutorialStore } from '@/lib/store/tutorialStore';
import TraceabilityTutorial from '@/components/tutorial/TraceabilityTutorial';

export default function TraceabilityPage() {
  const [allBottles, setAllBottles] = useState<BottleTraceability[]>([]);
  const [selectedBottle, setSelectedBottle] = useState<BottleTraceability | null>(null);
  const [loading, setLoading] = useState(false);
  const { tenantId, isLoading: tenantLoading } = useTenantId();
  const { isTutorialMode } = useTutorialStore();

  useEffect(() => {
    // Don't fetch data if tutorial mode is enabled
    if (isTutorialMode) return;
    
    if (!tenantLoading && tenantId) {
      fetchBottles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, tenantLoading, isTutorialMode]);

  const fetchBottles = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const response = await api.get(`/api/traceability?tenantId=${tenantId}`);
      const data = await response.json();
      if (data.success) {
        setAllBottles(data.data || []);
      }
    } catch (error) {
      console.error('Failed to load traceability data');
      message.error('Failed to load traceability data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (bottleId: string) => {
    if (!bottleId.trim()) {
      message.warning('Please enter an ID');
      return;
    }

    setLoading(true);
    try {
      const bottle = allBottles.find(b => b.bottleId === bottleId.trim());
      if (bottle) {
        setSelectedBottle(bottle);
      } else {
        message.error(`ID "${bottleId}" not found`);
        setSelectedBottle(null);
      }
    } catch (error) {
      message.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const getQualityStatusIcon = (status: string) => {
    if (status === 'passed') return <CheckCircleOutlined className="text-green-500" />;
    if (status === 'failed') return <ClockCircleOutlined className="text-red-500" />;
    return <ClockCircleOutlined className="text-gray-400" />;
  };

  const getShippingStatusIcon = (status: string) => {
    if (status === 'delivered') return <CheckCircleOutlined className="text-green-500" />;
    if (status === 'shipped') return <CarOutlined className="text-blue-500" />;
    return <ClockCircleOutlined className="text-gray-400" />;
  };

  const getTimelineItems = () => {
    if (!selectedBottle) return [];

    const productionDate = selectedBottle.productionDate || selectedBottle.createdAt;
    const inspectionDate = selectedBottle.lastUpdated || selectedBottle.createdAt;
    const shipmentDate = selectedBottle.shipmentDate || selectedBottle.lastUpdated || selectedBottle.createdAt;

    const items = [
      {
        color: 'green',
        dot: <ToolOutlined className="text-white" />,
        children: (
          <div>
            <h4 className="font-semibold">✅ Production Start</h4>
            <p className="text-sm text-gray-600">
              {productionDate ? dayjs(productionDate).format('MMM DD, YYYY HH:mm A') : 'Not recorded'}
            </p>
            <p className="text-sm">
              {selectedBottle.productionOrderId} | {selectedBottle.productionStation || 'Station not recorded'}
            </p>
            <p className="text-sm text-gray-500">
              Operator: {selectedBottle.operatorName || 'Not recorded'}
              {selectedBottle.shiftId && ` | Shift: ${selectedBottle.shiftId}`}
            </p>
          </div>
        ),
      },
    ];

    if (selectedBottle.qualityStatus !== 'pending') {
      items.push({
        color: selectedBottle.qualityStatus === 'passed' ? 'green' : 'red',
        dot: <SafetyOutlined className="text-white" />,
        children: (
          <div>
            <h4 className="font-semibold">
              {selectedBottle.qualityStatus === 'passed' ? '✅' : '❌'} Quality Inspection
            </h4>
            <p className="text-sm text-gray-600">
              Date: {inspectionDate ? dayjs(inspectionDate).format('MMM DD, YYYY HH:mm A') : 'Not recorded'}
            </p>
            <p className="text-sm">
              {selectedBottle.qualityInspectionId || 'Inspection ID not recorded'}
            </p>
            <p className="text-sm">
              Status: <Tag color={selectedBottle.qualityStatus === 'passed' ? 'green' : 'red'}>
                {selectedBottle.qualityStatus.toUpperCase()}
              </Tag>
            </p>
          </div>
        ),
      });
    }

    if (selectedBottle.shippingStatus === 'shipped' || selectedBottle.shippingStatus === 'delivered') {
      items.push({
        color: 'green',
        dot: <CarOutlined className="text-white" />,
        children: (
          <div>
            <h4 className="font-semibold">✅ Shipped</h4>
            <p className="text-sm text-gray-600">
              Date: {shipmentDate ? dayjs(shipmentDate).format('MMM DD, YYYY HH:mm') : 'Not recorded'}
            </p>
            <p className="text-sm">
              {selectedBottle.shippingScheduleId || 'Shipping ID not recorded'}
            </p>
            <p className="text-sm">Destination: {selectedBottle.currentLocation || 'Not recorded'}</p>
          </div>
        ),
      });
    }

    if (selectedBottle.shippingStatus === 'delivered') {
      items.push({
        color: 'green',
        dot: <CheckCircleOutlined className="text-white" />,
        children: (
          <div>
            <h4 className="font-semibold">✅ Delivered</h4>
            <p className="text-sm text-gray-600">
              Date: {shipmentDate ? dayjs(shipmentDate).format('MMM DD, YYYY HH:mm') : 'Not recorded'}
            </p>
            <p className="text-sm">Status: Delivered successfully</p>
          </div>
        ),
      });
    } else if (selectedBottle.shippingStatus === 'pending') {
      items.push({
        color: 'gray',
        dot: <ClockCircleOutlined className="text-white" />,
        children: (
          <div>
            <h4 className="font-semibold">⏳ Awaiting Shipment</h4>
            <p className="text-sm text-gray-600">Shipment has not been recorded yet.</p>
          </div>
        ),
      });
    }

    return items;
  };

  // Show tutorial view if tutorial mode is enabled
  if (isTutorialMode) {
    return <TraceabilityTutorial />;
  }

  // Show loading spinner during initial load
  if (tenantLoading || (loading && allBottles.length === 0)) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" tip="Loading traceability data..." />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Traceability</h1>

      <Card className="mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Traceability ID
          </label>
          <Select
            placeholder="Select or type to search traceability ID"
            size="large"
            className="w-full"
            showSearch
            allowClear
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            options={allBottles.map(bottle => ({
              value: bottle.bottleId,
              label: bottle.bottleId,
            }))}
            onChange={(value) => {
              if (value) {
                handleSearch(value);
              } else {
                setSelectedBottle(null);
              }
            }}
            notFoundContent={
              allBottles.length === 0
                ? 'No traceability IDs found in the database.'
                : 'No matching traceability IDs'
            }
          />
        </div>
        {allBottles.length > 0 && (
          <div className="mt-3 text-sm text-gray-500">
            <p>Example IDs to try:</p>
            <div className="flex gap-2 mt-2">
              {allBottles.slice(0, 4).map((bottle) => (
                <Tag
                  key={bottle.bottleId}
                  className="cursor-pointer"
                  onClick={() => handleSearch(bottle.bottleId)}
                >
                  {bottle.bottleId}
                </Tag>
              ))}
            </div>
          </div>
        )}
      </Card>

      {selectedBottle ? (
        <Card>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              ID: {selectedBottle.bottleId}
            </h2>
            <p className="text-gray-600">Product: {selectedBottle.productCode}</p>
            <div className="mt-3">
              <Tag color="blue" className="text-lg px-4 py-1">
                Current Status: {selectedBottle.currentLocation}
              </Tag>
            </div>
          </div>

          <Descriptions bordered column={2} className="mb-6">
            <Descriptions.Item label="Production Order">
              {selectedBottle.productionOrderId}
            </Descriptions.Item>
            <Descriptions.Item label="Product Code">
              {selectedBottle.productCode}
            </Descriptions.Item>
            <Descriptions.Item label="Production Date">
              {selectedBottle.productionDate 
                ? dayjs(selectedBottle.productionDate).format('MMM DD, YYYY')
                : dayjs(selectedBottle.createdAt).format('MMM DD, YYYY HH:mm')}
            </Descriptions.Item>
            <Descriptions.Item label="Production Station">
              {selectedBottle.productionStation || 'Station 3'}
            </Descriptions.Item>
            <Descriptions.Item label="Shift ID">
              {selectedBottle.shiftId ? <Tag>{selectedBottle.shiftId}</Tag> : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Operator Name">
              {selectedBottle.operatorName || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Quality Status">
              <Tag color={selectedBottle.qualityStatus === 'passed' ? 'green' : selectedBottle.qualityStatus === 'failed' ? 'red' : 'default'}>
                {getQualityStatusIcon(selectedBottle.qualityStatus)}
                {' '}{selectedBottle.qualityStatus.toUpperCase()}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Shipping Status">
              <Tag color={selectedBottle.shippingStatus === 'delivered' ? 'green' : selectedBottle.shippingStatus === 'shipped' ? 'blue' : 'default'}>
                {getShippingStatusIcon(selectedBottle.shippingStatus)}
                {' '}{selectedBottle.shippingStatus.toUpperCase()}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Shipment Date">
              {selectedBottle.shipmentDate 
                ? dayjs(selectedBottle.shipmentDate).format('MMM DD, YYYY')
                : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Traceability Status">
              {selectedBottle.traceabilityStatus ? (
                <Tag color="blue">{selectedBottle.traceabilityStatus.toUpperCase()}</Tag>
              ) : '-'}
            </Descriptions.Item>
          </Descriptions>

          {selectedBottle.materialsUsed && (
            <Card title="Materials Used" className="mb-6">
              <div className="space-y-2">
                {(() => {
                  try {
                    const materialOrders = JSON.parse(selectedBottle.materialsUsed);
                    return Array.isArray(materialOrders) ? (
                      <Space wrap>
                        {materialOrders.map((mo: any, index: number) => (
                          <Tag 
                            key={index}
                            color="blue"
                            className="cursor-pointer"
                            onClick={() => {
                              // Navigate to Material Orders page (can be implemented later)
                              message.info(`Material Order: ${mo.material_order_id || mo}`);
                            }}
                          >
                            {mo.material_order_id || mo}
                          </Tag>
                        ))}
                      </Space>
                    ) : (
                      <Tag>{selectedBottle.materialsUsed}</Tag>
                    );
                  } catch {
                    return <Tag>{selectedBottle.materialsUsed}</Tag>;
                  }
                })()}
              </div>
              <Button 
                type="link" 
                className="mt-2"
                onClick={() => {
                  message.info('Navigate to Material Orders page to view details');
                }}
              >
                View Material Orders →
              </Button>
            </Card>
          )}

          <Card title="Lifecycle Timeline" className="bg-gray-50">
            <Timeline
              mode="left"
              items={getTimelineItems()}
            />
          </Card>
        </Card>
      ) : (
        <Card>
          <Empty
            description="Enter an ID to view traceability information"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Card>
      )}
    </div>
  );
}
