# JWT Security Implementation

## ✅ Protected APIs:

### SAAS-Level (Admin Only):
1. ✅ Tenants GET/POST - super_admin only
2. ✅ Tenants [id] GET/PUT/DELETE - super_admin only
3. ✅ Users GET/POST - super_admin, tenant_admin
4. ✅ Users [id] PUT/DELETE - super_admin, tenant_admin

### Tenant-Level:
5. ✅ Customer Orders GET/POST - Authenticated + Tenant Check
6. ✅ Customer Orders [id] GET/PUT/DELETE - Authenticated + Tenant Check  
7. ✅ Products GET/POST - Authenticated

### Remaining (Using JSON until MySQL connected):
- Sales Orders
- Production Orders
- Material Orders
- Inventory
- Quality Inspections
- OEE, SPC
- Shipping
- Maintenance
- SOP
- Traceability
- BOM
- Delivery Locations

**These use JSON files currently - Will add JWT when tenant MySQL is connected and working**

## How JWT Works:

1. **Login** → Generate JWT token with user info
2. **Frontend** → Stores token in localStorage
3. **Every API call** → Sends "Authorization: Bearer <token>"
4. **API** → Verifies token, checks role, allows/denies

## Testing:

**Without Token:**
```bash
curl http://localhost:3000/api/super-admin/tenants
# Returns 401 Unauthorized
```

**With Token:**
```bash
# Login first, get token
# Then use token in header
curl -H "Authorization: Bearer <token>" http://localhost:3000/api/super-admin/tenants
# Returns data
```

**Frontend automatically handles this via api.get/post/put/delete helpers!**

