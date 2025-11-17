'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function InventoryPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to inventory management as default
    router.replace('/inventory/management');
  }, [router]);

  return null;
}

