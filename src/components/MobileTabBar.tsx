import React, { useEffect, useState } from 'react';
import { Home, Layers, Award, User, Shield, Sparkles, Zap } from 'lucide-react';
import { AdminUser } from '../types';

interface MobileTabBarProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  student: any | null;
  admin: AdminUser | null;
  onOpenAuth: () => void;
}

export const MobileTabBar: React.FC<MobileTabBarProps> = ({
  currentRoute,
  onNavigate,
  student,
  admin,
  onOpenAuth,
}) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const tabs = [
    { id: 'home',    label: 'الرئيسية',   icon: Home,   route: '/',        hint: 'الصفحة الرئيسية' },
    { id: 'stages',  label: 'المراحل',    icon: Layers, route: '/stages',   hint: 'المراحل والمواد' },
    { id: 'quizzes', label: 'الاختبارات', icon: Award,  route: '/quizzes',  hint: 'الاختبارات التفاعلية', badge: '✨' },
    {
      id: 'profile',
      label: student ? 'حسابي' : 'دخول',
      icon: User,
      route: student ? '/student/profile' : '__auth__',
      hint: student ? 'ملفي الشخصي' : 'تسجيل الدخول',
    },
    ...(admin ? [{ id: 'admin', label: 'الإدارة', icon: Shield, route: '/admin', hint: 'لوحة الإدارة' }] : []),
  ];

  const isActive = (route: string) => {
    if (route === '/') return currentRoute === '/';
    return currentRoute.startsWith(route);
  };

  return (
    <nav
      className="mobile-tab-bar md:!hidden animate-fade-in-up"
      style={{ animationDelay: '200ms' }}
      aria-label="التنقل الرئيسي"
    >
      {/* Decorative ambient background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-8 left-1/4 w-32 h-32 rounded-full blur-3xl opacity-20 animate-pulse-glow"
          style={{ background: 'var(--olive-1)' }}
        />
        <div
          className="absolute -top-10 right-1/4 w-28 h-28 rounded-full blur-3xl opacity-20 animate-pulse-glow"
          style={{ background: 'var(--olive-3)', animationDelay: '0.8s' }}
        />
      </div>

      {tabs.map((tab, idx) => {
        const Icon = tab.icon;
        const active = isActive(tab.route);
        return (
          <button
            key={tab.id}
            className={`tab-item group relative overflow-hidden transition-all duration-300 ${active ? 'active' : ''}`}
            onClick={() => {
              if (tab.route === '__auth__') {
                onOpenAuth();
              } else {
                onNavigate(tab.route);
              }
            }}
            aria-label={tab.label}
            title={tab.hint}
            style={{
              animation: mounted ? `tabPopIn 500ms ${idx * 70}ms both` : undefined,
            }}
          >
            {/* Active glow */}
            {active && (
              <>
                <div
                  className="absolute -top-8 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full blur-2xl opacity-50 animate-pulse-glow pointer-events-none"
                  style={{ background: `radial-gradient(circle, var(--olive-1), transparent 70%)` }}
                />
              </>
            )}

            {/* Subtle shimmer sweep on hover */}
            <div
              className="absolute inset-0 -translate-y-full group-hover:translate-y-full transition-transform duration-700 pointer-events-none"
              style={{
                background: 'linear-gradient(180deg, transparent, rgba(167,139,250,0.10), transparent)',
              }}
            />

            <div className="tab-indicator" />

            <div className="tab-icon-wrap relative flex flex-col items-center justify-center gap-0.5">
              <div className="relative flex items-center justify-center">
                <Icon
                  style={{ width: 20, height: 20 }}
                  strokeWidth={active ? 2.3 : 1.7}
                  className={`transition-all duration-300 ${active ? 'scale-110 animate-bounce-soft' : 'group-hover:scale-110'}`}
                />
                {tab.badge && active && (
                  <span className="absolute -top-2.5 -right-3 text-[10px] animate-bounce-soft">
                    {tab.badge}
                  </span>
                )}
                {/* Online dot for profile when logged in */}
                {tab.id === 'profile' && student && (
                  <span
                    className="absolute -bottom-0.5 -right-1 w-2.5 h-2.5 rounded-full border-2 animate-pulse-glow"
                    style={{
                      background: 'var(--olive-1)',
                      borderColor: 'var(--bg-card)',
                    }}
                  />
                )}
              </div>
            </div>
            <span className={`tab-label transition-all duration-300 ${active ? 'font-extrabold scale-105' : 'font-semibold group-hover:font-bold'}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
