# Products / BOM

> **Product master data management through BOM**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Important Changes](#important-changes)
3. [Data Model](#data-model)
4. [API Endpoints](#api-endpoints)
5. [Product-BOM Relationship](#product-bom-relationship)

---

## Overview

**IMPORTANT:** The `products` table has been removed. Products are now managed through the BOM (Bill of Materials) table. Product information (product_code, product_description) is stored in the BOM table.

## Important Changes

### Products Table Removal
- The `products` table no longer exists in the database
- Product information is extracted from the `bom` table
- The products API now returns products from BOM data

### BOM Restrictions
- **Maximum 5 raw materials per product**
- **Allowed materials only:**
  - BTL-EMPTY (Bottle)
  - BALL-GREEN
  - BALL-BLUE
  - BALL-ORANGE
  - CAP-STD (Bottle Cap)
- Stock validation is performed during order creation to ensure all 5 materials are available

### Product Lifecycle

```mermaid
flowchart TD
    CREATE[Create Product<br/>Status: active] --> USE[Use in Orders]
    USE --> LINK_BOM[Link to BOM]
    LINK_BOM --> PRODUCE[Production Orders]
    
    CREATE --> DEACTIVATE{Deactivate?}
    DEACTIVATE -->|Yes| INACTIVE[Status: inactive]
    DEACTIVATE -->|No| USE
    
    style CREATE fill:#e1f5ff
    style USE fill:#fff4e1
    style PRODUCE fill:#e8f5e9
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    PRODUCTS {
        string product_code PK
        string tenant_id FK
        string product_name
        text description
        decimal standard_price
        string status
        timestamp created_at
        timestamp last_updated
    }
    
    BOM {
        string bom_id PK
        string product_code FK
        string material_code FK
        int quantity_per_unit
    }
    
    CUSTOMER_ORDERS {
        string customer_order_id PK
        string product_code FK
    }
    
    SALES_ORDERS {
        string sales_order_id PK
        string product_code FK
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
        string product_code FK
    }
    
    PRODUCTS ||--o{ BOM : has
    PRODUCTS ||--o{ CUSTOMER_ORDERS : used_in
    PRODUCTS ||--o{ SALES_ORDERS : used_in
    PRODUCTS ||--o{ PRODUCTION_ORDERS : produced_in
```

### TypeScript Interface

```typescript
interface Product {
  productCode: string;              // Primary key
  tenantId: string;
  productName: string;
  description?: string;
  standardPrice?: number;
  status: 'active' | 'inactive';
  createdAt: string;
  lastUpdated?: string;
}
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/products` | List all products | ✅ Yes |
| GET | `/api/products/[id]` | Get single product | ✅ Yes |
| POST | `/api/products` | Create new product | ✅ Yes |
| PUT | `/api/products/[id]` | Update product | ✅ Yes |
| DELETE | `/api/products/[id]` | Delete product | ✅ Yes |

### Request/Response Examples

#### POST Create Product
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "productCode": "PROD-001",
  "productName": "Finished Product 1",
  "description": "Product description",
  "standardPrice": 100.00,
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "productCode": "PROD-001",
    "productName": "Finished Product 1",
    "status": "active",
    ...
  },
  "message": "Product created successfully"
}
```

---

## Product-BOM Relationship

### Product to BOM Flow

```mermaid
flowchart LR
    PRODUCT[Product Created] --> BOM_CREATE[Create BOM Items]
    BOM_CREATE --> MATERIALS[Link Materials]
    MATERIALS --> PRODUCTION[Production Orders]
    
    style PRODUCT fill:#e1f5ff
    style BOM_CREATE fill:#fff4e1
    style PRODUCTION fill:#e8f5e9
```

---


