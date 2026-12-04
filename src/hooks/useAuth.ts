import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { signOutAdmin, verifyAdminSession } from '@/services/adminService';
import type { AdminUser } from '@/types/database';

export function useAuth() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkSession = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setAdmin(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const verified = await verifyAdminSession();
      setAdmin(verified);
    } catch {
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkSession();

    if (!isSupabaseConfigured || !supabase) return;

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setAdmin(null);
        setIsLoading(false);
        return;
      }
      void verifyAdminSession()
        .then((verified) => setAdmin(verified))
        .catch(() => setAdmin(null))
        .finally(() => setIsLoading(false));
    });

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [checkSession]);

  const logout = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    await signOutAdmin();
    setAdmin(null);
  }, []);

  return { admin, isLoading, refreshAuth: checkSession, logout };
}
