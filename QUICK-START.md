# 🚀 Wondersys ERP - Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

## Installation & Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
```
http://localhost:3000
```

## Login Credentials

### Super Admin
- **Email:** `superadmin@wondersys.com`
- **Password:** `Wonder@123`
- **OTP:** `123456`
- **Access:** All tenants, all modules

### Tenant Admin (AcmePlastics)
- **Email:** `admin@acmeplastics.com`
- **Password:** `Acme@123`
- **OTP:** `123456`
- **Access:** Full access within AcmePlastics tenant

### Operator
- **Email:** `operator1@acmeplastics.com`
- **Password:** `Oper@123`
- **OTP:** `123456`
- **Access:** Create/edit orders, production, quality

### Viewer
- **Email:** `viewer@acmeplastics.com`
- **Password:** `View@123`
- **OTP:** `123456`
- **Access:** Read-only access

## What to Try First

### 1. Login & Navigation
- Login with any credential above
- Explore the sidebar menu
- Navigate through different modules

### 2. Super Admin Features
- Login as super admin
- Go to "Tenant Management"
- Create a new tenant
- Manage users

### 3. Customer Orders (Full CRUD)
- Go to Orders → Customer Orders
- Click "+ New Order"
- Fill in the form:
  - Customer Name: "Test Customer"
  - Select dates
  - Enter delivery location
  - Select a product
  - Enter quantity (e.g., 100)
  - Price will auto-populate
  - Watch total calculate automatically
- Click "Create Order"
- View the order in the table
- Edit or delete the order

### 4. Dashboard
- View KPI cards
- See system overview

## Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Project Structure

```
app/
├── (auth)/login/          # Login page
├── (dashboard)/           # All dashboard pages
│   ├── dashboard/         # Main dashboard
│   ├── orders/            # Order management
│   ├── production/        # Production modules
│   ├── inventory/         # Inventory modules
│   ├── quality/           # Quality modules
│   └── super-admin/       # Super admin modules
├── api/                   # API routes
└── layout.tsx             # Root layout

components/
└── layout/                # Header, Sidebar, Breadcrumb

lib/
├── data/                  # Demo data (JSON)
├── store/                 # Zustand stores
├── types/                 # TypeScript types
└── utils/                 # Utility functions
```

## Key Features

### ✅ Fully Implemented
- Authentication with OTP
- Session management
- Role-based access control
- Tenant management (CRUD)
- Customer orders (CRUD)
- Dashboard with KPIs
- Navigation system

### 📋 Structure Created (Ready for Enhancement)
- Sales Orders
- Production Orders
- Material Orders
- Inventory Management
- Quality Inspection
- SPC Monitoring
- OEE Dashboard
- Traceability
- Shipping
- Maintenance
- SOP Library
- Reports
- Process Flow Visualizer

## Demo Data

The application comes with pre-configured demo data:
- 2 Tenants
- 7 Users (various roles)
- 4 Products
- 5 Customer Orders

All data is stored in `lib/data/` as JSON files.

## Customization

### Add New Product
Edit `lib/data/products.json`:
```json
{
  "productCode": "BOTTLE-RED-500ML",
  "productName": "Red Bottle 500ml",
  "description": "500ml red colored bottle with cap",
  "standardPrice": 15.00,
  "status": "active",
  "createdAt": "2024-11-17T00:00:00Z"
}
```

### Add New User
Edit `lib/data/users.json`:
```json
{
  "userId": "USR-008",
  "tenantId": "TNT-001",
  "fullName": "New User",
  "email": "newuser@acmeplastics.com",
  "password": "Password@123",
  "role": "operator",
  "status": "active",
  "createdAt": "2024-11-17T00:00:00Z"
}
```

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, run:
```bash
npm run dev -- -p 3001
```

### Build Errors
```bash
# Clean and reinstall
rm -rf node_modules .next
npm install
npm run build
```

### OTP Not Working
Make sure you're using the demo OTP: `123456`

## Next Steps

1. **Explore the Application**
   - Test all login credentials
   - Navigate through all modules
   - Create, edit, and delete customer orders
   - Manage tenants as super admin

2. **Enhance Modules**
   - Pick any placeholder module
   - Follow the Customer Orders pattern
   - Implement full CRUD functionality
   - Add corresponding API routes

3. **Deploy to Vercel**
   - Push to GitHub
   - Import to Vercel
   - Deploy automatically

## Support

For questions or issues:
- Check the comprehensive PRD files in the root directory
- Review the IMPLEMENTATION-STATUS.md file
- Examine the Customer Orders implementation as a reference

## Resources

- **Ant Design:** https://ant.design/components/overview/
- **Next.js:** https://nextjs.org/docs
- **Recharts:** https://recharts.org/
- **Zustand:** https://docs.pmnd.rs/zustand

---

**Happy Building! 🏭✨**

