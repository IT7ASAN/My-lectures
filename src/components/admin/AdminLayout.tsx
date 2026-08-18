import React from 'react';
import { AdminUser } from '../../types';
import { LayoutDashboard, Layers, BookOpen, FileText, HelpCircle, Award, Users, Shield, LogOut, ArrowRight, UserRoundCog } from 'lucide-react';

interface AdminLayoutProps {
  admin: AdminUser;
  activeSection: string;
  onSelectSection: (section: string) => void;
  onLogout: () => void;
  onExitAdmin: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  admin,
  activeSection,
  onSelectSection,
  onLogout,
  onExitAdmin,
  children,
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'لوحة الإحصائيات', icon: LayoutDashboard },
    { id: 'stages', label: 'المراحل الدراسية', icon: Layers },
    { id: 'subjects', label: 'المواد الدراسية', icon: BookOpen },
    { id: 'lectures', label: 'المحاضرات', icon: FileText },
    { id: 'questions', label: 'بنك الأسئلة', icon: HelpCircle },
    { id: 'quizzes', label: 'الاختبارات والتصحيح', icon: Award },
    { id: 'students', label: 'إدارة الطلاب', icon: Users },
    { id: 'admins', label: 'إدارة المدراء', icon: UserRoundCog },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <header className="rounded-3xl p-5 sm:p-7 shadow-lg" style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl olive-gradient text-white flex items-center justify-center shadow-lg"><Shield className="w-5 h-5" /></div>
            <div>
              <p className="text-[11px] font-bold" style={{ color: 'var(--olive-1)' }}>منطقة محمية</p>
              <h1 className="text-xl sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>إدارة المنصة</h1>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>مرحبًا {admin.name} · {admin.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onExitAdmin} className="px-3 py-2 rounded-xl text-xs font-bold transition hover:opacity-80 flex items-center gap-1.5" style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}><ArrowRight className="w-3.5 h-3.5" />الواجهة العامة</button>
            <button onClick={onLogout} className="px-3 py-2 rounded-xl text-xs font-bold transition hover:opacity-80 flex items-center gap-1.5" style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}><LogOut className="w-3.5 h-3.5" />خروج</button>
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 backdrop-blur-xl" style={{ background: 'color-mix(in srgb, var(--bg-base) 88%, transparent)' }} aria-label="أقسام الإدارة">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return <button key={item.id} onClick={() => onSelectSection(item.id)} className="shrink-0 flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition" style={{ background: isActive ? 'var(--olive-1)' : 'var(--bg-card)', color: isActive ? '#fff' : 'var(--text-secondary)', border: `1px solid ${isActive ? 'var(--olive-1)' : 'var(--border)'}`, boxShadow: isActive ? '0 8px 18px var(--olive-glow)' : undefined }}><Icon className="w-4 h-4" /><span>{item.label}</span></button>;
          })}
        </div>
      </nav>

      <section>{children}</section>
    </div>
  );
};
