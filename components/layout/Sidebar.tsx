'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Layout, Menu } from 'antd';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  CarOutlined,
  ToolOutlined,
  InboxOutlined,
  AppstoreOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  LineChartOutlined,
  DashboardFilled,
  SearchOutlined,
  SettingOutlined,
  BookOutlined,
  BarChartOutlined,
  ApartmentOutlined,
  FileTextOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/lib/store/authStore';

const { Sider } = Layout;

type MenuItem = Required<MenuProps>['items'][number];

// Callback to notify layout of collapse state changes
let collapseCallback: ((collapsed: boolean) => void) | null = null;

export const setCollapseCallback = (callback: ((collapsed: boolean) => void) | null) => {
  collapseCallback = callback;
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  
  // Notify layout when collapsed state changes (including initial state)
  useEffect(() => {
    if (collapseCallback) {
      collapseCallback(collapsed);
    }
  }, [collapsed]);
  
  // Notify layout of initial state on mount
  useEffect(() => {
    if (collapseCallback) {
      collapseCallback(collapsed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const role = session?.user?.role;

  const getMenuItems = (): MenuItem[] => {
    const items: MenuItem[] = [
      {
        key: '/dashboard',
        icon: <DashboardOutlined />,
        label: 'Dashboard',
      },
      {
        key: 'orders',
        icon: <ShoppingCartOutlined />,
        label: 'Orders',
        children: [
          {
            key: '/orders/customer-orders',
            label: 'Customer Orders',
          },
          {
            key: '/orders/sales-orders',
            label: 'Sales Orders',
          },
          {
            key: '/orders/shipping',
            label: 'Shipping Schedule',
          },
        ],
      },
      {
        key: 'production',
        icon: <ToolOutlined />,
        label: 'Production',
        children: [
          {
            key: '/production/orders',
            label: 'Production Orders',
          },
          {
            key: '/production/material-orders',
            label: 'Material Requisition',
          },
          {
            key: '/production/operations',
            label: 'Operations',
          },
        ],
      },
      {
        key: 'inventory',
        icon: <InboxOutlined />,
        label: 'Inventory',
        children: [
          {
            key: '/inventory/management',
            label: 'Inventory Management',
          },
          {
            key: '/inventory/products',
            label: 'Product Master / BOM',
          },
          {
            key: '/inventory/reorder',
            label: 'Reorder Module',
          },
        ],
      },
      {
        key: 'quality',
        icon: <CheckCircleOutlined />,
        label: 'Quality',
        children: [
          {
            key: '/quality/inspection',
            label: 'Quality Inspection',
          },
          {
            key: '/quality/oee',
            label: 'OEE Dashboard',
          },
        ],
      },
      {
        key: '/traceability',
        icon: <SearchOutlined />,
        label: 'Traceability',
      },
      {
        key: '/maintenance',
        icon: <SettingOutlined />,
        label: 'Maintenance',
      },
      {
        key: '/sop/library',
        icon: <BookOutlined />,
        label: 'SOP Library',
      },
      {
        key: 'reports',
        icon: <BarChartOutlined />,
        label: 'Reports',
        children: [
          {
            key: '/reports/production',
            label: 'Production Report',
          },
          {
            key: '/reports/quality',
            label: 'Quality Report',
          },
          {
            key: '/reports/inventory',
            label: 'Inventory Report',
          },
          {
            key: '/reports/oee',
            label: 'OEE Report',
          },
        ],
      },
      {
        key: '/process-flow',
        icon: <ApartmentOutlined />,
        label: 'Process Flow',
      },
    ];

    // Add admin-only menus
    if (role === 'tenant_admin' || role === 'super_admin') {
      const productionMenu = items.find((item: any) => item?.key === 'production') as any;
      if (productionMenu?.children) {
        productionMenu.children.push({
          key: '/settings/operation-planning',
          label: 'Operation Planning',
        });
      }

      items.push(
        {
          key: '/user-management',
          icon: <TeamOutlined />,
          label: 'User Management',
        },
        {
          key: '/audit-log',
          icon: <FileTextOutlined />,
          label: 'Audit Log',
        }
      );
    }

    // Add super admin menus
    if (role === 'super_admin') {
      items.push({
        key: '/super-admin/tenants',
        icon: <ApartmentOutlined />,
        label: 'Tenant Management',
      });
    }

    return items;
  };

  const handleMenuClick = ({ key }: { key: string }) => {
    router.push(key);
  };

  // Get default selected key based on current path
  const getSelectedKey = () => {
    if (pathname === '/') return '/dashboard';
    return pathname;
  };

  // Get default open keys for submenus
  const getDefaultOpenKeys = () => {
    if (pathname.startsWith('/orders')) return ['orders'];
    if (pathname.startsWith('/production')) return ['production'];
    if (pathname.startsWith('/inventory')) return ['inventory'];
    if (pathname.startsWith('/quality')) return ['quality'];
    if (pathname.startsWith('/reports')) return ['reports'];
    return [];
  };

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      width={240}
      collapsedWidth={80}
      className="!bg-gradient-to-b !from-blue-600 !to-blue-700 !fixed !left-0 !top-16 !bottom-0 !z-10 overflow-auto shadow-lg"
      theme="dark"
    >
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[getSelectedKey()]}
        defaultOpenKeys={getDefaultOpenKeys()}
        items={getMenuItems()}
        onClick={handleMenuClick}
        className="!bg-transparent !border-0"
        style={{
          backgroundColor: 'transparent',
        }}
      />
    </Sider>
  );
}

