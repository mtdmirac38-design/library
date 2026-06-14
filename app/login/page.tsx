'use client';

import { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function LoginPage() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { status } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/');
    }
  }, [status, router]);

  if (status === 'loading' || status === 'authenticated') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#5A5A40]"></div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });

    setLoading(false);

    if (res?.error) {
      setError(t('login_invalid'));
    } else {
      router.push('/');
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-[32px] shadow-sm border border-[#E5E2D9]">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 bg-[#7B8C7D] text-white rounded-full flex items-center justify-center mb-4">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-serif font-semibold tracking-tight text-[#4A4A3A]">{t('login_title')}</h2>
          <p className="mt-2 text-sm text-[#9E9E9E]">{t('login_subtitle')}</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-[#F0EEE6] text-[#C08C5D] p-3 rounded-xl border border-[#E5E2D9] text-sm mb-4">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#5A5A40] mb-1">{t('login_email')}</label>
              <input
                type="email"
                required
                className="w-full px-4 py-2.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B8C7D]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#5A5A40] mb-1">{t('login_password')}</label>
              <input
                type="password"
                required
                className="w-full px-4 py-2.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B8C7D]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-[#5A5A40] hover:bg-[#4A4A3A] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#5A5A40] disabled:opacity-50 transition-colors"
          >
            {loading ? t('login_loading') : t('login_cta')}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-[#9E9E9E]">
          {t('login_footer')}{' '}
          <Link href="/register" className="font-semibold text-[#7B8C7D] hover:text-[#5A5A40] hover:underline">
            {t('login_footer_cta')}
          </Link>
        </p>
      </div>
    </div>
  );
}
