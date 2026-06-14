'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslation } from 'react-i18next';
import { useParams, useRouter } from 'next/navigation';
import { Book as BookIcon, ArrowLeft, Calendar, Hash, Tag, CheckCircle2, AlertCircle, RotateCcw, Share2, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { format } from 'date-fns';

interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  coverUrl?: string;
  isAvailable: boolean;
  createdAt: string;
}

export default function BookDetailPage() {
  const { t } = useTranslation('common');
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const bookId = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [borrowLoading, setBorrowLoading] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await fetch(`/api/books/${bookId}`);
        if (res.ok) {
          const data = await res.json();
          setBook(data);
        } else {
          toast.error(t('book_not_found'));
        }
      } catch (error) {
        console.error('Failed to fetch book details', error);
        toast.error(t('network_error'));
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [bookId, t]);

  const handleBorrow = async () => {
    if (!session) {
      toast.error(t('books_login_required'));
      return;
    }

    setBorrowLoading(true);
    try {
      const res = await fetch('/api/borrows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || t('books_borrow_error'));
      } else {
        toast.success(t('books_borrow_success'));
        // Refresh book data to show unavailable status
        setBook(prev => prev ? { ...prev, isAvailable: false } : null);
      }
    } catch (error) {
      toast.error(t('network_error'));
    } finally {
      setBorrowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <RotateCcw className="w-10 h-10 text-[#7B8C7D] animate-spin" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-7xl mx-auto py-20 px-4 text-center">
        <div className="bg-white p-12 rounded-[40px] shadow-sm border border-[#E5E2D9]">
          <BookIcon className="w-20 h-20 text-[#E5E2D9] mx-auto mb-6" />
          <h2 className="text-3xl font-serif font-bold text-[#4A4A3A] mb-4">{t('book_not_found')}</h2>
          <button 
            onClick={() => router.back()}
            className="inline-flex items-center space-x-2 text-[#5A5A40] font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('book_back_to_list')}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {/* Navigation */}
      <div className="mb-8 flex items-center justify-between">
        <button 
          onClick={() => router.back()}
          className="flex items-center space-x-2 text-[#9E9E9E] hover:text-[#5A5A40] transition-colors group"
        >
          <div className="p-2 rounded-full group-hover:bg-[#F9F7F2] transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span className="font-semibold text-sm tracking-wide uppercase">{t('book_back_to_list')}</span>
        </button>
        
        <div className="flex space-x-3">
           <button className="p-3 rounded-full bg-white border border-[#E5E2D9] text-[#9E9E9E] hover:text-red-500 hover:bg-red-50 transition-all shadow-sm">
             <Heart className="w-5 h-5" />
           </button>
           <button className="p-3 rounded-full bg-white border border-[#E5E2D9] text-[#9E9E9E] hover:text-[#5A5A40] hover:bg-[#F9F7F2] transition-all shadow-sm">
             <Share2 className="w-5 h-5" />
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Book Cover Column */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="sticky top-8">
            <div className="bg-[#F9F7F2] rounded-[48px] p-8 md:p-12 border border-[#E5E2D9] shadow-inner relative overflow-hidden group">
              {/* Decorative elements */}
              <div className="absolute -top-24 -left-24 w-64 h-64 bg-white bg-opacity-40 rounded-full blur-3xl group-hover:bg-opacity-60 transition-all duration-700"></div>
              
              <div className="relative z-10 flex items-center justify-center aspect-[3/4] w-full">
                {book.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img 
                    src={book.coverUrl} 
                    alt={book.title} 
                    className="h-full object-contain shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-lg transform group-hover:scale-[1.02] transition-transform duration-500" 
                    crossOrigin="anonymous" 
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <BookIcon className="w-32 h-32 text-[#E5E2D9]" />
                    <span className="text-[#9E9E9E] font-serif italic">No Cover Available</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-8 bg-white rounded-[32px] p-6 border border-[#E5E2D9] shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest mb-1">{t('status')}</div>
                  <div className="flex items-center space-x-2">
                    {book.isAvailable ? (
                      <div className="flex items-center space-x-1.5 text-[#5A5A40]">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="font-bold text-lg">{t('books_available')}</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1.5 text-[#C08C5D]">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-bold text-lg">{t('books_borrowed')}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#F9F7F2] flex items-center justify-center text-[#5A5A40]">
                  <Hash className="w-6 h-6" />
                </div>
              </div>
              
              <button
                onClick={handleBorrow}
                disabled={!book.isAvailable || borrowLoading}
                className={`w-full py-5 rounded-2xl font-bold text-lg transition-all transform hover:translate-y-[-2px] active:translate-y-0 shadow-lg ${
                  book.isAvailable
                    ? 'bg-[#5A5A40] text-white hover:bg-[#4A4A3A] shadow-[#5A5A40]/20'
                    : 'bg-[#F0EEE6] text-[#9E9E9E] cursor-not-allowed shadow-none'
                }`}
              >
                {borrowLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <RotateCcw className="w-6 h-6 animate-spin" />
                    <span>{t('admin_processing')}</span>
                  </div>
                ) : (
                  <span>{book.isAvailable ? t('books_borrow_cta') : t('books_unavailable')}</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Content Column */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="space-y-10">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-full text-[10px] font-bold tracking-[0.2em] text-[#5A5A40] uppercase mb-6">
                <Tag className="w-3 h-3" />
                <span>{book.category}</span>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#4A4A3A] leading-tight mb-4">{book.title}</h1>
              <p className="text-2xl text-[#7B8C7D] font-serif italic">by {book.author}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10 border-b border-[#E5E2D9]">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F0EEE6] flex items-center justify-center text-[#9E9E9E]">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest mb-0.5">{t('book_published_date')}</div>
                  <div className="font-semibold text-[#4A4A3A]">{format(new Date(book.createdAt), 'MMMM d, yyyy')}</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F0EEE6] flex items-center justify-center text-[#9E9E9E]">
                  <Hash className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest mb-0.5">{t('book_isbn')}</div>
                  <div className="font-semibold text-[#4A4A3A]">{book.isbn}</div>
                </div>
              </div>
            </div>

            <div className="prose prose-stone max-w-none">
              <h3 className="text-xl font-serif font-bold text-[#4A4A3A] mb-4">Description</h3>
              <p className="text-[#727272] leading-relaxed text-lg italic">
                Experience the timeless narrative of "{book.title}", a remarkable work by {book.author}. 
                In this {book.category.toLowerCase()} masterpiece, the author explores profound themes 
                that have captivated readers for generations. This digital edition ensures you have 
                immediate access to this essential piece of our collection.
              </p>
              <div className="mt-8 p-6 bg-[#F9F7F2] rounded-3xl border border-dashed border-[#E5E2D9]">
                <p className="text-sm text-[#9E9E9E]">
                  Note: This book is part of Alexandria's permanent collection. Please ensure 
                  timely returns to allow fellow readers to enjoy this work.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
