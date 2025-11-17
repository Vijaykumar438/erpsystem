'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function QualityPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to quality inspection as default
    router.replace('/quality/inspection');
  }, [router]);

  return null;
}

