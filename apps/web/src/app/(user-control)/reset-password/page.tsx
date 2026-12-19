'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/api';
import { getErrorMessage } from '@/types/api.types';

const ResetForm: React.FC = () => {
  const params = useSearchParams();
  const token = params?.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error('Reset token is missing.');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPass) {
      toast.error('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setDone(true);
      toast.success('Password updated successfully.');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Failed to reset password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8] px-4 text-black">
      <div className="w-full max-w-md p-8 bg-white border-2 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-5">
        <h1 className="text-xl font-semibold uppercase tracking-tight text-center">
          Reset Password
        </h1>

        {done ? (
          <div className="text-center space-y-4">
            <p className="text-sm font-medium text-stone-700">
              Your password has been updated. You can now sign in.
            </p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 bg-black text-white rounded-xl text-xs font-semibold uppercase border-2 border-black hover:bg-[#ffcc00] hover:text-black transition-colors"
            >
              Back Home
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold uppercase text-stone-600 mb-1"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-stone-50 border-2 border-black p-3 rounded-xl text-sm outline-none focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-semibold uppercase text-stone-600 mb-1"
              >
                Confirm Password
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={6}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="w-full bg-stone-50 border-2 border-black p-3 rounded-xl text-sm outline-none focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-black text-white rounded-xl text-xs font-semibold uppercase border-2 border-black hover:bg-[#ffcc00] hover:text-black transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Updating...' : 'Save Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

const ResetPassword: React.FC = () => (
  <Suspense
    fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8]">
        <div className="w-8 h-8 border-2 border-black/30 border-t-black rounded-full animate-spin" />
      </div>
    }
  >
    <ResetForm />
  </Suspense>
);

export default ResetPassword;
