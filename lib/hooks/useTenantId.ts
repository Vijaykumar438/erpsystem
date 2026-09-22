import { useAuthStore } from '@/lib/store/authStore';
import { useTenantStore } from '@/lib/store/tenantStore';

/**
 * Hook to get the current tenantId based on user role
 * - For super_admin: returns selectedTenantId from tenant store
 * - For regular users: returns tenantId from session
 * 
 * @returns { tenantId: string | null, isLoading: boolean, isSuperAdmin: boolean }
 */
export function useTenantId() {
  const { session } = useAuthStore();
  const { selectedTenantId } = useTenantStore();

  const isSuperAdmin = session?.user?.role === 'super_admin';
  const isTenantAdmin = session?.user?.role === 'tenant_admin';
  const tenantId = isSuperAdmin ? selectedTenantId : session?.user?.tenantId || null;
  
  // Loading state: session not loaded yet, or super_admin hasn't selected a tenant
  const isLoading = !session || (isSuperAdmin && !selectedTenantId);

  return {
    tenantId,
    isLoading,
    isSuperAdmin,
    isTenantAdmin,
    session,
  };
}

