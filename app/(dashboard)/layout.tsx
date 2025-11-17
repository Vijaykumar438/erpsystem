'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from 'antd';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import Breadcrumb from '@/components/layout/Breadcrumb';
import { useAuthStore } from '@/lib/store/authStore';

const { Content } = Layout;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { checkSession, isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Check session on mount and redirect if not authenticated
    const isValid = checkSession();
    if (!isValid || !isAuthenticated) {
      router.push('/login');
    }
  }, [router, checkSession, isAuthenticated]);

  return (
    <Layout className="min-h-screen">
      <Header />
      <Layout className="pt-16">
        <Sidebar />
        <Layout className="ml-[240px]">
          <Breadcrumb />
          <Content className="p-6 bg-gray-50 min-h-[calc(100vh-64px-48px)]">
            {children}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
}

