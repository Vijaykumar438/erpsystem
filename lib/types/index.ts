// User Roles
export type UserRole = 'super_admin' | 'tenant_admin' | 'operator' | 'viewer';

// Status Types
export type Status = 'active' | 'inactive' | 'suspended';
export type OrderStatus = 'draft' | 'submitted' | 'approved' | 'in_production' | 'completed' | 'cancelled';
export type ProductionStatus = 'draft' | 'scheduled' | 'in_progress' | 'quality_check' | 'completed' | 'cancelled';
export type ShippingStatus = 'draft' | 'planned' | 'in_transit' | 'delivered' | 'pod_received';

// Tenant
export interface Tenant {
  tenantId: string;
  tenantName: string;
  email: string;
  contactPerson?: string;
  phone?: string;
  mfaPin?: string;
  dbHost?: string;
  dbName?: string;
  dbUsername?: string;
  dbPassword?: string;
  dbPort?: number;
  status: Status;
  logoUrl?: string;
  createdAt: string;
  createdBy?: string;
  lastUpdated?: string;
}

// User
export interface User {
  userId: string;
  tenantId?: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  mfaPin?: string;
  status: Status;
  createdAt: string;
  lastLogin?: string;
}

// Product Master - DEPRECATED: Products table removed, product info managed through BOM
// Keeping interface for backward compatibility during migration
export interface Product {
  productCode: string;
  productName: string;
  description?: string;
  standardPrice?: number;
  status: Status;
  createdAt: string;
  lastUpdated?: string;
}

// BOM
export interface BOM {
  bomId: number;
  recipeId?: string;
  productCode: string;
  productDescription?: string;
  materialCode: string;
  componentDescription?: string;
  quantityPerUnit: number;
  effectiveDate?: string;
  expiryDate?: string;
  isActive?: boolean;
  createdBy?: string;
  totalComponents?: number;
  createdAt: string;
}

// Customer Order
export interface CustomerOrder {
  customerOrderId: string;
  customerName: string;
  orderDate: string;
  deliveryDate: string;
  deliveryLocation: string;
  productCode: string;
  quantity: number;
  price: number;
  tax: number;
  total: number;
  paymentTerms: string;
  internalNotes?: string;
  status: OrderStatus;
  createdBy: string;
  createdAt: string;
  lastUpdated?: string;
}

// Sales Order
export interface SalesOrder {
  salesOrderId: string;
  customerOrderId: string;
  productCode: string;
  productDescription?: string;
  quantity: number;
  manufacturingPlant: string;
  dueDate: string;
  transportMode: string;
  priority: 'low' | 'normal' | 'high';
  productionNotes?: string;
  status: string;
  approvedBy?: string;
  approvalDate?: string;
  createdBy: string;
  createdAt: string;
  lastUpdated?: string;
}

// Production Order
export interface ProductionOrder {
  productionOrderId: string;
  salesOrderId: string;
  productCode: string;
  plannedQty: number;
  producedQty: number;
  goodCount: number;
  rejectCount: number;
  startDate: string;
  endDate: string;
  tactTime: number; // in minutes
  actualCycleTime?: number; // in minutes
  priority: 'low' | 'normal' | 'high';
  notes?: string;
  status: ProductionStatus;
  shiftId?: string;
  operatorName?: string;
  createdBy: string;
  createdAt: string;
  lastUpdated?: string;
}

// Material Order
export interface MaterialOrder {
  materialOrderId: string;
  productionOrderId: string;
  materialCode: string;
  materialName?: string;
  materialDescription?: string;
  unitOfMeasure?: string;
  quantityRequired: number;
  quantityIssued: number;
  shortageFlag?: boolean;
  issueDate?: string;
  issuedBy?: string;
  status: string;
  createdBy: string;
  createdAt: string;
  lastUpdated?: string;
}

// Inventory
export interface Inventory {
  materialCode: string;
  materialDescription: string;
  category: string;
  availableQty: number;
  reorderLevel: number;
  maxStockLevel?: number;
  unitOfMeasure: string;
  consumptionRate?: number;
  lowStockFlag?: boolean;
  shortageQty?: number;
  suggestedOrderQty?: number;
  supplierName?: string;
  leadTimeDays?: number;
  costPerUnit?: number;
  lastUpdated: string;
  updatedBy?: string;
}

// Quality Inspection
export interface Quality {
  qualityId: string;
  productionOrderId: string;
  bottleId?: string;
  inspectionDate: string;
  inspector: string;
  inspectedQty: number;
  passed: number;
  failed: number;
  passRate: number;
  capTightness?: string;
  ballCount?: number;
  ballColorMatch?: boolean;
  leakTest?: string;
  visualDefects: number;
  visualDefectsText?: string;
  dimensionIssues: number;
  weightDeviation: number;
  capDefects: number;
  labelIssues: number;
  otherDefects: number;
  otherDescription?: string;
  inspectionResult?: string;
  rejectionReason?: string;
  approvedForShipping?: boolean;
  remarks?: string;
  disposition: 'accept' | 'conditional_accept' | 'reject';
  status: string;
  createdBy: string;
  createdAt: string;
}

// OEE
export interface OEE {
  oeeId: string;
  productionOrderId: string;
  shiftId?: string;
  calculationDate: string;
  plannedProductionTime: number; // minutes
  downtime: number; // minutes
  operatingTime: number; // minutes
  availability: number;
  idealCycleTime: number;
  actualCycleTime: number;
  performance: number;
  goodUnits: number;
  totalUnits: number;
  quality: number;
  oeeValue: number;
  createdAt: string;
}

// SPC
export interface SPC {
  spcId: string;
  productionOrderId: string;
  parameterId: string;
  parameterName: string;
  targetValue: number;
  ucl: number;
  lcl: number;
  recordedValue: number;
  outOfControl?: boolean;
  controlChartType?: string;
  status: 'ok' | 'warning' | 'out_of_control';
  measuredAt: string;
  measuredBy?: string;
}

// Bottle Traceability
export interface BottleTraceability {
  bottleId: string;
  productionOrderId: string;
  productCode: string;
  materialsUsed?: string; // JSON string of Material Order IDs
  productionDate?: string;
  shiftId?: string;
  operatorName?: string;
  productionStation?: string;
  qualityStatus: 'pending' | 'passed' | 'failed';
  qualityInspectionId?: string;
  shippingStatus: 'pending' | 'shipped' | 'delivered';
  shippingScheduleId?: string;
  shipmentDate?: string;
  traceabilityStatus?: string;
  currentLocation?: string;
  createdAt: string;
  lastUpdated?: string;
}

// Shipping Schedule
export interface ShippingSchedule {
  shippingId: string;
  salesOrderId: string;
  customerOrderId?: string;
  productCode?: string;
  dispatchDate: string;
  expectedDeliveryDate?: string;
  vehicleNumber: string;
  driverName?: string;
  driverContact?: string;
  quantity: number;
  destination: string;
  bottleIdsShipped?: string; // JSON string or comma-separated
  shippingNotes?: string;
  status: ShippingStatus;
  createdBy: string;
  createdAt: string;
  dispatchedAt?: string;
  deliveredAt?: string;
}

// Operation
// Note: stationId removed - production flows through all 6 stations sequentially
// SCADA tags are snapshotted into these columns when operation completes
export interface Operation {
  operationId: string;
  productionOrderId?: string;
  operatorName?: string;
  startTime?: string;
  endTime?: string;
  plannedCycleTime?: number; // in minutes (decimal, e.g., 1.5 = 1 min 30 sec)
  actualCycleTime?: number; // in minutes (decimal, e.g., 1.5 = 1 min 30 sec)
  status?: string;
  downtimeMinutes?: number;
  // SCADA tag columns (frozen on operation complete)
  s1BtlOut?: number;
  s1BtlId?: string;
  s2BtlId?: string;
  s3BtlId?: string;
  s4BtlId?: string;
  s3CapsConsumed?: number;
  s5BtlStoredCnt?: number;
  s2PillInBtls?: number;
  s2PillInMashop?: number;
  s1BtlProcessedCnt?: number;
  s2BtlProcessedCnt?: number;
  s3BtlProcessedCnt?: number;
  s4BtlProcessedCnt?: number;
  s5BtlProcessedCnt?: number;
  s6BtlProcessedCnt?: number;
  // Live SCADA data (only present for in_progress operations, not persisted)
  scadaLive?: Record<string, any>;
  createdAt: string;
}

// SCADA Data (Real-time production data from SCADA system)
export interface SCADAData {
  tagName: string;
  productionOrderId?: string;
  stationId?: string;
  tagValue?: number;
  timestamp?: string;
  dataType?: string;
}

// Dashboard (KPI and dashboard configuration storage)
export interface Dashboard {
  dashboardId: string;
  userId?: string;
  totalOrders?: number;
  ordersInProgress?: number;
  ordersCompleted?: number;
  productionTarget?: number;
  productionActual?: number;
  rejectionRate?: number;
  inventoryAlerts?: number;
  oeeLive?: number;
  shiftStatus?: string;
  lastRefresh?: string;
}

// Maintenance
export interface Maintenance {
  maintenanceId: string;
  equipmentId?: string;
  equipmentName: string;
  maintenanceType: 'preventive' | 'corrective' | 'predictive';
  plannedStartDate?: string;
  plannedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;
  startDate: string;
  endDate: string;
  estimatedDuration?: number; // minutes
  description?: string;
  assignedTechnician?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  createdBy: string;
  createdAt: string;
  completedAt?: string;
}

// SOP Library
export interface SOP {
  sopId: string;
  sopCode: string;
  title: string;
  category: 'station_operation' | 'product' | 'general' | 'maintenance';
  linkedEntity?: string;
  version: string;
  fileName: string;
  filePath: string;
  fileSize?: number;
  description?: string;
  status: Status;
  uploadedBy: string;
  uploadedAt: string;
  lastUpdated?: string;
}

// Audit Log
export interface AuditLog {
  auditId: number;
  tenantId?: string;
  userEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValue?: string;
  newValue?: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  requiresOtp: boolean;
  message?: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  tenantId?: string;
  tenantName?: string;
}

export interface Session {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

