# Products

> **Product master data management**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Data Model](#data-model)
3. [API Endpoints](#api-endpoints)
4. [Product-BOM Relationship](#product-bom-relationship)

---

## Overview

Products represent finished goods that can be manufactured. They are linked to BOM (Bill of Materials) for production planning.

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

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

