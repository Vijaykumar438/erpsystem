/**
 * Utility functions to map database snake_case responses to frontend camelCase
 */

export function mapProductResponse(p: any) {
  return {
    productCode: p.product_code,
    productName: p.product_name,
    description: p.description,
    standardPrice: p.standard_price ? parseFloat(p.standard_price) : undefined,
    status: p.status,
    createdAt: p.created_at,
    lastUpdated: p.last_updated,
  };
}

export function mapCustomerOrderResponse(o: any) {
  return {
    customerOrderId: o.customer_order_id,
    customerName: o.customer_name,
    orderDate: o.order_date,
    deliveryDate: o.delivery_date,
    deliveryLocation: o.delivery_location,
    productCode: o.product_code,
    quantity: o.quantity ? parseInt(o.quantity) : 0,
    price: o.price ? parseFloat(o.price) : 0,
    tax: o.tax ? parseFloat(o.tax) : 0,
    total: o.total ? parseFloat(o.total) : 0,
    paymentTerms: o.payment_terms,
    internalNotes: o.internal_notes,
    status: o.status,
    createdBy: o.created_by,
    createdAt: o.created_at,
    lastUpdated: o.last_updated,
  };
}

export function mapInventoryResponse(i: any) {
  return {
    materialCode: i.material_code,
    materialDescription: i.material_description,
    category: i.category,
    availableQty: i.available_qty ? parseInt(i.available_qty) : 0,
    reorderLevel: i.reorder_level ? parseInt(i.reorder_level) : 0,
    maxStockLevel: i.max_stock_level ? parseInt(i.max_stock_level) : undefined,
    unitOfMeasure: i.unit_of_measure,
    consumptionRate: i.consumption_rate ? parseFloat(i.consumption_rate) : undefined,
    lowStockFlag: i.low_stock_flag === 1 || i.low_stock_flag === true,
    shortageQty: i.shortage_qty ? parseInt(i.shortage_qty) : 0,
    suggestedOrderQty: i.suggested_order_qty ? parseInt(i.suggested_order_qty) : undefined,
    supplierName: i.supplier_name,
    leadTimeDays: i.lead_time_days ? parseInt(i.lead_time_days) : undefined,
    costPerUnit: i.cost_per_unit ? parseFloat(i.cost_per_unit) : undefined,
    lastUpdated: i.last_updated,
    updatedBy: i.updated_by,
  };
}

export function mapBOMResponse(b: any) {
  return {
    bomId: b.bom_id ? parseInt(b.bom_id) : b.bom_id,
    recipeId: b.recipe_id,
    productCode: b.product_code,
    productDescription: b.product_description,
    materialCode: b.material_code,
    componentDescription: b.component_description,
    quantityPerUnit: b.quantity_per_unit ? parseFloat(b.quantity_per_unit) : 0,
    effectiveDate: b.effective_date,
    expiryDate: b.expiry_date,
    isActive: b.is_active === 1 || b.is_active === true,
    createdBy: b.created_by,
    totalComponents: b.total_components ? parseInt(b.total_components) : undefined,
    createdAt: b.created_at,
  };
}

export function mapSalesOrderResponse(s: any) {
  return {
    salesOrderId: s.sales_order_id,
    customerOrderId: s.customer_order_id,
    productCode: s.product_code,
    productDescription: s.product_description,
    quantity: s.quantity ? parseInt(s.quantity) : 0,
    manufacturingPlant: s.manufacturing_plant,
    dueDate: s.due_date,
    transportMode: s.transport_mode,
    priority: s.priority,
    productionNotes: s.production_notes,
    status: s.status,
    approvedBy: s.approved_by,
    approvalDate: s.approval_date,
    createdBy: s.created_by,
    createdAt: s.created_at,
    lastUpdated: s.last_updated,
  };
}

export function mapProductionOrderResponse(p: any) {
  return {
    productionOrderId: p.production_order_id,
    salesOrderId: p.sales_order_id,
    productCode: p.product_code,
    plannedQty: p.planned_qty ? parseInt(p.planned_qty) : 0,
    producedQty: p.produced_qty ? parseInt(p.produced_qty) : 0,
    goodCount: p.good_count ? parseInt(p.good_count) : 0,
    rejectCount: p.reject_count ? parseInt(p.reject_count) : 0,
    startDate: p.start_date,
    endDate: p.end_date,
    tactTime: p.tact_time ? parseFloat(p.tact_time) : 0, // in minutes
    actualCycleTime: p.actual_cycle_time ? parseFloat(p.actual_cycle_time) : undefined, // in minutes
    priority: p.priority,
    notes: p.notes,
    status: p.status,
    shiftId: p.shift_id,
    operatorName: p.operator_name,
    createdBy: p.created_by,
    createdAt: p.created_at,
    lastUpdated: p.last_updated,
  };
}

export function mapMaterialOrderResponse(m: any) {
  return {
    materialOrderId: m.material_order_id,
    productionOrderId: m.production_order_id,
    materialCode: m.material_code,
    materialName: m.material_name,
    materialDescription: m.material_description,
    unitOfMeasure: m.unit_of_measure,
    quantityRequired: m.quantity_required ? parseInt(m.quantity_required) : 0,
    quantityIssued: m.quantity_issued ? parseInt(m.quantity_issued) : 0,
    shortageFlag: m.shortage_flag === 1 || m.shortage_flag === true,
    issueDate: m.issue_date,
    issuedBy: m.issued_by,
    status: m.status,
    createdBy: m.created_by,
    createdAt: m.created_at,
    lastUpdated: m.last_updated,
  };
}

export function mapQualityInspectionResponse(q: any) {
  return {
    qualityId: q.quality_id,
    productionOrderId: q.production_order_id,
    bottleId: q.bottle_id,
    inspectionDate: q.inspection_date,
    inspector: q.inspector,
    inspectedQty: q.inspected_qty ? parseInt(q.inspected_qty) : 0,
    passed: q.passed ? parseInt(q.passed) : 0,
    failed: q.failed ? parseInt(q.failed) : 0,
    passRate: q.pass_rate ? parseFloat(q.pass_rate) : 0,
    capTightness: q.cap_tightness,
    ballCount: q.ball_count ? parseInt(q.ball_count) : undefined,
    ballColorMatch: q.ball_color_match === 1 || q.ball_color_match === true,
    leakTest: q.leak_test,
    visualDefects: q.visual_defects ? parseInt(q.visual_defects) : 0,
    visualDefectsText: q.visual_defects_text,
    dimensionIssues: q.dimension_issues ? parseInt(q.dimension_issues) : 0,
    weightDeviation: q.weight_deviation ? parseInt(q.weight_deviation) : 0,
    capDefects: q.cap_defects ? parseInt(q.cap_defects) : 0,
    ballPresenceDefects: q.ball_presence_defects ? parseInt(q.ball_presence_defects) : 0,
    ballAndCapDefects: q.ball_and_cap_defects ? parseInt(q.ball_and_cap_defects) : 0,
    labelIssues: q.label_issues ? parseInt(q.label_issues) : 0,
    otherDefects: q.other_defects ? parseInt(q.other_defects) : 0,
    otherDescription: q.other_description,
    inspectionResult: q.inspection_result,
    rejectionReason: q.rejection_reason,
    approvedForShipping: q.approved_for_shipping === 1 || q.approved_for_shipping === true,
    remarks: q.remarks,
    disposition: q.disposition,
    status: q.status,
    createdBy: q.created_by,
    createdAt: q.created_at,
  };
}

export function mapOEEResponse(o: any) {
  return {
    oeeId: o.oee_id,
    productionOrderId: o.production_order_id,
    shiftId: o.shift_id,
    calculationDate: o.calculation_date,
    plannedProductionTime: o.planned_production_time ? parseInt(o.planned_production_time) : 0,
    downtime: o.downtime ? parseInt(o.downtime) : 0,
    operatingTime: o.operating_time ? parseInt(o.operating_time) : 0,
    availability: o.availability ? parseFloat(o.availability) : 0,
    idealCycleTime: o.ideal_cycle_time ? parseFloat(o.ideal_cycle_time) : 0,
    actualCycleTime: o.actual_cycle_time ? parseFloat(o.actual_cycle_time) : 0,
    performance: o.performance ? parseFloat(o.performance) : 0,
    goodUnits: o.good_units ? parseInt(o.good_units) : 0,
    totalUnits: o.total_units ? parseInt(o.total_units) : 0,
    quality: o.quality ? parseFloat(o.quality) : 0,
    oeeValue: o.oee_value ? parseFloat(o.oee_value) : 0,
    createdAt: o.created_at,
  };
}

export function mapSPCResponse(s: any) {
  return {
    spcId: s.spc_id,
    productionOrderId: s.production_order_id,
    parameterId: s.parameter_id,
    parameterName: s.parameter_name,
    targetValue: s.target_value ? parseFloat(s.target_value) : 0,
    ucl: s.ucl ? parseFloat(s.ucl) : 0,
    lcl: s.lcl ? parseFloat(s.lcl) : 0,
    recordedValue: s.recorded_value ? parseFloat(s.recorded_value) : 0,
    outOfControl: s.out_of_control === 1 || s.out_of_control === true,
    controlChartType: s.control_chart_type,
    status: s.status,
    measuredAt: s.measured_at,
    measuredBy: s.measured_by,
  };
}

export function mapShippingScheduleResponse(s: any) {
  return {
    shippingId: s.shipping_id,
    salesOrderId: s.sales_order_id,
    customerOrderId: s.customer_order_id || undefined,
    productCode: s.product_code,
    dispatchDate: s.dispatch_date,
    expectedDeliveryDate: s.expected_delivery_date,
    vehicleNumber: s.vehicle_number,
    driverName: s.driver_name,
    driverContact: s.driver_contact,
    quantity: s.quantity ? parseInt(s.quantity) : 0,
    destination: s.destination,
    bottleIdsShipped: s.bottle_ids_shipped,
    shippingNotes: s.shipping_notes,
    status: s.status,
    createdBy: s.created_by,
    createdAt: s.created_at,
    dispatchedAt: s.dispatched_at,
    deliveredAt: s.delivered_at,
  };
}

export function mapMaintenanceResponse(m: any) {
  return {
    maintenanceId: m.maintenance_id,
    equipmentId: m.equipment_id,
    equipmentName: m.equipment_name,
    maintenanceType: m.maintenance_type,
    plannedStartDate: m.planned_start_date,
    plannedEndDate: m.planned_end_date,
    actualStartDate: m.actual_start_date,
    actualEndDate: m.actual_end_date,
    startDate: m.start_date,
    endDate: m.end_date,
    estimatedDuration: m.estimated_duration ? parseInt(m.estimated_duration) : undefined,
    description: m.description,
    assignedTechnician: m.assigned_technician,
    status: m.status,
    createdBy: m.created_by,
    createdAt: m.created_at,
    completedAt: m.completed_at,
  };
}

export function mapSOPResponse(s: any) {
  return {
    sopId: s.sop_id,
    sopCode: s.sop_code,
    title: s.title,
    category: s.category,
    linkedEntity: s.linked_entity,
    version: s.version,
    fileName: s.file_name,
    filePath: s.file_path,
    fileSize: s.file_size ? parseInt(s.file_size) : undefined,
    description: s.description,
    status: s.status,
    uploadedBy: s.uploaded_by,
    uploadedAt: s.uploaded_at,
    lastUpdated: s.last_updated,
  };
}

export function mapBottleTraceabilityResponse(b: any) {
  return {
    bottleId: b.bottle_id,
    productionOrderId: b.production_order_id,
    productCode: b.product_code,
    materialsUsed: b.materials_used,
    productionDate: b.production_date,
    shiftId: b.shift_id,
    operatorName: b.operator_name,
    productionStation: b.production_station,
    qualityStatus: b.quality_status,
    qualityInspectionId: b.quality_inspection_id,
    shippingStatus: b.shipping_status,
    shippingScheduleId: b.shipping_schedule_id,
    shipmentDate: b.shipment_date,
    traceabilityStatus: b.traceability_status,
    currentLocation: b.current_location,
    createdAt: b.created_at,
    lastUpdated: b.last_updated,
  };
}

export function mapOperationResponse(o: any) {
  return {
    operationId: o.operation_id,
    productionOrderId: o.production_order_id,
    operatorName: o.operator_name,
    startTime: o.start_time,
    endTime: o.end_time,
    plannedCycleTime: o.planned_cycle_time ? parseFloat(o.planned_cycle_time) : undefined, // in minutes
    actualCycleTime: o.actual_cycle_time ? parseFloat(o.actual_cycle_time) : undefined, // in minutes
    status: o.status,
    downtimeMinutes: o.downtime_minutes ? parseInt(o.downtime_minutes) : undefined,
    // SCADA tag columns
    s1BtlOut: o.s1_btl_out != null ? parseInt(o.s1_btl_out) : undefined,
    s1BtlId: o.s1_btl_id || undefined,
    s2BtlId: o.s2_btl_id || undefined,
    s3BtlId: o.s3_btl_id || undefined,
    s4BtlId: o.s4_btl_id || undefined,
    s3CapsConsumed: o.s3_caps_consumed != null ? parseInt(o.s3_caps_consumed) : undefined,
    s5BtlStoredCnt: o.s5_btl_stored_cnt != null ? parseInt(o.s5_btl_stored_cnt) : undefined,
    s2PillInBtls: o.s2_pill_in_btls != null ? parseInt(o.s2_pill_in_btls) : undefined,
    s2PillInMashop: o.s2_pill_in_mashop != null ? parseInt(o.s2_pill_in_mashop) : undefined,
    s1BtlProcessedCnt: o.s1_btl_processed_cnt != null ? parseInt(o.s1_btl_processed_cnt) : undefined,
    s2BtlProcessedCnt: o.s2_btl_processed_cnt != null ? parseInt(o.s2_btl_processed_cnt) : undefined,
    s3BtlProcessedCnt: o.s3_btl_processed_cnt != null ? parseInt(o.s3_btl_processed_cnt) : undefined,
    s4BtlProcessedCnt: o.s4_btl_processed_cnt != null ? parseInt(o.s4_btl_processed_cnt) : undefined,
    s5BtlProcessedCnt: o.s5_btl_processed_cnt != null ? parseInt(o.s5_btl_processed_cnt) : undefined,
    s6BtlProcessedCnt: o.s6_btl_processed_cnt != null ? parseInt(o.s6_btl_processed_cnt) : undefined,
    createdAt: o.created_at,
  };
}

export function mapSCADADataResponse(s: any) {
  return {
    tagName: s.tag_name,
    productionOrderId: s.production_order_id,
    stationId: s.station_id,
    tagValue: s.tag_value != null ? parseFloat(s.tag_value) : undefined,
    timestamp: s.timestamp,
    dataType: s.data_type,
  };
}

export function mapDashboardResponse(d: any) {
  return {
    dashboardId: d.dashboard_id,
    userId: d.user_id,
    totalOrders: d.total_orders ? parseInt(d.total_orders) : 0,
    ordersInProgress: d.orders_in_progress ? parseInt(d.orders_in_progress) : 0,
    ordersCompleted: d.orders_completed ? parseInt(d.orders_completed) : 0,
    productionTarget: d.production_target ? parseInt(d.production_target) : 0,
    productionActual: d.production_actual ? parseInt(d.production_actual) : 0,
    rejectionRate: d.rejection_rate ? parseFloat(d.rejection_rate) : 0,
    inventoryAlerts: d.inventory_alerts ? parseInt(d.inventory_alerts) : 0,
    oeeLive: d.oee_live ? parseFloat(d.oee_live) : 0,
    shiftStatus: d.shift_status,
    lastRefresh: d.last_refresh,
  };
}

