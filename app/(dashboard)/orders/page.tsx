'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OrdersPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to customer orders as default
    router.replace('/orders/customer-orders');
  }, [router]);

  return null; // This page will redirect immediately
}

