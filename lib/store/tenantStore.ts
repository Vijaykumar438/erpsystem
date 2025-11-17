import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TenantState {
  selectedTenantId: string | null;
  setSelectedTenantId: (tenantId: string | null) => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set) => ({
      selectedTenantId: null,
      setSelectedTenantId: (tenantId: string | null) => {
        set({ selectedTenantId: tenantId });
      },
    }),
    {
      name: 'wondersys-tenant-storage',
    }
  )
);

