import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser, Session } from '@/lib/types';

interface AuthState {
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  verifyOtp: (email: string, otp: string) => Promise<boolean>;
  logout: () => void;
  checkSession: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();
          set({ isLoading: false });
          
          return data.success && data.requiresOtp;
        } catch (error) {
          set({ isLoading: false });
          console.error('Login error:', error);
          return false;
        }
      },

      verifyOtp: async (email: string, otp: string) => {
        set({ isLoading: true });
        try {
          const response = await fetch('/api/auth/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp }),
          });

          const data = await response.json();
          
          if (data.success && data.session) {
            set({
              session: data.session,
              isAuthenticated: true,
              isLoading: false,
            });
            return true;
          }
          
          set({ isLoading: false });
          return false;
        } catch (error) {
          set({ isLoading: false });
          console.error('OTP verification error:', error);
          return false;
        }
      },

      logout: () => {
        set({
          session: null,
          isAuthenticated: false,
        });
        // Clear localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('wondersys-auth-storage');
        }
      },

      checkSession: () => {
        const { session } = get();
        if (!session) return false;
        
        const expiresAt = new Date(session.expiresAt);
        const now = new Date();
        
        if (now >= expiresAt) {
          get().logout();
          return false;
        }
        
        return true;
      },
    }),
    {
      name: 'wondersys-auth-storage',
      partialize: (state) => ({
        session: state.session,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

