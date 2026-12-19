'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import React, { ComponentType, useEffect, useState } from 'react';
import { toast } from 'sonner';

export function WithUser<P extends object>(Component: ComponentType<P>) {
  return function UserComponent(props: P) {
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
      } else if (user.role === 'admin' || user.role === 'superadmin') {
        toast.error('Access Denied', {
          description: 'Admin accounts cannot create property bookings.',
        });
        router.back();
      }
    }, [user, router]);

    if (
      !isMounted ||
      !user ||
      user.role === 'admin' ||
      user.role === 'superadmin'
    ) {
      return null;
    }

    return <Component {...props} />;
  };
}
