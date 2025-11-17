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
    unitOfMeasure: i.unit_of_measure,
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
    productCode: b.product_code,
    materialCode: b.material_code,
    quantityPerUnit: b.quantity_per_unit ? parseFloat(b.quantity_per_unit) : 0,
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
    tactTime: p.tact_time ? parseFloat(p.tact_time) : 0,
    actualCycleTime: p.actual_cycle_time ? parseFloat(p.actual_cycle_time) : undefined,
    productionLine: p.production_line,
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
    inspectionDate: q.inspection_date,
    inspector: q.inspector,
    inspectedQty: q.inspected_qty ? parseInt(q.inspected_qty) : 0,
    passed: q.passed ? parseInt(q.passed) : 0,
    failed: q.failed ? parseInt(q.failed) : 0,
    passRate: q.pass_rate ? parseFloat(q.pass_rate) : 0,
    visualDefects: q.visual_defects ? parseInt(q.visual_defects) : 0,
    dimensionIssues: q.dimension_issues ? parseInt(q.dimension_issues) : 0,
    weightDeviation: q.weight_deviation ? parseFloat(q.weight_deviation) : 0,
    capDefects: q.cap_defects ? parseInt(q.cap_defects) : 0,
    labelIssues: q.label_issues ? parseInt(q.label_issues) : 0,
    otherDefects: q.other_defects ? parseInt(q.other_defects) : 0,
    otherDescription: q.other_description,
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
    status: s.status,
    measuredAt: s.measured_at,
    measuredBy: s.measured_by,
  };
}

export function mapShippingScheduleResponse(s: any) {
  return {
    shippingId: s.shipping_id,
    salesOrderId: s.sales_order_id,
    dispatchDate: s.dispatch_date,
    vehicleNumber: s.vehicle_number,
    driverName: s.driver_name,
    driverContact: s.driver_contact,
    quantity: s.quantity ? parseInt(s.quantity) : 0,
    destination: s.destination,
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
    equipmentName: m.equipment_name,
    maintenanceType: m.maintenance_type,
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
    createdAt: b.created_at,
    productionStation: b.production_station,
    qualityStatus: b.quality_status,
    qualityInspectionId: b.quality_inspection_id,
    shippingStatus: b.shipping_status,
    shippingScheduleId: b.shipping_schedule_id,
    currentLocation: b.current_location,
    lastUpdated: b.last_updated,
  };
}

