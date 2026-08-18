import React, { useState } from 'react';
import {
  GraduationCap, Home, Layers, Award, User, Shield, Sun, Moon, Search, BookOpen, LogOut, ChevronLeft, Sparkles,
  Zap, Target, BarChart3, Compass, Star, Rocket, Settings
} from 'lucide-react';
import { AdminUser, Student, SearchResult } from '../types';
import { api } from '../lib/api';

interface SidebarProps {
  student: Student | null;
  admin: AdminUser | null;
  onOpenAuth: () => void;
  onNavigate: (route: string) => void;
  currentRoute: string;
  dark: boolean;
  onToggleDark: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  student,
  admin,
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

  const navItems = [
    { label: 'الرئيسية', route: '/', icon: Home, desc: 'الصفحة الرئيسية', badge: null, glow: 'from-purple-500 to-indigo-500' },
    { label: 'المراحل والمواد', route: '/stages', icon: Layers, desc: 'تصفح المحاضرات والمناهج', badge: null, glow: 'from-violet-500 to-purple-500' },
    { label: 'الاختبارات التفاعلية', route: '/quizzes', icon: Award, desc: 'بنك الأسئلة والتقييم', badge: 'جديد', glow: 'from-fuchsia-500 to-pink-500' },
    ...(admin ? [{ label: 'لوحة الإدارة', route: '/admin', icon: Shield, desc: 'إدارة المنصة', badge: null, glow: 'from-amber-500 to-orange-500' }] : []),
  ];

  const isActive = (route: string) =>
    route === '/' ? currentRoute === '/' : currentRoute.startsWith(route);

  return (
    <aside
      className="hidden md:flex flex-col w-76 fixed top-0 right-0 h-screen z-30 transition-all border-l overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-base) 40%, var(--bg-surface) 100%)',
        borderColor: 'var(--border-olive)',
        boxShadow: '-8px 0 40px -20px rgba(167, 139, 250, 0.25)',
      }}
    >
      {/* Ambient glow decoration */}
      <div
        className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none animate-spin-slow"
        style={{
          background: 'conic-gradient(from 90deg, var(--olive-1), transparent, var(--olive-3), transparent, var(--olive-2))',
          top: '-120px', right: '-80px',
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, var(--olive-2), transparent 70%)',
          bottom: '-80px', left: '-40px',
        }}
      />

      {/* Brand Header */}
      <div
        className="relative p-5 flex items-center justify-between backdrop-blur-sm"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3 text-right hover:opacity-95 transition-transform duration-500 active:scale-95 group"
        >
          <div className="relative">
            <div
              className="absolute inset-0 rounded-2xl blur-md opacity-60 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: 'linear-gradient(135deg, var(--olive-1), var(--olive-3))' }}
            />
            <div className="relative w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg text-white olive-gradient overflow-hidden">
              <GraduationCap className="w-6 h-6 relative z-10 animate-float" />
              <div className="absolute inset-0 bg-white/10 animate-pulse-glow" />
            </div>
          </div>
          <div className="relative">
            <span className="text-base font-extrabold tracking-tight olive-gradient-text block">
              منصة تعلم الذكية
            </span>
            <div className="flex items-center gap-1 mt-0.5">
              <Sparkles className="w-2.5 h-2.5 animate-pulse" style={{ color: 'var(--olive-2)' }} />
              <p className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                منظومة تعليم واختبارات متكاملة
              </p>
            </div>
          </div>
        </button>

        {/* Dark/Light Toggle with advanced animation */}
        <button
          onClick={onToggleDark}
          className="relative p-2 rounded-xl transition-all duration-500 hover:scale-110 active:scale-90 group"
          style={{
            background: 'var(--bg-surface)',
            border: '1.5px solid var(--border-olive)',
          }}
          title={dark ? 'التحويل للوضع النهاري' : 'التحويل للوضع الليلي'}
        >
          <div className="transition-all duration-500 group-hover:rotate-180">
            {dark ? (
              <Sun className="w-4 h-4 animate-pulse-glow" style={{ color: 'var(--olive-3)' }} />
            ) : (
              <Moon className="w-4 h-4" style={{ color: 'var(--olive-1)' }} />
            )}
          </div>
        </button>
      </div>

      {/* Global Sidebar Search with animation */}
      <div className="p-4 relative">
        <div className="relative group">
          <div
            className="absolute inset-0 rounded-xl opacity-0 group-focus-within:opacity-70 blur-md transition-opacity duration-500 -z-10"
            style={{ background: 'linear-gradient(90deg, var(--olive-1), var(--olive-3))' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => searchQuery.trim() && setShowSearchResults(true)}
            placeholder="🔍 ابحث عن مادة، محاضرة أو اختبار..."
            className="relative w-full rounded-xl pr-10 pl-3 py-2.5 text-xs outline-none transition-all duration-300 focus:ring-2 focus:ring-offset-2"
            style={{
              background: 'var(--bg-surface)',
              border: '1.5px solid var(--border)',
              color: 'var(--text-primary)',
            }}
          />
          <Search
            className={`w-3.5 h-3.5 absolute right-3 top-3 pointer-events-none transition-all duration-300 ${isSearching ? 'animate-spin' : ''}`}
            style={{ color: 'var(--text-muted)' }}
          />
          {!searchQuery && (
            <kbd
              className="absolute left-2 top-2.5 px-1.5 py-0.5 text-[9px] rounded-md font-bold"
              style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}
            >
              ⌘K
            </kbd>
          )}
        </div>

        {/* Search Results Popup */}
        {showSearchResults && searchResults && (
          <div
            className="absolute top-full right-4 left-4 mt-2 rounded-2xl shadow-2xl overflow-hidden z-50 text-xs animate-scale-in"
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

            <div className="max-h-72 overflow-y-auto p-2.5 space-y-2">
              {searchResults.subjects.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[9px] font-bold uppercase tracking-wider px-2" style={{ color: 'var(--text-muted)' }}>
                    📚 المواد الدراسية
                  </p>
                  {searchResults.subjects.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => { onNavigate(`/subjects/${sub.id}`); setShowSearchResults(false); }}
                      className="w-full text-right p-2 rounded-xl block hover:scale-[1.01] transition-all duration-200 text-[11px] group"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-bold group-hover:translate-x-[-3px] transition-transform">
                          <BookOpen className="w-3 h-3 inline-block ml-1" style={{ color: 'var(--olive-1)' }} />
                          {sub.name}
                        </div>
                        <span className="text-[9px] px-2 py-0.5 rounded-full" style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}>
                          {sub.stage?.name}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.lectures.length > 0 && (
                <div className="space-y-1 pt-1">
                  <p className="text-[9px] font-bold uppercase tracking-wider px-2" style={{ color: 'var(--text-muted)' }}>
                    📄 المحاضرات (PDF)
                  </p>
                  {searchResults.lectures.map((lec) => (
                    <button
                      key={lec.id}
                      onClick={() => { onNavigate(`/lectures/${lec.id}`); setShowSearchResults(false); }}
                      className="w-full text-right p-2 rounded-xl block hover:scale-[1.01] transition-all duration-200 text-[11px] group"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-semibold group-hover:translate-x-[-3px] transition-transform">
                          <BookOpen className="w-3 h-3 inline-block ml-1" style={{ color: 'var(--olive-2)' }} />
                          {lec.title}
                        </div>
                        <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>PDF</span>
                      </div>
                      <div className="text-[9px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{lec.subject?.name}</div>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.quizzes.length > 0 && (
                <div className="space-y-1 pt-1">
                  <p className="text-[9px] font-bold uppercase tracking-wider px-2" style={{ color: 'var(--text-muted)' }}>
                    📝 الاختبارات
                  </p>
                  {searchResults.quizzes.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => { onNavigate(`/quizzes/${q.id}`); setShowSearchResults(false); }}
                      className="w-full text-right p-2 rounded-xl block hover:scale-[1.01] transition-all duration-200 text-[11px] group"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-semibold group-hover:translate-x-[-3px] transition-transform">
                          <Award className="w-3 h-3 inline-block ml-1" style={{ color: 'var(--olive-3)' }} />
                          {q.title}
                        </div>
                        <span className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{q._count?.quizQuestions || 0} سؤال</span>
                      </div>
                      <div className="text-[9px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{q.subject?.name}</div>
                    </button>
                  ))}
                </div>
              )}
              {searchResults.subjects.length === 0 &&
                searchResults.lectures.length === 0 &&
                searchResults.quizzes.length === 0 && (
                  <div className="p-6 text-center text-[11px] rounded-xl" style={{ background: 'var(--bg-muted)', color: 'var(--text-muted)' }}>
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>لا توجد نتائج تطابق بحثك</p>
                    <p className="text-[9px] mt-1">جرّب كلمات أخرى أكثر وضوحاً</p>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>

      {/* Main Desktop Navigation Links */}
      <div className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto pr-2">
        <div className="flex items-center gap-1.5 px-2 mb-2">
          <div className="h-[1px] flex-1" style={{ background: 'var(--border)' }} />
          <span className="text-[9px] font-black uppercase tracking-[0.15em]" style={{ color: 'var(--text-muted)' }}>
            القائمة الرئيسية
          </span>
          <div className="h-[1px] flex-1" style={{ background: 'var(--border)' }} />
        </div>

        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const active = isActive(item.route);
          return (
            <button
              key={item.route}
              onClick={() => onNavigate(item.route)}
              className="relative w-full flex items-center justify-between px-3.5 py-3.5 rounded-2xl text-xs font-semibold transition-all duration-300 group text-right overflow-hidden"
              style={{
                background: active ? 'var(--olive-glow)' : 'transparent',
                color: active ? 'var(--olive-1)' : 'var(--text-primary)',
                border: active ? '1.5px solid var(--border-olive)' : '1.5px solid transparent',
                animationDelay: `${idx * 60}ms`,
              }}
            >
              {/* Active gradient line (right) */}
              {active && (
                <>
                  <div
                    className="absolute top-1 bottom-1 right-0.5 w-1 rounded-full animate-pulse-glow"
                    style={{ background: `linear-gradient(180deg, ${dark ? 'var(--olive-2)' : 'var(--olive-1)'}, var(--olive-4))` }}
                  />
                  <div
                    className="absolute top-1/2 right-2 -translate-y-1/2 w-32 h-32 rounded-full opacity-20 blur-2xl pointer-events-none"
                    style={{ background: `radial-gradient(circle, var(--olive-1), transparent 70%)` }}
                  />
                </>
              )}

              {/* Hover shimmer */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-0 transition-transform duration-700 pointer-events-none"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)' }}
              />

              <div className="relative flex items-center gap-3">
                <div className="relative">
                  <div
                    className={`absolute inset-0 rounded-xl blur-md opacity-0 group-hover:opacity-50 ${active ? 'opacity-70' : ''} transition-opacity duration-500`}
                    style={{ background: `linear-gradient(135deg, ${dark ? 'var(--olive-2)' : 'var(--olive-1)'}, var(--olive-4))` }}
                  />
                  <div
                    className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-110 group-hover:rotate-6'}`}
                    style={{
                      background: active ? 'linear-gradient(135deg, var(--olive-1), var(--olive-3))' : 'var(--bg-surface)',
                      color: active ? '#ffffff' : 'var(--olive-2)',
                      boxShadow: active ? '0 4px 14px -4px rgba(167,139,250,0.4)' : 'none',
                    }}
                  >
                    <Icon className={`w-4.5 h-4.5 ${active ? 'animate-bounce-soft' : ''}`} />
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-bold text-[11.5px] transition-all ${active ? 'translate-x-[-1px]' : ''}`}>
                    {item.label}
                  </div>
                  <div className="text-[9.5px] font-normal leading-tight mt-0.5" style={{ color: active ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                    {item.desc}
                  </div>
                </div>
              </div>

              <div className="relative flex items-center gap-1.5">
                {item.badge && (
                  <span
                    className="text-[9px] font-black px-1.5 py-0.5 rounded-full animate-bounce-soft"
                    style={{
                      background: 'linear-gradient(135deg, #ec4899, #ef4444)',
                      color: '#fff',
                      boxShadow: '0 3px 8px -3px rgba(236,72,153,0.6)',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
                <ChevronLeft
                  className={`w-4 h-4 transition-all duration-300 ${active ? 'translate-x-[-3px] animate-pulse-glow' : 'opacity-0 group-hover:opacity-100 group-hover:translate-x-[-3px]'}`}
                  style={{ color: 'var(--olive-1)' }}
                />
              </div>
            </button>
          );
        })}

        {/* Premium Features Section */}
        <div className="my-4" />
        <div className="flex items-center gap-1.5 px-2 mb-2">
          <Star className="w-2.5 h-2.5" style={{ color: 'var(--olive-2)' }} />
          <span className="text-[9px] font-black uppercase tracking-[0.15em]" style={{ color: 'var(--text-muted)' }}>
            المزيد من الخيارات
          </span>
          <Star className="w-2.5 h-2.5" style={{ color: 'var(--olive-2)' }} />
        </div>

        <div
          className="grid grid-cols-2 gap-2 mb-4 px-1 animate-fade-in-up"
          style={{ animationDelay: '350ms' }}
        >
          <button
            onClick={() => onNavigate('/stages')}
            className="relative p-3 rounded-2xl overflow-hidden group transition-all duration-300 hover:scale-[1.03]"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            <Target className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" style={{ color: 'var(--olive-1)' }} />
            <p className="text-[9px] font-bold" style={{ color: 'var(--text-primary)' }}>أهدافك</p>
            <div
              className="absolute -top-4 -right-4 w-16 h-16 rounded-full opacity-0 group-hover:opacity-30 transition-opacity blur-xl"
              style={{ background: 'var(--olive-1)' }}
            />
          </button>
          <button
            onClick={() => onNavigate('/quizzes')}
            className="relative p-3 rounded-2xl overflow-hidden group transition-all duration-300 hover:scale-[1.03]"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            <BarChart3 className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" style={{ color: 'var(--olive-2)' }} />
            <p className="text-[9px] font-bold" style={{ color: 'var(--text-primary)' }}>تقدمي</p>
            <div
              className="absolute -top-4 -right-4 w-16 h-16 rounded-full opacity-0 group-hover:opacity-30 transition-opacity blur-xl"
              style={{ background: 'var(--olive-2)' }}
            />
          </button>
        </div>

        {/* Student Profile / Login Link */}
        {student ? (
          <button
            onClick={() => onNavigate('/student/profile')}
            className="relative w-full flex items-center justify-between px-3.5 py-3.5 rounded-2xl text-xs font-semibold transition-all duration-300 group text-right overflow-hidden"
            style={{
              background: isActive('/student/profile')
                ? 'linear-gradient(135deg, var(--olive-glow), transparent)'
                : 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: isActive('/student/profile') ? '1.5px solid var(--border-olive)' : '1.5px solid var(--border)',
            }}
          >
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-0 transition-transform duration-700 pointer-events-none"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(167,139,250,0.08), transparent)' }}
            />
            <div className="relative flex items-center gap-3">
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(135deg, var(--olive-1), var(--olive-3))' }}
                />
                <div className="relative w-9 h-9 rounded-xl olive-gradient flex items-center justify-center font-black text-white text-xs shadow-lg group-hover:scale-110 transition-transform">
                  {student.name.charAt(0)}
                </div>
                <div
                  className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center animate-pulse"
                  style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border)' }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ background: 'var(--olive-1)' }} />
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[11.5px]">{student.name}</div>
                <div className="text-[9.5px] flex items-center gap-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  <Zap className="w-2.5 h-2.5" style={{ color: 'var(--olive-2)' }} />
                  {student.stageName || 'طالب مميز'}
                </div>
              </div>
            </div>
            <User className="w-4 h-4 group-hover:scale-110 transition-transform" style={{ color: 'var(--olive-1)' }} />
          </button>
        ) : (
          <div className="relative overflow-hidden rounded-2xl p-0.5 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <div
              className="absolute inset-0 rounded-2xl animate-spin-slow"
              style={{
                background: 'conic-gradient(from 0deg, var(--olive-1), var(--olive-3), var(--olive-2), var(--olive-1))',
                animationDuration: '6s',
              }}
            />
            <button
              onClick={onOpenAuth}
              className="relative w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl font-black text-xs shadow-2xl olive-gradient hover:brightness-110 transition-all duration-300 active:scale-95"
              style={{ background: 'var(--bg-card)', margin: '1.5px' }}
            >
              <Rocket className="w-4 h-4 animate-bounce-soft" style={{ color: 'var(--olive-1)' }} />
              <span style={{ color: 'var(--text-primary)' }}>سجّل الآن وابدأ رحلتك</span>
            </button>
          </div>
        )}

      </div>

      {/* Footer Info inside Sidebar */}
      <div
        className="relative p-4 text-center space-y-1.5 backdrop-blur-sm"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <div className="flex items-center justify-center gap-1.5 text-[9.5px]" style={{ color: 'var(--text-muted)' }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse-glow" style={{ background: 'var(--olive-1)' }} />
          <p className="font-semibold" style={{ color: 'var(--olive-1)' }}>جميع المحاضرات ملفات PDF عالية الجودة</p>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse-glow" style={{ background: 'var(--olive-3)', animationDelay: '0.5s' }} />
        </div>
        <p className="text-[9.5px] tracking-wide" style={{ color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} منصة تعلم التعليمية · كل الحقوق محفوظة
        </p>
        <div className="flex items-center justify-center gap-2 pt-1">
          <div className="flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full"
            style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
            <Settings className="w-2.5 h-2.5 animate-spin-slow" /> v1.0.0
          </div>
        </div>
      </div>
    </aside>
  );
};
