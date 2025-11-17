'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProductionPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to production orders as default
    router.replace('/production/orders');
  }, [router]);

  return null;
}

