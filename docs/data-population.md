# Tenant Data Population System

## Overview

The Tenant Data Population System is a comprehensive data generation tool that populates tenant databases with realistic manufacturing data spanning 6 months. This system generates interconnected data across all modules including orders, production, inventory, quality, shipping, and analytics.

## Features

- **Comprehensive Data Generation**: Creates data for all entities in the system
- **Realistic Relationships**: Maintains proper foreign key relationships and data flows
- **Backdated Data**: Generates 6 months of historical data for analytics
- **Status Distribution**: Creates realistic status distributions across all entities
- **Audit Logging**: Automatically generates audit logs for all operations

## Usage

### Accessing the Feature

1. Navigate to **Super Admin > Tenant Management**
2. Click the **Actions** menu (three dots) for any tenant
3. Select **Populate Tenant Data**

### What Gets Generated

The system generates the following data:

#### Master Data
- **Products**: 8-12 products per tenant
- **Materials**: 15-20 materials per tenant
- **BOM**: 2-4 materials per product
- **Users**: 5 users (admin, operators, viewers)

#### Orders
- **Customer Orders**: 60-80 orders over 6 months
- **Sales Orders**: 50-70 orders (linked to customer orders)
- **Production Orders**: 45-65 orders (linked to sales orders)
- **Material Orders**: 90-130 orders (auto-generated from BOM)

#### Production & Quality
- **Quality Inspections**: 40-60 inspections
- **Operations**: 60-80 operation records
- **OEE Records**: 50-70 records
- **SPC Records**: 100-150 records

#### Shipping & Traceability
- **Shipping Schedules**: 35-50 shipments
- **Bottle Traceability**: 500-800 bottle records

#### Other
- **Maintenance**: 15-25 maintenance records
- **SOP Library**: 10-15 SOPs
- **Audit Logs**: Generated automatically for all operations

## Data Relationships

The system maintains proper relationships:

1. **Customer Order → Sales Order → Production Order → Material Orders**
2. **Production Order → Quality Inspection → Shipping**
3. **Production Order → Operations → OEE → SPC**
4. **Production Order → Bottle Traceability → Quality → Shipping**
5. **BOM: Product → Materials (with quantities)**

## Status Distributions

### Customer Orders
- 60% completed
- 25% submitted
- 10% draft
- 5% cancelled

### Sales Orders
- 55% completed
- 20% released
- 15% approved
- 5% pending
- 5% cancelled

### Production Orders
- 50% completed
- 20% in_progress
- 15% scheduled
- 10% draft
- 5% blocked/cancelled

### Material Orders
- 60% issued
- 25% draft
- 10% shortage
- 5% cancelled

### Quality Inspections
- 70% passed
- 20% conditional_accept
- 10% reject

### Shipping
- 60% delivered
- 25% in_transit
- 10% planned
- 5% pod_received

## Technical Details

### API Endpoint

```
POST /api/setup/populate-tenant-data
```

**Request Body:**
```json
{
  "tenantId": "TNT-001",
  "clearExisting": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Tenant data populated successfully",
  "data": {
    "products": 10,
    "materials": 18,
    "bom": 35,
    "customerOrders": 70,
    "salesOrders": 60,
    "productionOrders": 55,
    "materialOrders": 110,
    "qualityInspections": 50,
    "shippingSchedules": 45,
    "oeeRecords": 60,
    "spcRecords": 120,
    "operations": 70,
    "maintenance": 20,
    "sops": 12,
    "traceability": 650,
    "users": 5,
    "total": 1380
  }
}
```

### Generator Architecture

The system uses a modular generator architecture:

- **BaseGenerator**: Common utilities for all generators
- **TenantDataGenerator**: Main orchestrator
- **Individual Generators**: One per entity type

### Data Generation Strategy

1. **Sequential Generation**: Data is generated in order to maintain relationships
2. **Error Handling**: Each generator handles errors gracefully
3. **Idempotency**: Safe to run multiple times (checks for existing records)
4. **Realistic Values**: Uses random but realistic values within defined ranges

## Best Practices

1. **Run on Test Tenants First**: Test the data generation on a test tenant before using on production
2. **Backup Before Clearing**: If using `clearExisting: true`, ensure you have backups
3. **Monitor Performance**: Large data generation may take several minutes
4. **Verify Relationships**: After generation, verify that relationships are correct

## Troubleshooting

### Common Issues

1. **Timeout Errors**: If generation times out, try generating data in smaller batches
2. **Missing Relationships**: Ensure master data (products, materials) is generated first
3. **Database Connection**: Verify tenant database credentials are correct

### Error Messages

- **"Tenant not found"**: Verify tenant ID is correct
- **"Database not configured"**: Check tenant database configuration
- **"Failed to populate data"**: Check server logs for detailed error messages

## Future Enhancements

- Progress tracking with real-time updates
- Selective data generation (choose which entities to generate)
- Custom date ranges
- Data export/import functionality
- Bulk operations for multiple tenants

