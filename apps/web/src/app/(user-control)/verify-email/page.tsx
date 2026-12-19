'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { getErrorMessage } from '@/types/api.types';

const VerifyContent: React.FC = () => {
  const params = useSearchParams();
  const token = params?.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing.');
      return;
    }

    const verify = async () => {
      try {
        await api.get('/auth/verify-email', { params: { token } });
        setStatus('success');
        setMessage('Your email has been verified. You can now sign in.');
      } catch (err: unknown) {
        setStatus('error');
        setMessage(getErrorMessage(err, 'Verification link is invalid or expired.'));
      }
    };

    void verify();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8] px-4 text-black">
      <div className="w-full max-w-md flex flex-col items-center gap-4 p-8 bg-white border-2 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-center">
        {status === 'loading' && (
          <div className="w-8 h-8 border-2 border-black/30 border-t-black rounded-full animate-spin" />
        )}
        <h1 className="text-xl font-semibold uppercase tracking-tight">
          Email Verification
        </h1>
        <p className="text-sm font-medium text-stone-700">{message}</p>
        {status !== 'loading' && (
          <Link
            href="/"
            className="mt-2 px-5 py-2.5 bg-black text-white rounded-xl text-xs font-semibold uppercase border-2 border-black hover:bg-[#ffcc00] hover:text-black transition-colors"
          >
            Back Home
          </Link>
        )}
      </div>
    </div>
  );
};

const VerifyEmail: React.FC = () => (
  <Suspense
    fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#f5f0e8]">
        <div className="w-8 h-8 border-2 border-black/30 border-t-black rounded-full animate-spin" />
      </div>
    }
  >
    <VerifyContent />
  </Suspense>
);

export default VerifyEmail;
