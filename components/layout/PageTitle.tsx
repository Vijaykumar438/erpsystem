'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const pathNameMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/orders/customer-orders': 'Customer Orders',
  '/orders/sales-orders': 'Sales Orders',
  '/orders/shipping': 'Shipping Schedule',
  '/production/orders': 'Production Orders',
  '/production/material-orders': 'Material Orders',
  '/production/operations': 'Operations',
  '/inventory/management': 'Inventory Management',
  '/inventory/products': 'Product Master / BOM',
  '/inventory/reorder': 'Reorder Module',
  '/quality/inspection': 'Quality Inspection',
  '/quality/spc': 'SPC Monitoring',
  '/quality/oee': 'OEE Dashboard',
  '/traceability': 'Traceability',
  '/maintenance': 'Maintenance',
  '/sop/library': 'SOP Library',
  '/reports/production': 'Production Report',
  '/reports/quality': 'Quality Report',
  '/reports/inventory': 'Inventory Report',
  '/reports/oee': 'OEE Report',
  '/process-flow': 'Process Flow',
  '/settings': 'Settings',
  '/user-management': 'User Management',
  '/audit-log': 'Audit Log',
  '/super-admin/tenants': 'Tenant Management',
};

export default function PageTitle() {
  const pathname = usePathname();

  useEffect(() => {
    const pageTitle = pathNameMap[pathname] || 'Dashboard';
    document.title = pageTitle === 'Dashboard' 
      ? 'Wondersys ERP' 
      : `${pageTitle} | Wondersys ERP`;
  }, [pathname]);

  return null;
}

