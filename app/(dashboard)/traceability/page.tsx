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
  const [traceabilityOptions, setTraceabilityOptions] = useState<string[]>([]);
  const [selectedBottle, setSelectedBottle] = useState<BottleTraceability | null>(null);
  const [reverseHierarchy, setReverseHierarchy] = useState<any>(null);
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
      const [traceabilityResponse, shippingResponse] = await Promise.all([
        api.get(`/api/traceability?tenantId=${tenantId}`),
        api.get(`/api/orders/shipping?tenantId=${tenantId}`),
      ]);

      const traceabilityData = await traceabilityResponse.json();
      const shippingData = await shippingResponse.json();

      const traceabilityIds = (traceabilityData.success ? traceabilityData.data || [] : []).map((item: BottleTraceability) => item.bottleId);
      const shippingIds = (shippingData.success ? shippingData.data || [] : []).flatMap((shipment: any) => {
        if (!shipment.bottleIdsShipped) return [];
        const ids = String(shipment.bottleIdsShipped)
          .split(',')
          .map((id: string) => id.trim())
          .filter(Boolean);
        return ids;
      });

      const uniqueIds = Array.from(new Set([...traceabilityIds, ...shippingIds]));
      const mergedBottles = (traceabilityData.success ? traceabilityData.data || [] : []).filter((bottle: BottleTraceability) =>
        uniqueIds.includes(bottle.bottleId)
      );

      setAllBottles(mergedBottles);
      setTraceabilityOptions(uniqueIds);
    } catch (error) {
      console.error('Failed to load traceability data');
      message.error('Failed to load traceability data');
    } finally {
      setLoading(false);
    }
  };

  const loadReverseHierarchy = async (bottle: BottleTraceability) => {
    if (!tenantId) return;

    try {
      let productionOrderId = bottle.productionOrderId;
      let shippingSchedule: any = null;

      if (bottle.shippingScheduleId) {
        const shippingResponse = await api.get(`/api/orders/shipping/${bottle.shippingScheduleId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }));
        const shippingPayload = await shippingResponse.json();
        shippingSchedule = shippingPayload.success ? shippingPayload.data : null;
      }

      if (!productionOrderId && shippingSchedule?.salesOrderId) {
        const productionOrdersResponse = await api.get(`/api/production/orders?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: [] }) }));
        const productionOrdersPayload = await productionOrdersResponse.json();
        const productionOrders = productionOrdersPayload.success ? productionOrdersPayload.data || [] : [];
        const matchingProductionOrder = productionOrders.find((po: any) => po.salesOrderId === shippingSchedule.salesOrderId);
        productionOrderId = matchingProductionOrder?.productionOrderId || null;
      }

      const [productionOrdersRes, operationsRes, qualityRes] = await Promise.all([
        productionOrderId
          ? api.get(`/api/production/orders/${productionOrderId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }))
          : Promise.resolve({ json: async () => ({ success: false, data: null }) }),
        productionOrderId
          ? api.get(`/api/production/operations?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: [] }) }))
          : Promise.resolve({ json: async () => ({ success: false, data: [] }) }),
        productionOrderId
          ? api.get(`/api/quality/inspections?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: [] }) }))
          : Promise.resolve({ json: async () => ({ success: false, data: [] }) }),
      ]);

      const productionOrderPayload = await productionOrdersRes.json();
      const operationsPayload = await operationsRes.json();
      const qualityPayload = await qualityRes.json();

      const productionOrder = productionOrderPayload.success ? productionOrderPayload.data : null;
      const allOperations = operationsPayload.success ? operationsPayload.data || [] : [];
      const inspectionList = qualityPayload.success ? qualityPayload.data || [] : [];

      if (!shippingSchedule && productionOrder?.salesOrderId) {
        const shippingListResponse = await api.get(`/api/orders/shipping?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: [] }) }));
        const shippingListPayload = await shippingListResponse.json();
        const shippingList = shippingListPayload.success ? shippingListPayload.data || [] : [];
        shippingSchedule = shippingList.find((shipment: any) =>
          shipment.salesOrderId === productionOrder.salesOrderId &&
          String(shipment.bottleIdsShipped || '').split(',').map((id: string) => id.trim()).includes(bottle.bottleId)
        ) || null;
      }

      const operations = allOperations.filter((operation: any) => operation.productionOrderId === productionOrderId);
      const matchingInspection = inspectionList.find((inspection: any) =>
        inspection.productionOrderId === productionOrderId &&
        (!inspection.bottleId || inspection.bottleId === bottle.bottleId)
      ) || inspectionList.find((inspection: any) => inspection.productionOrderId === productionOrderId) || null;

      let salesOrder: any = null;
      let customerOrder: any = null;

      if (productionOrder?.salesOrderId) {
        const salesResponse = await api.get(`/api/orders/sales-orders/${productionOrder.salesOrderId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }));
        const salesPayload = await salesResponse.json();
        salesOrder = salesPayload.success ? salesPayload.data : null;

        if (salesOrder?.customerOrderId) {
          const customerResponse = await api.get(`/api/orders/customer-orders/${salesOrder.customerOrderId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }));
          const customerPayload = await customerResponse.json();
          customerOrder = customerPayload.success ? customerPayload.data : null;
        }
      } else if (shippingSchedule?.salesOrderId) {
        const salesResponse = await api.get(`/api/orders/sales-orders/${shippingSchedule.salesOrderId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }));
        const salesPayload = await salesResponse.json();
        salesOrder = salesPayload.success ? salesPayload.data : null;

        if (salesOrder?.customerOrderId) {
          const customerResponse = await api.get(`/api/orders/customer-orders/${salesOrder.customerOrderId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }));
          const customerPayload = await customerResponse.json();
          customerOrder = customerPayload.success ? customerPayload.data : null;
        }
      }

      setReverseHierarchy({
        productionOrder,
        operations,
        inspection: matchingInspection,
        salesOrder,
        customerOrder,
        shippingSchedule,
      });
    } catch (error) {
      console.error('Failed to load reverse hierarchy:', error);
      setReverseHierarchy(null);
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
        await loadReverseHierarchy(bottle);
      } else {
        message.error(`ID "${bottleId}" not found`);
        setSelectedBottle(null);
        setReverseHierarchy(null);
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
            options={traceabilityOptions.map((id) => ({
              value: id,
              label: id,
            }))}
            onChange={(value) => {
              if (value) {
                handleSearch(value);
              } else {
                setSelectedBottle(null);
                setReverseHierarchy(null);
              }
            }}
            notFoundContent={
              traceabilityOptions.length === 0
                ? 'No shipping traceability IDs found yet.'
                : 'No matching traceability IDs'
            }
          />
        </div>
        {traceabilityOptions.length > 0 && (
          <div className="mt-3 text-sm text-gray-500">
            <p>Available shipping IDs:</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {traceabilityOptions.slice(0, 10).map((id) => (
                <Tag
                  key={id}
                  className="cursor-pointer"
                  onClick={() => handleSearch(id)}
                >
                  {id}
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

          <Card title="Reverse Hierarchy" className="mb-6 bg-gradient-to-br from-blue-50 to-indigo-50">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {reverseHierarchy?.customerOrder && (
                <div className="rounded-xl border border-blue-200 bg-white p-4 shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600">Customer Order</div>
                  <div className="mt-3 text-lg font-semibold text-gray-800">{reverseHierarchy.customerOrder.customerOrderId}</div>
                  <div className="mt-2 text-sm text-gray-600">Product: {reverseHierarchy.customerOrder.productCode}</div>
                  <div className="text-sm text-gray-600">Qty: {reverseHierarchy.customerOrder.quantity}</div>
                  <div className="text-sm text-gray-600">Status: {reverseHierarchy.customerOrder.status}</div>
                </div>
              )}

              {reverseHierarchy?.salesOrder && (
                <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">Sales Order</div>
                  <div className="mt-3 text-lg font-semibold text-gray-800">{reverseHierarchy.salesOrder.salesOrderId}</div>
                  <div className="mt-2 text-sm text-gray-600">Customer Order: {reverseHierarchy.salesOrder.customerOrderId}</div>
                  <div className="text-sm text-gray-600">Product: {reverseHierarchy.salesOrder.productCode}</div>
                  <div className="text-sm text-gray-600">Qty: {reverseHierarchy.salesOrder.quantity}</div>
                  <div className="text-sm text-gray-600">Status: {reverseHierarchy.salesOrder.status}</div>
                </div>
              )}

              {reverseHierarchy?.productionOrder && (
                <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-600">Production Order</div>
                  <div className="mt-3 text-lg font-semibold text-gray-800">{reverseHierarchy.productionOrder.productionOrderId}</div>
                  <div className="mt-2 text-sm text-gray-600">Product: {reverseHierarchy.productionOrder.productCode}</div>
                  <div className="text-sm text-gray-600">Planned Qty: {reverseHierarchy.productionOrder.plannedQty}</div>
                  <div className="text-sm text-gray-600">Produced Qty: {reverseHierarchy.productionOrder.producedQty}</div>
                  <div className="text-sm text-gray-600">Status: {reverseHierarchy.productionOrder.status}</div>
                </div>
              )}

              {reverseHierarchy?.operations?.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm md:col-span-2 xl:col-span-3">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-600">Operations</div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {reverseHierarchy.operations.map((operation: any, index: number) => (
                      <div key={operation.operationId || index} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                        <div className="font-semibold text-gray-800">{operation.operationId}</div>
                        <div className="mt-2 text-sm text-gray-600">Status: {operation.status}</div>
                        <div className="text-sm text-gray-600">Operator: {operation.operatorName || '-'}</div>
                        <div className="text-sm text-gray-600">Actual Cycle Time: {operation.actualCycleTime ? `${operation.actualCycleTime} min` : '-'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reverseHierarchy?.inspection && (
                <div className="rounded-xl border border-red-200 bg-white p-4 shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-600">Inspection</div>
                  <div className="mt-3 text-lg font-semibold text-gray-800">{reverseHierarchy.inspection.qualityId || reverseHierarchy.inspection.qualityInspectionId || 'Inspection record'}</div>
                  <div className="mt-2 text-sm text-gray-600">Result: {reverseHierarchy.inspection.disposition || reverseHierarchy.inspection.inspectionResult || 'Not specified'}</div>
                  <div className="text-sm text-gray-600">Passed: {reverseHierarchy.inspection.passed}</div>
                  <div className="text-sm text-gray-600">Failed: {reverseHierarchy.inspection.failed}</div>
                  <div className="text-sm text-gray-600">Inspector: {reverseHierarchy.inspection.inspector || '-'}</div>
                </div>
              )}

              {reverseHierarchy?.shippingSchedule && (
                <div className="rounded-xl border border-cyan-200 bg-white p-4 shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-600">Shipping</div>
                  <div className="mt-3 text-lg font-semibold text-gray-800">{reverseHierarchy.shippingSchedule.shippingId}</div>
                  <div className="mt-2 text-sm text-gray-600">Status: {reverseHierarchy.shippingSchedule.status}</div>
                  <div className="text-sm text-gray-600">Vehicle: {reverseHierarchy.shippingSchedule.vehicleNumber || '-'}</div>
                  <div className="text-sm text-gray-600">Destination: {reverseHierarchy.shippingSchedule.destination || '-'}</div>
                  <div className="text-sm text-gray-600">Shipped IDs: {reverseHierarchy.shippingSchedule.bottleIdsShipped || '-'}</div>
                </div>
              )}
            </div>

            {!reverseHierarchy && (
              <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">
                No matching upstream hierarchy was found for this traceability ID yet.
              </div>
            )}
          </Card>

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
