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

      const productionOrdersResponse = await api.get(`/api/production/orders?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: [] }) }));
      const productionOrdersPayload = await productionOrdersResponse.json();
      const allProductionOrders = productionOrdersPayload.success ? productionOrdersPayload.data || [] : [];

      let relatedProductionOrders: any[] = [];

      if (shippingSchedule?.salesOrderId) {
        relatedProductionOrders = allProductionOrders.filter((po: any) => po.salesOrderId === shippingSchedule.salesOrderId);
      }

      if (relatedProductionOrders.length === 0 && productionOrderId) {
        const directOrder = allProductionOrders.find((po: any) => po.productionOrderId === productionOrderId);
        if (directOrder) {
          relatedProductionOrders = [directOrder];
        }
      }

      if (relatedProductionOrders.length === 0 && bottle.productionOrderId) {
        const directOrder = allProductionOrders.find((po: any) => po.productionOrderId === bottle.productionOrderId);
        if (directOrder) {
          relatedProductionOrders = [directOrder];
        }
      }

      if (relatedProductionOrders.length === 0 && shippingSchedule?.salesOrderId) {
        const directOrder = allProductionOrders.find((po: any) => po.salesOrderId === shippingSchedule.salesOrderId);
        if (directOrder) {
          relatedProductionOrders = [directOrder];
        }
      }

      if (relatedProductionOrders.length === 0 && productionOrderId) {
        const productionOrderRes = await api.get(`/api/production/orders/${productionOrderId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }));
        const productionOrderPayload = await productionOrderRes.json();
        const productionOrder = productionOrderPayload.success ? productionOrderPayload.data : null;
        if (productionOrder) {
          relatedProductionOrders = [productionOrder];
        }
      }

      const productionOrder = relatedProductionOrders[0] || null;
      const relatedProductionOrderIds = relatedProductionOrders
        .map((po: any) => po.productionOrderId)
        .filter(Boolean);

      const [operationsRes, qualityRes] = await Promise.all([
        api.get(`/api/production/operations?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: [] }) })),
        api.get(`/api/quality/inspections?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: [] }) })),
      ]);

      const operationsPayload = await operationsRes.json();
      const qualityPayload = await qualityRes.json();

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

      const operations = allOperations.filter((operation: any) =>
        relatedProductionOrderIds.includes(operation.productionOrderId) ||
        (productionOrderId && operation.productionOrderId === productionOrderId)
      );

      const matchingInspections = inspectionList.filter((inspection: any) =>
        relatedProductionOrderIds.includes(inspection.productionOrderId) ||
        (productionOrderId && inspection.productionOrderId === productionOrderId)
      );
      const matchingInspection = matchingInspections.find((inspection: any) =>
        (!inspection.bottleId || inspection.bottleId === bottle.bottleId)
      ) || matchingInspections[0] || null;

      let salesOrder: any = null;
      let customerOrder: any = null;
      const salesOrderId = shippingSchedule?.salesOrderId || productionOrder?.salesOrderId || null;

      if (salesOrderId) {
        const salesResponse = await api.get(`/api/orders/sales-orders/${salesOrderId}?tenantId=${tenantId}`).catch(() => ({ json: async () => ({ success: false, data: null }) }));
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
        productionOrders: relatedProductionOrders,
        operations,
        inspection: matchingInspection,
        inspections: matchingInspections,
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
                              // Navigate to Material Requisition page (can be implemented later)
                              message.info(`Material Requisition: ${mo.material_order_id || mo}`);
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
                  message.info('Navigate to Material Requisition to view details');
                }}
              >
                View Material Requisition →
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

              {reverseHierarchy?.productionOrders?.length > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm md:col-span-2 xl:col-span-3">
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-600">Production Orders</div>
                  <div className="mt-4 space-y-4">
                    {reverseHierarchy.productionOrders.map((po: any, index: number) => {
                      const poOperations = (reverseHierarchy.operations || []).filter(
                        (operation: any) => operation.productionOrderId === po.productionOrderId
                      );
                      const poInspections = (reverseHierarchy.inspections || []).filter(
                        (inspection: any) => inspection.productionOrderId === po.productionOrderId
                      );
                      const mainInspection = poInspections[0] || null;

                      return (
                        <div key={po.productionOrderId || index} className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                          <div className="mb-3 border-b border-emerald-200 pb-2">
                            <div className="text-lg font-semibold text-gray-800">{po.productionOrderId}</div>
                            <div className="mt-1 text-sm text-gray-600">
                              Product: {po.productCode || '-'} | Planned: {po.plannedQty ?? '-'} | Produced: {po.producedQty ?? '-'} | Status: {po.status || '-'}
                            </div>
                          </div>

                          <div className="grid gap-4 lg:grid-cols-2">
                            <div>
                              <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-600">Operations</div>
                              {poOperations.length > 0 ? (
                                <div className="space-y-2">
                                  {poOperations.map((operation: any, opIndex: number) => (
                                    <div key={operation.operationId || opIndex} className="rounded-lg border border-gray-200 bg-white p-3">
                                      <div className="font-medium text-gray-800">{operation.operationId}</div>
                                      <div className="mt-1 text-xs text-gray-600">Status: {operation.status || '-'}</div>
                                      <div className="text-xs text-gray-600">Operator: {operation.operatorName || '-'}</div>
                                      <div className="text-xs text-gray-600">Cycle Time: {operation.actualCycleTime ? `${operation.actualCycleTime} min` : '-'}</div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="rounded-lg border border-dashed border-gray-300 bg-white p-3 text-sm text-gray-500">
                                  No operations recorded for this production order yet.
                                </div>
                              )}
                            </div>

                            <div>
                              <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-red-600">Inspection</div>
                              {mainInspection ? (
                                <div className="rounded-lg border border-red-200 bg-white p-3">
                                  <div className="font-medium text-gray-800">{mainInspection.qualityId || mainInspection.qualityInspectionId || 'Inspection record'}</div>
                                  <div className="mt-1 text-xs text-gray-600">Result: {mainInspection.disposition || mainInspection.inspectionResult || 'Not specified'}</div>
                                  <div className="text-xs text-gray-600">Passed: {mainInspection.passed ?? '-'}</div>
                                  <div className="text-xs text-gray-600">Failed: {mainInspection.failed ?? '-'}</div>
                                  <div className="text-xs text-gray-600">Inspector: {mainInspection.inspector || '-'}</div>
                                </div>
                              ) : (
                                <div className="rounded-lg border border-dashed border-gray-300 bg-white p-3 text-sm text-gray-500">
                                  No inspection recorded for this production order yet.
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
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
