'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SOPRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/sop/library');
  }, [router]);

  return null;
}

