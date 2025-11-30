'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Layout, Dropdown, Badge, Avatar, Modal, Select } from 'antd';
import {
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  FileTextOutlined,
  ApartmentOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/lib/store/authStore';
import { useTenantStore } from '@/lib/store/tenantStore';
import { api } from '@/lib/utils/api-client';
import TutorialToggle from '@/components/tutorial/TutorialToggle';
import type { MenuProps } from 'antd';
import type { Tenant } from '@/lib/types';

const { Header: AntHeader } = Layout;

export default function Header() {
  const router = useRouter();
  const { session, logout } = useAuthStore();
  const { selectedTenantId, setSelectedTenantId } = useTenantStore();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [currentTenantLogo, setCurrentTenantLogo] = useState<string | null>(null);
  
  // Fetch tenants when super_admin logs in
  useEffect(() => {
    const fetchTenants = async () => {
      try {
        const response = await api.get('/api/super-admin/tenants');
        const data = await response.json();
        if (data.success && data.data?.length > 0) {
          // Filter only active tenants
          const activeTenants = data.data.filter((tenant: Tenant) => tenant.status === 'active');
          setTenants(activeTenants);
          // Auto-select first active tenant if none selected
          if (!selectedTenantId && activeTenants[0]?.tenantId) {
            setSelectedTenantId(activeTenants[0].tenantId);
          }
        }
      } catch (error) {
        console.error('Failed to load tenants', error);
      }
    };

    if (session?.user?.role === 'super_admin') {
      fetchTenants();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.role]);

  // Get current tenant logo
  useEffect(() => {
    const getCurrentTenantLogo = () => {
      if (session?.user?.role === 'super_admin' && selectedTenantId) {
        // For super admin, get logo from selected tenant
        const selectedTenant = tenants.find(t => t.tenantId === selectedTenantId);
        setCurrentTenantLogo(selectedTenant?.logoUrl || null);
      } else if (session?.user?.tenantId) {
        // For regular users, fetch their tenant's logo
        const fetchTenantLogo = async () => {
          try {
            const response = await api.get(`/api/super-admin/tenants/${session.user.tenantId}`);
            const data = await response.json();
            if (data.success && data.data?.logoUrl) {
              setCurrentTenantLogo(data.data.logoUrl);
            } else {
              setCurrentTenantLogo(null);
            }
          } catch (error) {
            console.error('Failed to fetch tenant logo:', error);
            setCurrentTenantLogo(null);
          }
        };
        fetchTenantLogo();
      } else {
        setCurrentTenantLogo(null);
      }
    };

    getCurrentTenantLogo();
  }, [session?.user?.role, session?.user?.tenantId, selectedTenantId, tenants]);

  const notifications = [
    {
      id: 1,
      type: 'error',
      title: 'Low Stock Alert',
      message: 'Ball-Orange below reorder level',
      time: '2 minutes ago',
    },
    {
      id: 2,
      type: 'warning',
      title: 'Production Delay',
      message: 'PO-003 delayed by 2 hours',
      time: '15 minutes ago',
    },
    {
      id: 3,
      type: 'success',
      title: 'Quality Alert',
      message: 'High rejection rate in PO-005 (15%)',
      time: '1 hour ago',
    },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: (
        <div>
          <div className="font-semibold">{session?.user?.fullName}</div>
          <div className="text-xs text-gray-500">{session?.user?.email}</div>
          <div className="text-xs text-gray-500">{session?.user?.role.replace('_', ' ')}</div>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    // Settings menu item - Hidden
    // {
    //   key: 'settings',
    //   icon: <SettingOutlined />,
    //   label: 'Settings',
    //   onClick: () => router.push('/settings'),
    // },
    {
      key: 'audit-log',
      icon: <FileTextOutlined />,
      label: 'Audit Log',
      onClick: () => router.push('/audit-log'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: () => {
        Modal.confirm({
          title: 'Confirm Logout',
          icon: <ExclamationCircleOutlined />,
          content: 'Are you sure you want to logout?',
          okText: 'Yes, Logout',
          cancelText: 'Cancel',
          onOk: () => {
            logout();
            router.push('/login');
          },
        });
      },
      danger: true,
    },
  ];

  const notificationMenuItems: MenuProps['items'] = [
    {
      key: 'header',
      label: (
        <div className="flex justify-between items-center py-2">
          <span className="font-semibold">Notifications ({notifications.length} unread)</span>
          <a className="text-xs text-blue-600">Mark all read</a>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    ...notifications.map((notif) => ({
      key: notif.id,
      label: (
        <div className="py-2">
          <div className="flex items-start gap-2">
            <span
              className={`inline-block w-2 h-2 rounded-full mt-1 ${
                notif.type === 'error'
                  ? 'bg-red-500'
                  : notif.type === 'warning'
                  ? 'bg-orange-500'
                  : 'bg-green-500'
              }`}
            />
            <div>
              <div className="font-semibold text-sm">{notif.title}</div>
              <div className="text-xs text-gray-600">{notif.message}</div>
              <div className="text-xs text-gray-400 mt-1">{notif.time}</div>
            </div>
          </div>
        </div>
      ),
    })),
    { type: 'divider' },
    {
      key: 'view-all',
      label: (
        <div className="text-center text-blue-600 py-2">
          View All Notifications
        </div>
      ),
    },
  ];

  return (
    <AntHeader 
      className="!bg-white !border-b-2 !border-orange-200 !shadow-sm px-6 flex items-center justify-between h-16 fixed w-full z-10"
      style={{ backgroundColor: '#ffffff', borderBottom: '2px solid #fed7aa' }}
    >
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/dashboard')}>
          <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
            {currentTenantLogo ? (
              <img 
                src={currentTenantLogo} 
                alt="Tenant Logo" 
                className="w-full h-full object-contain"
                style={{ objectFit: 'contain' }}
                onError={(e) => {
                  // Fallback to default logo if image fails to load
                  e.currentTarget.src = '/logo.png';
                }}
              />
            ) : (
              <Image 
                src="/logo.png" 
                alt="Logo" 
                width={40} 
                height={40}
                priority
                className="object-contain"
                style={{ objectFit: 'contain' }}
              />
            )}
          </div>
          <div className="border-l border-orange-300 pl-3">
            <p className="text-xs font-medium text-orange-700 leading-tight">{session?.user?.tenantName}</p>
          </div>
        </div>

        {/* Tenant Selector for Super Admin */}
        {session?.user?.role === 'super_admin' && tenants.length > 0 && (
          <div className="ml-8">
            <Select
              value={selectedTenantId || undefined}
              onChange={(value) => {
                setSelectedTenantId(value);
                // Trigger page reload to refresh all data with new tenant
                window.location.reload();
              }}
              style={{ width: 200 }}
              placeholder="Select Tenant"
              className="tenant-selector"
              options={tenants
                .filter((tenant) => tenant.status === 'active') // Only show active tenants
                .map((tenant) => ({
                  value: tenant.tenantId,
                  label: (
                    <div className="flex items-center gap-2">
                      <ApartmentOutlined />
                      <span>{tenant.tenantName}</span>
                      <span className="text-xs text-green-500">active</span>
                    </div>
                  ),
                }))}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Tutorial Toggle */}
        <TutorialToggle />

        {/* Process Flow Button - Hidden */}
        {/* <button
          onClick={() => router.push('/process-flow')}
          className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          📊 Process Flow
        </button> */}

        {/* Notifications - Hidden */}
        {/* <Dropdown
          menu={{ items: notificationMenuItems }}
          trigger={['click']}
          placement="bottomRight"
          overlayStyle={{ width: 360, maxHeight: 500, overflow: 'auto' }}
        >
          <button className="relative p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Badge count={notifications.length} size="small">
              <BellOutlined className="text-xl text-gray-600" />
            </Badge>
          </button>
        </Dropdown> */}

        {/* User Menu */}
        <Dropdown
          menu={{ items: userMenuItems }}
          trigger={['click']}
          placement="bottomRight"
          overlayClassName="user-menu-dropdown"
        >
          <button className="flex items-center gap-2 p-2 hover:bg-orange-50 rounded-lg transition-colors border border-transparent hover:border-orange-200">
            <Avatar icon={<UserOutlined />} className="!bg-gradient-to-br !from-orange-500 !to-orange-600" />
            <span className="text-sm font-medium text-gray-700">
              {session?.user?.fullName}
            </span>
          </button>
        </Dropdown>
      </div>
    </AntHeader>
  );
}

