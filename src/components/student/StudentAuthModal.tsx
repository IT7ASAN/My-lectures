import React, { useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { AdminUser, Student } from '../../types';
import { User, Lock, Mail, X, LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';

interface StudentAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (student: Student) => void;
  onAdminAuthSuccess: (admin: AdminUser) => void;
}

export const StudentAuthModal: React.FC<StudentAuthModalProps> = ({ isOpen, onClose, onAuthSuccess, onAdminAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'login') {
        try {
          const res = await api.studentLogin({ login, password });
          showToast(`أهلاً بك مجدداً ${res.student.name}!`, 'success');
          onAuthSuccess(res.student);
        } catch {
          const adminLogin = await api.adminLogin({ username: login, password });
          showToast(`مرحباً بك ${adminLogin.admin.name} في إدارة المنصة!`, 'success');
          onAdminAuthSuccess(adminLogin.admin);
        }
        onClose();
      } else {
        const res = await api.studentRegister({ name, username, email, password, phone });
        showToast('تم إنشاء الحساب بنجاح!', 'success');
        onAuthSuccess(res.student);
        onClose();
      }
    } catch (err: any) {
      showToast(err?.message || 'فشلت عملية تسجيل الدخول.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className="rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl relative animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}
      >
        <button
          onClick={onClose}
          className="absolute top-5 left-5 p-1.5 rounded-xl transition"
          style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto"
            style={{ background: 'var(--olive-glow)', color: 'var(--olive-1)' }}
          >
            {mode === 'login' ? <LogIn className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
          </div>
          <h3 className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {mode === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب طالب جديد'}
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>دخول الطلاب والمدراء إلى المنصة</p>
        </div>

        {/* Tab Selector */}
        <div
          className="grid grid-cols-2 p-1 rounded-2xl text-xs font-bold"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-xl transition`}
            style={{
              background: mode === 'login' ? 'var(--olive-1)' : 'transparent',
              color: mode === 'login' ? '#ffffff' : 'var(--text-secondary)',
            }}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-xl transition`}
            style={{
              background: mode === 'register' ? 'var(--olive-1)' : 'transparent',
              color: mode === 'register' ? '#ffffff' : 'var(--text-secondary)',
            }}
          >
            إنشاء حساب
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === 'register' && (
            <>
              <div className="space-y-1">
                <label className="font-semibold block" style={{ color: 'var(--text-primary)' }}>الاسم الكامل</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="أحمد محمد"
                    className="w-full rounded-xl pr-10 pl-3 py-2.5 outline-none transition"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  />
                  <User className="w-4 h-4 absolute right-3 top-3" style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold block" style={{ color: 'var(--text-primary)' }}>البريد الإلكتروني</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full rounded-xl pr-10 pl-3 py-2.5 outline-none transition"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  />
                  <Mail className="w-4 h-4 absolute right-3 top-3" style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="font-semibold block" style={{ color: 'var(--text-primary)' }}>
              {mode === 'login' ? 'اسم المستخدم أو البريد الإلكتروني' : 'اسم المستخدم'}
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={mode === 'login' ? login : username}
                onChange={(e) => (mode === 'login' ? setLogin(e.target.value) : setUsername(e.target.value))}
                placeholder={mode === 'login' ? 'student123' : 'اسم مستخدم فريد'}
                className="w-full rounded-xl pr-10 pl-3 py-2.5 outline-none transition"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              />
              <User className="w-4 h-4 absolute right-3 top-3" style={{ color: 'var(--text-muted)' }} />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold block" style={{ color: 'var(--text-primary)' }}>كلمة المرور</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl pr-10 pl-3 py-2.5 outline-none transition"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              />
              <Lock className="w-4 h-4 absolute right-3 top-3" style={{ color: 'var(--text-muted)' }} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }} aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-white font-bold text-xs transition shadow-lg olive-gradient mt-2 hover:opacity-90"
          >
            {loading ? 'جاري التحقق...' : mode === 'login' ? 'دخول' : 'تسجيل حساب'}
          </button>
        </form>
      </div>
    </div>
  );
};
