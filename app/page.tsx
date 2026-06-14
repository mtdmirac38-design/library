'use client';

import Link from 'next/link';
import { BookOpen, Search, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation('common');

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-[#4A4A3A] mb-6 font-serif">
          {t('home_title')}{' '}
          <span className="italic text-[#7B8C7D]">{t('home_title_emphasis')}</span>{' '}
          {t('home_title_suffix')}
        </h1>
        <p className="text-xl text-[#9E9E9E] mb-10 max-w-2xl mx-auto">
          {t('home_subtitle')}
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/books" 
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-[#5A5A40] text-white px-8 py-4 rounded-full font-semibold hover:bg-[#4A4A3A] transition-colors"
          >
            <Search className="w-5 h-5" />
            <span>{t('home_search_cta')}</span>
          </Link>
          <Link 
            href="/register" 
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white text-[#4A4A3A] border border-[#E5E2D9] px-8 py-4 rounded-full font-semibold hover:bg-[#F9F7F2] transition-colors"
          >
            <span>{t('home_join_cta')}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

      <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto w-full">
        <div className="bg-white p-8 rounded-[24px] border border-[#E5E2D9] shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-[#F0EEE6] rounded-full flex items-center justify-center mb-4 text-[#7B8C7D]">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-semibold text-[#4A4A3A] mb-2">{t('home_card1_title')}</h3>
          <p className="text-[#9E9E9E] text-sm">{t('home_card1_desc')}</p>
        </div>
        <div className="bg-white p-8 rounded-[24px] border border-[#E5E2D9] shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-[#F0EEE6] rounded-full flex items-center justify-center mb-4 text-[#7B8C7D]">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-semibold text-[#4A4A3A] mb-2">{t('home_card2_title')}</h3>
          <p className="text-[#9E9E9E] text-sm">{t('home_card2_desc')}</p>
        </div>
        <div className="bg-white p-8 rounded-[24px] border border-[#E5E2D9] shadow-sm flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-[#F0EEE6] rounded-full flex items-center justify-center mb-4 text-[#7B8C7D]">
            <ArrowRight className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-semibold text-[#4A4A3A] mb-2">{t('home_card3_title')}</h3>
          <p className="text-[#9E9E9E] text-sm">{t('home_card3_desc')}</p>
        </div>
      </div>
    </div>
  );
}
