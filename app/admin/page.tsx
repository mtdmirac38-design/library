'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { PlusCircle, Search, Save, Settings, Database, ServerCrash, Clock, CheckCircle2, RotateCcw, AlertTriangle, BookOpen, Users, Trash2, Library, BarChart3, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'users' | 'borrows' | 'books' | 'add-book' | 'tools'>('overview');
  const [activeTab, setActiveTab] = useState<'add-isbn' | 'add-manual'>('add-isbn');
  
  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [seedLoading, setSeedLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [seedMessage, setSeedMessage] = useState({ text: '', type: '' });
  
  const [borrows, setBorrows] = useState<any[]>([]);
  const [borrowsLoading, setBorrowsLoading] = useState(true);
  const [returnLoading, setReturnLoading] = useState<string | null>(null);

  const [allBooks, setAllBooks] = useState<any[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  const [booksSearch, setBooksSearch] = useState('');

  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [usersList, setUsersList] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [roleUpdateLoading, setRoleUpdateLoading] = useState<string | null>(null);

  const fetchBorrows = async () => {
    try {
      setBorrowsLoading(true);
      const res = await fetch('/api/borrows');
      if (res.ok) {
        const data = await res.json();
        setBorrows(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBorrowsLoading(false);
    }
  };

  const fetchAllBooks = async (query = '') => {
    try {
      setBooksLoading(true);
      const res = await fetch(`/api/books${query ? `?q=${query}` : ''}`);
      if (res.ok) {
        const data = await res.json();
        setAllBooks(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBooksLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const res = await fetch('/api/stats');
      if (res.ok) setStats(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(t('admin_change_role') + '?')) return;

    setRoleUpdateLoading(userId);
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      
      if (res.ok) {
        setUsersList(usersList.map(u => u._id === userId ? { ...u, role: newRole } : u));
        setMessage({ text: t('admin_role_update_success'), type: 'success' });
      } else {
        const data = await res.json();
        setMessage({ text: data.message || t('admin_role_update_error'), type: 'error' });
      }
    } catch (e) {
      console.error(e);
      setMessage({ text: 'Network error', type: 'error' });
    } finally {
      setRoleUpdateLoading(null);
    }
  };

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const res = await fetch('/api/users');
      if (res.ok) setUsersList(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.role === 'admin') {
      fetchBorrows();
      fetchAllBooks();
      fetchStats();
      fetchUsers();
    }
  }, [session]);

  useEffect(() => {
    if (activeAdminTab === 'books') {
      const delayDebounceFn = setTimeout(() => {
        fetchAllBooks(booksSearch);
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    }
  }, [booksSearch, activeAdminTab]);

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm(t('admin_delete_confirm'))) return;
    
    setDeleteLoading(bookId);
    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.message || t('admin_delete_error'));
      } else {
        fetchAllBooks(booksSearch); // Refresh list
      }
    } catch (error) {
      alert('Network error.');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleReturnAction = async (borrowId: string) => {
    setReturnLoading(borrowId);
    try {
      const res = await fetch(`/api/borrows/${borrowId}/return`, {
        method: 'POST',
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.message || t('admin_return_error'));
      } else {
        fetchBorrows();
      }
    } catch (error) {
      alert('Network error.');
    } finally {
      setReturnLoading(null);
    }
  };

  const { t } = useTranslation('common');

  if (status === 'loading') return <div className="p-10 text-center">{t('loading')}</div>;
  if (!session || session.user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <h2 className="text-2xl font-bold text-red-600">{t('admin_access_denied')}</h2>
        <p className="mt-2">{t('admin_access_denied_desc')}</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const payload = activeTab === 'add-isbn' 
        ? { isbn, category, manual: false }
        : { isbn, title, author, category, coverUrl, manual: true };

      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || 'Operation failed');
      }
      
      setMessage({ text: t('admin_add_success'), type: 'success' });
      // clear form
      setIsbn('');
      setTitle('');
      setAuthor('');
      setCategory('');
      setCoverUrl('');
      
    } catch (error: any) {
      setMessage({ text: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    setSeedLoading(true);
    setSeedMessage({ text: '', type: '' });
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || t('admin_seed_error'));
      }
      setSeedMessage({ text: data.message, type: 'success' });
    } catch (error: any) {
      setSeedMessage({ text: error.message, type: 'error' });
    } finally {
      setSeedLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between space-x-3 mb-6">
        <div className="flex items-center space-x-3">
          <Settings className="w-8 h-8 text-[#5A5A40]" />
          <h1 className="text-3xl font-serif font-semibold text-[#4A4A3A] tracking-tight">{t('admin_dashboard')}</h1>
        </div>
      </div>

      <div className="flex space-x-2 mb-8 bg-white p-2 rounded-2xl shadow-sm border border-[#E5E2D9] overflow-x-auto print:hidden">
        <button
          onClick={() => setActiveAdminTab('overview')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
            activeAdminTab === 'overview' 
              ? 'bg-[#F9F7F2] text-[#5A5A40] shadow-sm' 
              : 'text-[#9E9E9E] hover:bg-[#F0EEE6] hover:text-[#7B8C7D]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>{t('admin_overview')}</span>
        </button>
        <button
          onClick={() => setActiveAdminTab('borrows')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
            activeAdminTab === 'borrows' 
              ? 'bg-[#F9F7F2] text-[#5A5A40] shadow-sm' 
              : 'text-[#9E9E9E] hover:bg-[#F0EEE6] hover:text-[#7B8C7D]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{t('admin_manage_borrows')}</span>
        </button>
        <button
          onClick={() => setActiveAdminTab('users')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
            activeAdminTab === 'users' 
              ? 'bg-[#F9F7F2] text-[#5A5A40] shadow-sm' 
              : 'text-[#9E9E9E] hover:bg-[#F0EEE6] hover:text-[#7B8C7D]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t('admin_users')}</span>
        </button>
        <button
          onClick={() => setActiveAdminTab('books')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
            activeAdminTab === 'books' 
              ? 'bg-[#F9F7F2] text-[#5A5A40] shadow-sm' 
              : 'text-[#9E9E9E] hover:bg-[#F0EEE6] hover:text-[#7B8C7D]'
          }`}
        >
          <Library className="w-4 h-4" />
          <span>{t('admin_inventory')}</span>
        </button>
        <button
          onClick={() => setActiveAdminTab('add-book')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
            activeAdminTab === 'add-book' 
              ? 'bg-[#F9F7F2] text-[#5A5A40] shadow-sm' 
              : 'text-[#9E9E9E] hover:bg-[#F0EEE6] hover:text-[#7B8C7D]'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t('admin_add_book')}</span>
        </button>
        <button
          onClick={() => setActiveAdminTab('tools')}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap ${
            activeAdminTab === 'tools' 
              ? 'bg-[#F9F7F2] text-[#5A5A40] shadow-sm' 
              : 'text-[#9E9E9E] hover:bg-[#F0EEE6] hover:text-[#7B8C7D]'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>{t('admin_db_tools')}</span>
        </button>

      </div>

      {activeAdminTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E2D9]">
              <div className="flex justify-between items-start mb-4">
                <div className="text-[#9E9E9E] font-medium text-sm">Total Books</div>
                <Library className="w-5 h-5 text-[#7B8C7D]" />
              </div>
              {statsLoading ? <div className="h-8 bg-[#F0EEE6] animate-pulse rounded w-16 mb-2"></div> : <div className="text-3xl font-serif font-bold text-[#4A4A3A] mb-1">{stats?.totalBooks || 0}</div>}
              <div className="text-xs text-[#9E9E9E]">In inventory</div>
            </div>
            
            <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E2D9]">
              <div className="flex justify-between items-start mb-4">
                <div className="text-[#9E9E9E] font-medium text-sm">Active Borrows</div>
                <BookOpen className="w-5 h-5 text-[#5A5A40]" />
              </div>
              {statsLoading ? <div className="h-8 bg-[#F0EEE6] animate-pulse rounded w-16 mb-2"></div> : <div className="text-3xl font-serif font-bold text-[#4A4A3A] mb-1">{stats?.activeBorrows || 0}</div>}
              <div className="text-xs text-[#9E9E9E]">Books out right now</div>
            </div>
            
            <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E2D9]">
              <div className="flex justify-between items-start mb-4">
                <div className="text-[#9E9E9E] font-medium text-sm">Overdue Returns</div>
                <AlertTriangle className="w-5 h-5 text-[#C08C5D]" />
              </div>
              {statsLoading ? <div className="h-8 bg-[#F0EEE6] animate-pulse rounded w-16 mb-2"></div> : <div className="text-3xl font-serif font-bold text-[#C08C5D] mb-1">{stats?.overdueBorrows || 0}</div>}
              <div className="text-xs text-[#9E9E9E]">Needs attention</div>
            </div>

            <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E2D9]">
              <div className="flex justify-between items-start mb-4">
                <div className="text-[#9E9E9E] font-medium text-sm">Total Users</div>
                <Users className="w-5 h-5 text-[#7B8C7D]" />
              </div>
              {statsLoading ? <div className="h-8 bg-[#F0EEE6] animate-pulse rounded w-16 mb-2"></div> : <div className="text-3xl font-serif font-bold text-[#4A4A3A] mb-1">{stats?.totalUsers || 0}</div>}
              <div className="text-xs text-[#9E9E9E]">Registered accounts</div>
            </div>
          </div>
          
          <div className="bg-[#F9F7F2] border border-[#E5E2D9] rounded-[24px] p-8 flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h3 className="text-lg font-serif font-semibold text-[#4A4A3A] mb-2">Quick Actions</h3>
              <p className="text-sm text-[#9E9E9E]">Jump straight to managing your library.</p>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setActiveAdminTab('add-book')}
                className="bg-[#5A5A40] text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#4A4A3A] transition-colors flex items-center space-x-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Book</span>
              </button>
              <button 
                onClick={() => setActiveAdminTab('borrows')}
                className="bg-white border border-[#E5E2D9] text-[#4A4A3A] px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#F0EEE6] transition-colors flex items-center space-x-2"
              >
                <Clock className="w-4 h-4" />
                <span>Returns</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeAdminTab === 'users' && (
        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-[#E5E2D9]">
          <h2 className="text-xl font-serif font-semibold mb-6 flex items-center space-x-2 text-[#4A4A3A]">
            <Users className="w-5 h-5 text-[#7B8C7D]" />
            <span>Registered Users</span>
          </h2>

          {usersLoading ? (
            <div className="flex justify-center py-20">
              <RotateCcw className="w-8 h-8 text-[#9E9E9E] animate-spin" />
            </div>
          ) : usersList.length > 0 ? (
            <div className="overflow-x-auto border border-[#E5E2D9] rounded-[24px]">
              <table className="min-w-full divide-y divide-[#F0EEE6]">
                <thead className="bg-[#F9F7F2]">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('admin_users_name')}</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('admin_users_email')}</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('admin_users_role')}</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('admin_users_joined')}</th>
                    <th className="px-6 py-4 text-right text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">{t('profile_action')}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[#F0EEE6] text-sm lg:text-base">
                  {usersList.map((user) => (
                    <tr key={user._id} className="hover:bg-[#F9F7F2] transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-semibold text-[#4A4A3A]">{user.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#9E9E9E]">{user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.role === 'admin' ? (
                          <span className="inline-flex items-center space-x-1 text-[#5A5A40] bg-[#F9F7F2] border border-[#E5E2D9] px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                            <Shield className="w-3.5 h-3.5" />
                            <span>{t('admin_role_admin')}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-[#9E9E9E] bg-[#F0EEE6] px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                            <Users className="w-3.5 h-3.5" />
                            <span>{t('admin_role_user')}</span>
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#9E9E9E]">
                        {format(new Date(user.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleUpdateRole(user._id, user.role)}
                          disabled={roleUpdateLoading === user._id || (session?.user?.id === user._id)}
                          className="text-xs font-bold text-[#5A5A40] hover:text-[#4A4A3A] disabled:opacity-50 flex items-center justify-end ml-auto space-x-1"
                        >
                          {roleUpdateLoading === user._id ? (
                            <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RotateCcw className="w-3.5 h-3.5" />
                          )}
                          <span>{t('admin_change_role')}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-[#9E9E9E]">No users found.</p>
            </div>
          )}
        </div>
      )}

      {activeAdminTab === 'borrows' && (
        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-[#E5E2D9]">
          <h2 className="text-xl font-serif font-semibold mb-6 flex items-center space-x-2 text-[#4A4A3A]">
            <Users className="w-5 h-5 text-[#7B8C7D]" />
            <span>Recent Borrows</span>
          </h2>

          {borrowsLoading ? (
            <div className="flex justify-center py-20">
              <RotateCcw className="w-8 h-8 text-[#9E9E9E] animate-spin" />
            </div>
          ) : borrows.length > 0 ? (
            <div className="overflow-x-auto border border-[#E5E2D9] rounded-[24px]">
              <table className="min-w-full divide-y divide-[#F0EEE6]">
                <thead className="bg-[#F9F7F2]">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">User</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Book</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Dates</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-right text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[#F0EEE6] text-sm lg:text-base">
                  {borrows.map((record) => {
                    const isOverdue = record.status === 'active' && new Date(record.dueDate) < new Date();
                    
                    return (
                      <tr key={record._id} className="hover:bg-[#F9F7F2] transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-semibold text-[#4A4A3A]">{record.user?.name || 'Unknown User'}</div>
                          <div className="text-sm text-[#9E9E9E]">{record.user?.email || '-'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-[#4A4A3A] line-clamp-1">{record.book?.title || 'Unknown Book'}</div>
                          <div className="text-sm text-[#9E9E9E]">{record.book?.author || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-[#9E9E9E] text-xs mb-1">
                            out: {format(new Date(record.borrowedAt), 'MMM d, yyyy')}
                          </div>
                          <div className={`text-xs ${isOverdue ? 'text-[#C08C5D] font-bold' : 'text-[#5A5A40]'}`}>
                            due: {format(new Date(record.dueDate), 'MMM d, yyyy')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {record.status === 'returned' ? (
                            <span className="inline-flex items-center space-x-1 text-[#5A5A40] bg-[#7B8C7D] bg-opacity-20 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Returned</span>
                            </span>
                          ) : isOverdue ? (
                            <span className="inline-flex items-center space-x-1 text-[#C08C5D] bg-[#F0EEE6] px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Overdue</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-[#7B8C7D] bg-[#F9F7F2] border border-[#E5E2D9] px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Active</span>
                            </span>
                          )}
                          {record.fine > 0 && (
                            <div className="text-xs text-[#C08C5D] mt-2 font-bold block">
                              Fine: {record.fine} PLN
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          {(record.status === 'active' || record.status === 'overdue') && (
                            <button
                              onClick={() => handleReturnAction(record._id)}
                              disabled={returnLoading === record._id}
                              className="bg-[#5A5A40] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#4A4A3A] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7B8C7D] disabled:opacity-50 transition-colors"
                            >
                              {returnLoading === record._id ? 'Processing...' : 'Mark Returned'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10">
              <p className="text-[#9E9E9E]">No borrowing records found.</p>
            </div>
          )}
        </div>
      )}

      {activeAdminTab === 'books' && (
        <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-[#E5E2D9]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-xl font-serif font-semibold flex items-center space-x-2 text-[#4A4A3A]">
              <Library className="w-5 h-5 text-[#7B8C7D]" />
              <span>Library Inventory</span>
            </h2>
            
            <div className="relative w-full md:w-72">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-[#9E9E9E]" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-[#E5E2D9] rounded-full text-sm bg-[#F9F7F2] placeholder-[#9E9E9E] focus:outline-none focus:ring-2 focus:ring-[#7B8C7D] transition-shadow"
                placeholder="Search books..."
                value={booksSearch}
                onChange={(e) => setBooksSearch(e.target.value)}
              />
            </div>
          </div>

          {booksLoading ? (
            <div className="flex justify-center py-20">
              <RotateCcw className="w-8 h-8 text-[#9E9E9E] animate-spin" />
            </div>
          ) : allBooks.length > 0 ? (
             <div className="overflow-x-auto border border-[#E5E2D9] rounded-[24px]">
              <table className="min-w-full divide-y divide-[#F0EEE6]">
                <thead className="bg-[#F9F7F2]">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Book Information</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">ISBN / Category</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Added On</th>
                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-right text-[10px] font-bold text-[#9E9E9E] uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[#F0EEE6] text-sm lg:text-base">
                  {allBooks.map((book) => (
                    <tr key={book._id} className="hover:bg-[#F9F7F2] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[#4A4A3A] line-clamp-1">{book.title}</div>
                        <div className="text-sm text-[#9E9E9E]">{book.author}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-[#4A4A3A] text-sm mb-1">{book.isbn}</div>
                        <div className="text-xs text-[#9E9E9E] uppercase tracking-wider">{book.category}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#9E9E9E]">
                        {format(new Date(book.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {book.isAvailable ? (
                           <span className="inline-flex items-center space-x-1 text-[#5A5A40] bg-[#7B8C7D] bg-opacity-20 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                             <CheckCircle2 className="w-3.5 h-3.5" />
                             <span>Available</span>
                           </span>
                        ) : (
                           <span className="inline-flex items-center space-x-1 text-[#C08C5D] bg-[#F0EEE6] px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                             <AlertTriangle className="w-3.5 h-3.5" />
                             <span>Borrowed</span>
                           </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleDeleteBook(book._id)}
                          disabled={deleteLoading === book._id || !book.isAvailable}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            book.isAvailable
                              ? 'text-[#C08C5D] hover:bg-[#F0EEE6]'
                              : 'text-[#9E9E9E] cursor-not-allowed opacity-50'
                          }`}
                          title={!book.isAvailable ? "Cannot delete borrowed book" : "Delete book"}
                        >
                          {deleteLoading === book._id ? (
                             <RotateCcw className="w-4 h-4 animate-spin" />
                          ) : (
                             <Trash2 className="w-4 h-4" />
                          )}
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
             <div className="text-center py-10">
              <p className="text-[#9E9E9E]">No books found.</p>
            </div>
          )}
        </div>
      )}

      {activeAdminTab === 'add-book' && (
      <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-[#E5E2D9]">
        <h2 className="text-xl font-serif font-semibold mb-6 flex items-center space-x-2 text-[#4A4A3A]">
          <PlusCircle className="w-5 h-5 text-[#7B8C7D]" />
          <span>Add New Book</span>
        </h2>
        
        <div className="flex space-x-4 mb-6 border-b border-[#E5E2D9]">
          <button
            className={`pb-3 text-sm font-semibold transition-colors ${activeTab === 'add-isbn' ? 'border-b-2 border-[#5A5A40] text-[#5A5A40]' : 'text-[#9E9E9E] hover:text-[#7B8C7D]'}`}
            onClick={() => setActiveTab('add-isbn')}
          >
            By ISBN (Open Library)
          </button>
          <button
            className={`pb-3 text-sm font-semibold transition-colors ${activeTab === 'add-manual' ? 'border-b-2 border-[#5A5A40] text-[#5A5A40]' : 'text-[#9E9E9E] hover:text-[#7B8C7D]'}`}
            onClick={() => setActiveTab('add-manual')}
          >
            Manual Entry
          </button>
        </div>

        {message.text && (
          <div className={`p-4 rounded-xl mb-6 text-sm ${message.type === 'success' ? 'bg-[#F9F7F2] text-[#7B8C7D] border border-[#E5E2D9]' : 'bg-[#F0EEE6] text-[#C08C5D] border border-[#E5E2D9]'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-[#5A5A40] mb-1">ISBN Number</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B8C7D] transition-all"
                placeholder="e.g. 9780451524935"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#5A5A40] mb-1">Category</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B8C7D] transition-all"
                placeholder="e.g. Science Fiction"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
          </div>

          {activeTab === 'add-manual' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-[#5A5A40] mb-1">Title</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B8C7D] transition-all"
                    placeholder="Book Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#5A5A40] mb-1">Author</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B8C7D] transition-all"
                    placeholder="Author Name"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#5A5A40] mb-1">Cover Image URL (Optional)</label>
                <input
                  type="url"
                  className="w-full px-4 py-2.5 bg-[#F9F7F2] border border-[#E5E2D9] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7B8C7D] transition-all"
                  placeholder="https://example.com/image.jpg"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto flex items-center justify-center space-x-2 bg-[#5A5A40] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#4A4A3A] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#5A5A40] disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  {activeTab === 'add-isbn' ? <Search className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  <span>{activeTab === 'add-isbn' ? 'Fetch & Add Book' : 'Save Book'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      )}

      {activeAdminTab === 'tools' && (
      <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-sm border border-[#E5E2D9]">
        <h2 className="text-xl font-serif font-semibold mb-6 flex items-center space-x-2 text-[#4A4A3A]">
          <Database className="w-5 h-5 text-[#7B8C7D]" />
          <span>Database Tools</span>
        </h2>
        
        <p className="text-sm text-[#9E9E9E] mb-6">
          Use these tools to populate your library with sample data quickly. This is useful for testing or setting up your project.
        </p>

        {seedMessage.text && (
          <div className={`p-4 rounded-xl mb-6 text-sm ${seedMessage.type === 'success' ? 'bg-[#F9F7F2] text-[#7B8C7D] border border-[#E5E2D9]' : 'bg-[#F0EEE6] text-[#C08C5D] border border-[#E5E2D9]'}`}>
            {seedMessage.text}
          </div>
        )}

        <button
          onClick={handleSeedData}
          disabled={seedLoading}
          className="w-full md:w-auto flex items-center justify-center space-x-2 bg-white text-[#4A4A3A] border border-[#E5E2D9] px-6 py-3 rounded-xl font-semibold hover:bg-[#F9F7F2] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7B8C7D] disabled:opacity-50 transition-colors"
        >
          {seedLoading ? (
            <span>Seeding Database...</span>
          ) : (
            <>
              <ServerCrash className="w-4 h-4" />
              <span>Load Sample Books (Seed Data)</span>
            </>
          )}
        </button>
      </div>
      )}
    </div>
  );
}
