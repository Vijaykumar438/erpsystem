'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from 'antd';
import Header from '@/components/layout/Header';
import Sidebar, { setCollapseCallback } from '@/components/layout/Sidebar';
import Breadcrumb from '@/components/layout/Breadcrumb';
import PageTitle from '@/components/layout/PageTitle';
import { useAuthStore } from '@/lib/store/authStore';

const { Content } = Layout;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { checkSession, isAuthenticated } = useAuthStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    // Wait a bit for session to load from localStorage (Zustand persist)
    const timer = setTimeout(() => {
      const isValid = checkSession();
      if (!isValid || !isAuthenticated) {
        // Store the current path so we can redirect back after login
        const currentPath = window.location.pathname;
        if (currentPath !== '/login' && currentPath !== '/') {
          sessionStorage.setItem('redirectAfterLogin', currentPath);
        }
        router.push('/login');
      }
    }, 100); // Small delay to allow Zustand to hydrate from localStorage

    return () => clearTimeout(timer);
  }, [router, checkSession, isAuthenticated]);

  // Listen for sidebar collapse state changes
  useEffect(() => {
    setCollapseCallback((collapsed) => {
      setIsCollapsed(collapsed);
    });
    return () => {
      setCollapseCallback(null);
    };
  }, []);

  return (
    <Layout className="min-h-screen">
      <PageTitle />
      <Header />
      <Layout className="pt-16">
        <Sidebar />
        <Layout 
          className={`transition-all duration-200 ${isCollapsed ? 'ml-[80px]' : 'ml-[240px]'}`}
        >
          <Breadcrumb />
          <Content className="p-6 bg-gray-50 min-h-[calc(100vh-64px-48px)]">
            {children}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
}

