'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
  const { data: session } = useSession();
  const { t, i18n } = useTranslation('common');

  const changeLanguage = (lang: string) => {
    void i18n.changeLanguage(lang);
  };

  // Aktif dili belirleyelim, varsayılan 'en'
  const currentLang = i18n.resolvedLanguage || i18n.language || 'en';

  return (
    <nav className="h-20 border-b border-[#E5E2D9] px-4 md:px-8 flex items-center justify-between bg-white/70 backdrop-blur-xl sticky top-0 z-50 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] transition-all">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        
        {/* --- LOGO ALANI --- */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-xl flex items-center justify-center text-white font-serif italic text-2xl shadow-sm group-hover:scale-105 transition-transform duration-300">
            A
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#4A4A3A] group-hover:text-[#5A5A40] transition-colors">
            Alexandria
          </h1>
        </Link>

        {/* --- SAĞ MENÜ ALANI --- */}
        <div className="flex items-center gap-5 sm:gap-7">
          
          {/* Linkler */}
          <Link href="/books" className="text-sm font-semibold text-[#7B8C7D] hover:text-[#5A5A40] transition-colors">
            {t('nav_books')}
          </Link>

          {/* Modern Dil Seçici (Pill Tasarımı) */}
          <div className="hidden sm:flex items-center bg-[#F4F3F0] p-1 rounded-full border border-[#E5E2D9]">
            <button
              onClick={() => changeLanguage('en')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
                currentLang === 'en' 
                  ? 'bg-white text-[#5A5A40] shadow-sm' 
                  : 'text-[#9CA3AF] hover:text-[#7B8C7D]'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => changeLanguage('tr')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
                currentLang === 'tr' 
                  ? 'bg-white text-[#5A5A40] shadow-sm' 
                  : 'text-[#9CA3AF] hover:text-[#7B8C7D]'
              }`}
            >
              TR
            </button>
            <button
              onClick={() => changeLanguage('pl')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
                currentLang === 'pl' 
                  ? 'bg-white text-[#5A5A40] shadow-sm' 
                  : 'text-[#9CA3AF] hover:text-[#7B8C7D]'
              }`}
            >
              PL
            </button>
          </div>


          {/* Dikey Ayırıcı */}
          <div className="hidden sm:block w-px h-6 bg-[#E5E2D9]"></div>

          {/* Kullanıcı / Auth Alanı */}
          {session ? (
            <div className="flex items-center gap-4">
              {session.user?.role === 'admin' && (
                <Link href="/admin" className="text-sm font-semibold text-[#C08C5D] hover:text-[#a0744b] transition-colors hidden md:block">
                  {t('nav_admin')}
                </Link>
              )}
              
              <Link href="/profile" className="flex items-center gap-3 group">
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7B8C7D] group-hover:text-[#5A5A40] transition-colors">
                    {session.user?.role || 'User'}
                  </p>
                  <p className="text-sm font-semibold text-[#4A4A3A] group-hover:text-[#1a1a1a] transition-colors">
                    {session.user?.name}
                  </p>
                </div>
                {/* Profil Avatarı - Gradient Çerçeveli */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7B8C7D] to-[#5A5A40] p-[2px] shadow-sm group-hover:shadow-md transition-all duration-300">
                  <div className="w-full h-full rounded-full border-2 border-white bg-white flex items-center justify-center overflow-hidden">
                    <span className="text-[#5A5A40] text-sm font-bold">
                      {session.user?.name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                </div>
              </Link>
              
              <button 
                onClick={() => signOut()}
                className="flex items-center justify-center w-10 h-10 rounded-full text-[#C08C5D] bg-[#F4F3F0] hover:bg-[#ffece0] hover:text-[#d97736] transition-all duration-200 shadow-sm"
                title="Sign out"
              >
                <LogOut className="w-[18px] h-[18px]" strokeWidth={2.5} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-semibold text-[#7B8C7D] hover:text-[#5A5A40] px-3 py-2 transition-colors">
                {t('nav_login')}
              </Link>
              <Link href="/register" className="bg-[#5A5A40] text-white px-6 py-2.5 rounded-full font-semibold text-sm hover:bg-[#4A4A3A] shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
                {t('nav_signup')}
              </Link>
            </div>
          )}
        </div>
        
      </div>
    </nav>
  );
}