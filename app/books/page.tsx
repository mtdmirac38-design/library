'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslation } from 'react-i18next';
import { Book as BookIcon, Search, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  coverUrl?: string;
  isAvailable: boolean;
}

export default function BooksPage() {
  const { t } = useTranslation('common');
  const { data: session } = useSession();
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [borrowLoading, setBorrowLoading] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchBooks = async () => {
    setLoading(true);
    let url = '/api/books';
    if (debouncedSearch) {
      url += `?q=${encodeURIComponent(debouncedSearch)}`;
    }
    try {
      const res = await fetch(url);
      const data = await res.json();
      setBooks(data);
    } catch (error) {
      console.error('Failed to fetch books', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [debouncedSearch]);

  const handleBorrow = async (bookId: string) => {
    if (!session) {
      toast.error(t('books_login_required'));
      return;
    }

    setBorrowLoading(bookId);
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
        fetchBooks(); // refresh list
      }
    } catch (error) {
      toast.error(t('network_error'));
    } finally {
      setBorrowLoading(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-semibold text-[#4A4A3A] font-serif tracking-tight">{t('books_title')}</h1>
          <p className="mt-2 text-[#9E9E9E]">{t('books_subtitle')}</p>
        </div>

        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-[#9E9E9E]" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-3 border border-[#E5E2D9] rounded-full leading-5 bg-[#F0EEE6] placeholder-[#9E9E9E] focus:outline-none focus:ring-2 focus:ring-[#7B8C7D] transition-shadow sm:text-sm"
            placeholder={t('books_search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RotateCcw className="w-8 h-8 text-[#9E9E9E] animate-spin" />
        </div>
      ) : books.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {books.map((book) => (
            <div key={book._id} className="bg-white border border-[#E5E2D9] rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
              <Link href={`/books/${book._id}`} className="block h-64 bg-[#F9F7F2] relative flex items-center justify-center p-4">
                {book.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={book.coverUrl} alt={book.title} className="h-full object-contain shadow-sm" crossOrigin="anonymous" />
                ) : (
                  <BookIcon className="w-16 h-16 text-[#E5E2D9]" />
                )}

                <div className="absolute top-3 right-3">
                  {book.isAvailable ? (
                    <span className="inline-flex items-center space-x-1 bg-[#7B8C7D] bg-opacity-20 text-[#5A5A40] text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{t('books_available')}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 bg-[#F0EEE6] text-[#C08C5D] text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                      <AlertCircle className="w-3 h-3" />
                      <span>{t('books_borrowed')}</span>
                    </span>
                  )}
                </div>
              </Link>

              <div className="p-5 flex-1 flex flex-col">
                <div className="text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest mb-2">{book.category}</div>
                <Link href={`/books/${book._id}`}>
                  <h3 className="text-lg font-serif font-semibold text-[#4A4A3A] mb-1 line-clamp-2 hover:text-[#5A5A40] transition-colors">{book.title}</h3>
                </Link>
                <p className="text-sm text-[#9E9E9E] mb-4">{book.author}</p>

                <div className="mt-auto pt-4 border-t border-[#E5E2D9]">
                  <button
                    onClick={() => handleBorrow(book._id)}
                    disabled={!book.isAvailable || borrowLoading === book._id}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center space-x-2 ${
                      book.isAvailable
                        ? 'bg-[#5A5A40] text-white hover:bg-[#4A4A3A]'
                        : 'bg-[#F0EEE6] text-[#9E9E9E] cursor-not-allowed'
                    }`}
                  >
                    {borrowLoading === book._id ? (
                      <RotateCcw className="w-4 h-4 animate-spin" />
                    ) : (
                      <span>{book.isAvailable ? t('books_borrow_cta') : t('books_unavailable')}</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-[24px] border border-[#E5E2D9] shadow-sm mt-8">
          <BookIcon className="w-12 h-12 text-[#E5E2D9] mx-auto mb-4" />
          <h3 className="text-lg font-serif font-semibold text-[#4A4A3A]">{t('books_empty_title')}</h3>
          <p className="text-[#9E9E9E] text-sm mt-1">{t('books_empty_subtitle')}</p>
        </div>
      )}
    </div>
  );
}
