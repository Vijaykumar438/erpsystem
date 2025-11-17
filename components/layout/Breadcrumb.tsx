'use client';

import { usePathname } from 'next/navigation';
import { Breadcrumb as AntBreadcrumb } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import Link from 'next/link';

export default function Breadcrumb() {
  const pathname = usePathname();

  // Map of paths to readable names
  const pathNameMap: Record<string, string> = {
    dashboard: 'Dashboard',
    orders: 'Orders',
    'customer-orders': 'Customer Orders',
    'sales-orders': 'Sales Orders',
    shipping: 'Shipping Schedule',
    production: 'Production',
    'material-orders': 'Material Orders',
    operations: 'Operations',
    inventory: 'Inventory',
    management: 'Management',
    products: 'Product Master / BOM',
    reorder: 'Reorder Module',
    quality: 'Quality',
    inspection: 'Quality Inspection',
    spc: 'SPC Monitoring',
    oee: 'OEE Dashboard',
    traceability: 'Traceability',
    maintenance: 'Maintenance',
    sop: 'SOP',
    library: 'Library',
    reports: 'Reports',
    'process-flow': 'Process Flow',
    settings: 'Settings',
    'user-management': 'User Management',
    'audit-log': 'Audit Log',
    'super-admin': 'Super Admin',
    tenants: 'Tenant Management',
  };

  const generateBreadcrumbs = () => {
    const paths = pathname.split('/').filter((path) => path);
    
    const breadcrumbItems = [
      {
        title: (
          <Link href="/dashboard" className="flex items-center gap-1">
            <HomeOutlined />
            <span>Home</span>
          </Link>
        ),
      },
    ];

    let currentPath = '';
    paths.forEach((path, index) => {
      currentPath += `/${path}`;
      const isLast = index === paths.length - 1;
      const title = pathNameMap[path] || path;

      breadcrumbItems.push({
        title: isLast ? (
          <span>{title}</span>
        ) : (
          <Link href={currentPath}>{title}</Link>
        ),
      });
    });

    return breadcrumbItems;
  };

  return (
    <div className="bg-white px-6 py-3 border-b border-gray-200">
      <AntBreadcrumb items={generateBreadcrumbs()} />
    </div>
  );
}

