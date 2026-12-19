'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';
import { eraseCookie, getCookie, setCookie } from '@/lib/cookies';
import { getSupabaseClient } from '@/lib/supabase';
import { ApiUser, getErrorMessage } from '@/types/api.types';

export interface User {
  id: string;
  nama: string;
  username: string;
  email: string;
  role: 'superadmin' | 'admin' | 'user';
  address?: string;
  tanggalLahir?: string;
  profileImage?: string;
  balance?: {
    id: string;
    saldo: number;
  };
  name?: string;
  avatar?: string;
  phone?: string;
  wallet?: number;
  age?: number;
  referral?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register' | 'forgot';
  redirectPath: string | null;
  setUser: (user: User | null) => void;
  setAuthModal: (
    open: boolean,
    mode?: 'login' | 'register' | 'forgot',
    redirectPath?: string | null,
  ) => void;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithOAuth: (provider: 'google' | 'github') => Promise<boolean>;
  completeOAuth: (accessToken: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    name: string,
    role?: 'superadmin' | 'admin' | 'user',
    referral?: string,
  ) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  logout: () => void;
  keepLogin: () => Promise<void>;
}

const DEFAULT_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuC9aJdfomksLSUzsOIqf80Q7RnOoWR4IdTmqLKgBIy3NhEoaZVBBfmWouirf-woG3Vrq-PhjlhxTpqXWaWOpz57twV4k-oxGpl5DrY6Kd_IBmEBKNESuB03Y_1WkwMoG4xPNaJr0EI_DXCwbztXVU1kKvlrxBI3ej40FvJ-H1PKON-8ER7-IxPM8Pn5UnONN5rq9k5yct2XdcD4g-htatZ8igZemQg8Dk-_xDTlGclNl9C-s5ajUTjW0ZgDaYb493IUWwI1VoE8weE';

export const mapApiUser = (u: ApiUser): User => ({
  id: u.id,
  nama: u.nama,
  username: u.username,
  email: u.email,
  role: u.role,
  address: u.address ?? undefined,
  tanggalLahir: u.tanggalLahir ?? undefined,
  profileImage: u.profileImage ?? undefined,
  balance: u.balance
    ? { id: u.balance.id, saldo: Number(u.balance.saldo) }
    : undefined,
  name: u.nama,
  wallet: u.balance ? Number(u.balance.saldo) : 0,
  avatar: u.profileImage || DEFAULT_AVATAR,
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthModalOpen: false,
      authModalMode: 'login',
      redirectPath: null,
      setUser: (user) => set({ user }),
      setAuthModal: (open, mode = 'login', redirectPath = null) =>
        set({ isAuthModalOpen: open, authModalMode: mode, redirectPath }),

      login: async (email, password) => {
        try {
          const { data } = await api.post<{ user: ApiUser; token: string }>(
            '/auth/login',
            { email, password },
          );
          const mappedUser = mapApiUser(data.user);
          setCookie('auth_token', data.token, 1);
          set({ user: mappedUser, token: data.token });
          return true;
        } catch (error: unknown) {
          console.error('Login error:', getErrorMessage(error, 'Login failed.'));
          return false;
        }
      },

      loginWithOAuth: async (provider) => {
        const supabase = getSupabaseClient();
        if (!supabase) {
          return false;
        }
        if (typeof window !== 'undefined') {
          const target = get().redirectPath;
          if (target && target.startsWith('/')) {
            window.sessionStorage.setItem('oauth_redirect', target);
          } else {
            window.sessionStorage.removeItem('oauth_redirect');
          }
        }
        const redirectTo =
          typeof window !== 'undefined'
            ? `${window.location.origin}/oauth/callback`
            : undefined;
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo },
        });
        return !error;
      },

      completeOAuth: async (accessToken) => {
        try {
          const { data } = await api.post<{ user: ApiUser; token: string }>(
            '/auth/oauth',
            { accessToken },
          );
          const mappedUser = mapApiUser(data.user);
          setCookie('auth_token', data.token, 1);
          set({ user: mappedUser, token: data.token });
          return true;
        } catch (error: unknown) {
          console.error(
            'OAuth error:',
            getErrorMessage(error, 'OAuth login failed.'),
          );
          return false;
        }
      },

      register: async (email, password, name, role = 'user') => {
        try {
          await api.post('/auth/register', {
            nama: name,
            username:
              name.toLowerCase().replace(/\s+/g, '_') +
              '_' +
              Date.now().toString(36),
            email,
            password,
            role: role === 'superadmin' ? 'user' : role,
          });
          return true;
        } catch (error: unknown) {
          console.error(
            'Register error:',
            getErrorMessage(error, 'Registration failed.'),
          );
          return false;
        }
      },

      forgotPassword: async (email) => {
        try {
          await api.post('/auth/forgot-password', { email });
          return true;
        } catch (error: unknown) {
          console.error(
            'Forgot password error:',
            getErrorMessage(error, 'Failed to send reset link.'),
          );
          return false;
        }
      },

      logout: () => {
        const supabase = getSupabaseClient();
        if (supabase) {
          void supabase.auth.signOut();
        }
        eraseCookie('auth_token');
        set({ user: null, token: null });
      },

      keepLogin: async () => {
        try {
          const token = get().token || getCookie('auth_token');
          if (!token) return;

          const { data } = await api.get<{ user: ApiUser; token: string }>(
            '/auth/keep-login',
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          const mappedUser = mapApiUser(data.user);
          setCookie('auth_token', data.token, 1);
          set({ user: mappedUser, token: data.token });
        } catch {
          eraseCookie('auth_token');
          set({ user: null, token: null });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);
