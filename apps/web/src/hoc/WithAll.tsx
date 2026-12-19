'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import React, { ComponentType, useEffect, useState } from 'react';
import { toast } from 'sonner';

export function WithAll<P extends object>(Component: ComponentType<P>) {
  return function AllUserComponent(props: P) {
    const { user } = useAuthStore();
    const router = useRouter();
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
      setIsMounted(true);
      if (!user) {
        toast.error('Sign In Required', {
          description: 'Please sign in to access this page.',
        });
        router.push('/');
      }
    }, [user, router]);

    if (!isMounted || !user) {
      return null;
    }

    return <Component {...props} />;
  };
}
