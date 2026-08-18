import React, { useState } from 'react';
import { GraduationCap, Search, User, Shield, Sun, Moon, BookOpen, Award, Layers, LogOut, Compass, Sparkles, Settings } from 'lucide-react';
import { Student, SearchResult } from '../types';
import { api } from '../lib/api';

interface NavbarProps {
  student: Student | null;
  onOpenAuth: () => void;
  onNavigate: (route: string) => void;
  currentRoute: string;
  dark: boolean;
  onToggleDark: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  student,
  onOpenAuth,
  onNavigate,
  currentRoute,
  dark,
  onToggleDark,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults(null);
      setShowSearchResults(false);
      return;
    }
    setIsSearching(true);
    setShowSearchResults(true);
    try {
      const res = await api.search(query);
      setSearchResults(res);
    } catch {
      setSearchResults(null);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <header
      className="md:!hidden sticky top-0 z-40 w-full backdrop-blur-xl animate-fade-in-down shadow-sm"
      style={{
        background: dark ? 'rgba(20, 15, 31, 0.92)' : 'rgba(245, 243, 238, 0.92)',
        borderBottom: '1.5px solid var(--border-olive)',
      }}
    >
      <div className="px-4 h-16 flex items-center justify-between gap-3 relative overflow-hidden">
        {/* Ambient blur glow */}
        <div
          className="absolute -top-16 left-1/3 w-56 h-56 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--olive-2), transparent 70%)' }}
        />

        {/* Brand Header for Mobile */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 text-right hover:opacity-95 transition-all duration-300 active:scale-95 group relative z-10"
        >
          <div className="relative">
            <div
              className="absolute inset-0 rounded-xl blur-md opacity-0 group-hover:opacity-80 transition-opacity duration-500"
              style={{ background: 'linear-gradient(135deg, var(--olive-1), var(--olive-3))' }}
            />
            <div className="relative w-9.5 h-9.5 rounded-xl flex items-center justify-center shadow-lg text-white olive-gradient overflow-hidden">
              <GraduationCap className="w-5 h-5 relative z-10 animate-bounce-soft" />
              <div className="absolute inset-0 bg-white/10 animate-pulse-glow" />
            </div>
          </div>
          <div className="text-right leading-tight">
            <span className="text-sm font-extrabold tracking-tight olive-gradient-text block">
              منصة تعلم الذكية
            </span>
            <span className="text-[9px] flex items-center gap-0.5" style={{ color: 'var(--text-muted)' }}>
              <Sparkles className="w-2 h-2 animate-pulse" style={{ color: 'var(--olive-2)' }} />
              تعليم وتقييم متكامل
            </span>
          </div>
        </button>

        {/* Action icons for Mobile Navbar */}
        <div className="relative z-10 flex items-center gap-2">
          {/* Mobile search toggle trigger */}
          <div className="relative group">
            <div
              className="absolute inset-0 rounded-xl blur-md opacity-0 group-focus-within:opacity-60 transition-opacity duration-500"
              style={{ background: 'linear-gradient(90deg, var(--olive-1), var(--olive-3))' }}
            />
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => searchQuery.trim() && setShowSearchResults(true)}
                placeholder="🔍 بحث..."
                className="w-28 sm:w-44 rounded-xl pr-8.5 pl-2.5 py-2 text-xs outline-none transition-all duration-300 focus:ring-2 focus:ring-offset-1"
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                }}
              />
              <Search
                className={`w-3.5 h-3.5 absolute right-2.5 top-2.5 pointer-events-none transition-all duration-300 ${isSearching ? 'animate-spin' : ''}`}
                style={{ color: 'var(--text-muted)' }}
              />
            </div>

            {/* Mobile Dropdown Search Results */}
            {showSearchResults && searchResults && (
              <div
                className="absolute top-full left-0 mt-2 w-72 rounded-2xl shadow-2xl overflow-hidden z-50 text-xs animate-scale-in"
                style={{
                  background: 'var(--bg-card)',
                  border: '1.5px solid var(--border-olive)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <div
                  className="p-2.5 flex justify-between items-center"
                  style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-surface)' }}
                >
                  <div className="flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" style={{ color: 'var(--olive-1)' }} />
                    <span className="font-bold text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                      نتائج البحث
                    </span>
                  </div>
                  <button
                    onClick={() => setShowSearchResults(false)}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-lg transition hover:scale-105"
                    style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                  >
                    إغلاق
                  </button>
                </div>

                <div className="max-h-64 overflow-y-auto p-2 space-y-1.5">
                  {searchResults.subjects.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => { onNavigate(`/subjects/${sub.id}`); setShowSearchResults(false); }}
                      className="w-full text-right p-2 rounded-xl block text-[11px] transition hover:scale-[1.01]"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      <div className="font-semibold">
                        <BookOpen className="w-3 h-3 inline-block ml-1" style={{ color: 'var(--olive-1)' }} />
                        {sub.name}
                      </div>
                      <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{sub.stage?.name}</div>
                    </button>
                  ))}
                  {searchResults.lectures.map((lec) => (
                    <button
                      key={lec.id}
                      onClick={() => { onNavigate(`/lectures/${lec.id}`); setShowSearchResults(false); }}
                      className="w-full text-right p-2 rounded-xl block text-[11px] transition hover:scale-[1.01]"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      <div className="font-semibold">
                        <BookOpen className="w-3 h-3 inline-block ml-1" style={{ color: 'var(--olive-2)' }} />
                        {lec.title}
                      </div>
                      <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{lec.subject?.name} • PDF</div>
                    </button>
                  ))}
                  {searchResults.quizzes.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => { onNavigate(`/quizzes/${q.id}`); setShowSearchResults(false); }}
                      className="w-full text-right p-2 rounded-xl block text-[11px] transition hover:scale-[1.01]"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      <div className="font-semibold">
                        <Award className="w-3 h-3 inline-block ml-1" style={{ color: 'var(--olive-3)' }} />
                        {q.title}
                      </div>
                      <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{q.subject?.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theme Switcher button */}
          <button
            onClick={onToggleDark}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-500 shrink-0 hover:scale-110 active:scale-90 group"
            style={{ background: 'var(--bg-surface)', border: '1.5px solid var(--border-olive)' }}
            title={dark ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            <div className="transition-all duration-500 group-hover:rotate-180">
              {dark ? (
                <Sun className="w-4 h-4 animate-pulse-glow" style={{ color: 'var(--olive-3)' }} />
              ) : (
                <Moon className="w-4 h-4" style={{ color: 'var(--olive-1)' }} />
              )}
            </div>
            <div
              className="absolute inset-0 rounded-xl blur-sm opacity-0 group-hover:opacity-70 transition-opacity"
              style={{ background: 'linear-gradient(135deg, var(--olive-1), var(--olive-3))' }}
            />
          </button>
        </div>
      </div>
    </header>
  );
};
