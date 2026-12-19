'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { getSupabaseClient } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';

const OAuthCallback: React.FC = () => {
  const router = useRouter();
  const { completeOAuth, redirectPath } = useAuthStore();

  useEffect(() => {
    const finishOAuth = async () => {
      const supabase = getSupabaseClient();
      let accessToken = '';
      let savedRedirect = '';

      if (typeof window !== 'undefined') {
        savedRedirect = window.sessionStorage.getItem('oauth_redirect') || '';
        window.sessionStorage.removeItem('oauth_redirect');
        if (window.location.hash) {
          const hashParams = new URLSearchParams(
            window.location.hash.replace(/^#/, ''),
          );
          accessToken = hashParams.get('access_token') || '';
        }
      }

      if (!accessToken && supabase) {
        const { data } = await supabase.auth.getSession();
        accessToken = data.session?.access_token || '';
      }

      if (!accessToken) {
        toast.error('OAuth Sign-In Failed', {
          description: 'No active OAuth session token was returned.',
        });
        router.replace('/');
        return;
      }

      const ok = await completeOAuth(accessToken);
      if (ok) {
        toast.success('Sign In Successful', {
          description: 'Welcome back!',
        });
        const nextPath =
          (savedRedirect.startsWith('/') ? savedRedirect : '') ||
          (redirectPath && redirectPath.startsWith('/') ? redirectPath : '') ||
          '/';
        router.replace(nextPath);
      } else {
        toast.error('OAuth Sign-In Failed', {
          description: 'Could not verify your account.',
        });
        router.replace('/');
      }
    };

    void finishOAuth();
  }, [completeOAuth, redirectPath, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8] text-black">
      <div className="flex flex-col items-center gap-4 p-8 bg-white border-2 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
        <div className="w-8 h-8 border-2 border-black/30 border-t-black rounded-full animate-spin" />
        <p className="text-sm font-semibold">Completing sign-in...</p>
      </div>
    </div>
  );
};

export default OAuthCallback;
