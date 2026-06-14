'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { UserCircle, BookOpen, Clock, CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

interface BorrowRecord {
  _id: string;
  book: {
    _id: string;
    title: string;
    author: string;
  };
  dueDate: string;
  borrowedAt: string;
  returnedAt?: string;
  status: string;
  fine: number;
}

export default function ProfilePage() {
  const { t } = useTranslation('common');
  const { data: session, status } = useSession();
  const [history, setHistory] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [returnLoading, setReturnLoading] = useState<string | null>(null);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/borrows');
      const data = await res.json();
      setHistory(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchHistory();
    }
  }, [status]);

  if (status === 'loading') return <div className="p-10 text-center">{t('loading')}</div>;
  if (!session) return <div className="p-10 text-center text-red-600">{t('profile_login_required')}</div>;

  const handleReturn = async (borrowId: string) => {
    setReturnLoading(borrowId);
    try {
      const res = await fetch(`/api/borrows/${borrowId}/return`, {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || t('profile_return_error'));
      } else {
        toast.success(t('profile_return_success'));
        fetchHistory();
      }
    } catch (error) {
      toast.error(t('network_error'));
    } finally {
      setReturnLoading(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-8 rounded-[32px] shadow-sm border border-[#E5E2D9] mb-10 flex items-center space-x-6">
        <div className="w-24 h-24 bg-[#7B8C7D] rounded-full flex items-center justify-center text-white">
          <UserCircle className="w-16 h-16" />
        </div>
        <div>
          <h1 className="text-3xl font-semibold font-serif text-[#4A4A3A]">{session.user.name}</h1>
          <p className="text-[#9E9E9E] mt-1">{session.user.email}</p>
          <div className="mt-3 inline-block px-3 py-1 bg-[#F0EEE6] text-[#7B8C7D] text-[10px] font-bold rounded-full uppercase tracking-widest">
            {session.user.role}
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center space-x-3">
        <BookOpen className="w-6 h-6 text-[#5A5A40]" />
        <h2 className="text-2xl font-serif font-semibold text-[#4A4A3A] tracking-tight">{t('profile_history_title')}</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RotateCcw className="w-8 h-8 text-[#9E9E9E] animate-spin" />
        </div>
      ) : history.length > 0 ? (
        <div className="bg-white border border-[#E5E2D9] rounded-[32px] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#F0EEE6]">
              <thead className="bg-[#F9F7F2] border-b border-[#F0EEE6]">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Book</th>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('book')}</th>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('borrowed_on')}</th>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('due_date')}</th>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('status')}</th>
                  <th className="px-6 py-4 text-right text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('profile_action')}</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[#F0EEE6] text-sm md:text-base">
                {history.map((record) => {
                  const isOverdue = record.status === 'active' && new Date(record.dueDate) < new Date();
                  
                  return (
                    <tr key={record._id} className="hover:bg-[#F9F7F2] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-semibold text-[#4A4A3A]">{record.book?.title || t('unknown_book')}</div>
                        <div className="text-sm text-[#9E9E9E]">{record.book?.author || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#9E9E9E]">
                        {format(new Date(record.borrowedAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm ${isOverdue ? 'text-[#C08C5D] font-bold' : 'text-[#9E9E9E]'}`}>
                          {format(new Date(record.dueDate), 'MMM d, yyyy')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record.status === 'returned' ? (
                          <span className="inline-flex items-center space-x-1 text-[#5A5A40] bg-[#7B8C7D] bg-opacity-20 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{t('returned')}</span>
                          </span>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center space-x-1 text-[#C08C5D] bg-[#F0EEE6] px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{t('overdue')}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-[#7B8C7D] bg-[#F9F7F2] border border-[#E5E2D9] px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{t('active')}</span>
                          </span>
                        )}
                        {record.fine > 0 && (
                          <div className="text-xs text-[#C08C5D] mt-1 font-bold bg-[#F0EEE6] px-2 py-0.5 rounded inline-block border border-[#C08C5D] border-opacity-20">
                            {t('fine')}: {record.fine} PLN
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {(record.status === 'active' || record.status === 'overdue') && (
                          <button
                            onClick={() => handleReturn(record._id)}
                            disabled={returnLoading === record._id}
                            className="bg-[#5A5A40] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#4A4A3A] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7B8C7D] disabled:opacity-50 transition-colors"
                          >
                            {returnLoading === record._id ? t('profile_returning') : t('profile_return_cta')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white p-10 rounded-[32px] shadow-sm border border-[#E5E2D9] text-center">
          <Clock className="w-12 h-12 text-[#E5E2D9] mx-auto mb-3" />
          <h3 className="text-lg font-serif font-semibold text-[#4A4A3A]">{t('profile_empty_title')}</h3>
          <p className="text-[#9E9E9E] mt-1">{t('profile_empty_subtitle')}</p>
        </div>
      )}
    </div>
  );
}
