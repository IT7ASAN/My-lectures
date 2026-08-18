import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { Student, Stage } from '../../types';
import { User, Award, LogOut, ArrowLeft, Pencil, Save, X, Lock, Eye, EyeOff } from 'lucide-react';

interface StudentProfilePageProps {
  onLogout: () => void;
  onNavigate: (route: string) => void;
}

export const StudentProfilePage: React.FC<StudentProfilePageProps> = ({ onLogout, onNavigate }) => {
  const [profile, setProfile] = useState<Student | null>(null);
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [stageId, setStageId] = useState<string>('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await api.studentProfile();
        setProfile(data);
        setName(data.name);
        setEmail(data.email);
        setUsername(data.username);
        setPhone(data.phone || '');
        setStageId(data.stageId || '');
      } catch (err) {
        console.error('Failed to load student profile', err);
      } finally {
        setLoading(false);
      }
    };

    const fetchStages = async () => {
      try {
        const data = await api.getStages();
        setStages(data);
      } catch (err) {
        console.error('Failed to load stages', err);
      }
    };

    fetchProfile();
    fetchStages();
  }, []);

  const handleStartEdit = () => {
    if (!profile) return;
    setName(profile.name);
    setEmail(profile.email);
    setUsername(profile.username);
    setPhone(profile.phone || '');
    setStageId(profile.stageId || '');
    setPassword('');
    setShowPassword(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (profile) {
      setName(profile.name);
      setEmail(profile.email);
      setUsername(profile.username);
      setPhone(profile.phone || '');
      setStageId(profile.stageId || '');
    }
    setPassword('');
    setShowPassword(false);
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const payload: any = {
        name,
        email,
        username,
        phone: phone || null,
        stageId: stageId || null,
      };
      if (password && password.length >= 6) {
        payload.password = password;
      } else if (password && password.length > 0 && password.length < 6) {
        showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل.', 'error');
        setSaving(false);
        return;
      }
      const updated = await api.updateStudentProfile(payload);
      setProfile(updated);
      setIsEditing(false);
      setPassword('');
      setShowPassword(false);
      showToast('تم تحديث الملف الشخصي بنجاح.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'فشل تحديث البيانات.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-pulse pb-16">
        <div className="h-32 skeleton rounded-3xl" />
        <div className="h-64 skeleton rounded-3xl" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div
        className="text-center py-16 rounded-3xl space-y-4 max-w-md mx-auto animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <User className="w-12 h-12 mx-auto" style={{ color: 'var(--text-muted)' }} />
        <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>يرجى تسجيل الدخول لعرض ملفك</h3>
        <button
          onClick={() => onNavigate('/')}
          className="px-5 py-2.5 rounded-xl text-white font-bold text-xs olive-gradient"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  const completedAttempts = profile.attempts?.filter((a) => a.status === 'COMPLETED') || [];
  const totalScore = completedAttempts.reduce((sum, a) => sum + a.score, 0);
  const avgScore = completedAttempts.length > 0 ? Math.round(totalScore / completedAttempts.length) : 0;
  const passedCount = completedAttempts.filter((a) => a.isPassed).length;

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16 animate-fade-in-up">

      {/* Header Profile Card */}
      <div className="card p-6 sm:p-8 space-y-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl text-white olive-gradient flex items-center justify-center font-black text-2xl shadow-lg animate-pulse-glow"
            >
              {profile.name.charAt(0)}
            </div>
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {profile.name}
              </h1>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                @{profile.username} • {profile.email}
              </p>
              {profile.stage && (
                <span
                  className="text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-2 inline-block"
                  style={{
                    background: 'var(--olive-glow)',
                    color: 'var(--olive-1)',
                    border: '1px solid var(--border-olive)',
                  }}
                >
                  {profile.stage.name}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <button
              onClick={handleStartEdit}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 text-white olive-gradient hover:opacity-90"
            >
              <Pencil className="w-4 h-4" />
              تعديل الملف
            </button>
            <button
              onClick={onLogout}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-red-500 text-red-500 hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4" />
              تسجيل الخروج
            </button>
          </div>
        </div>

        {isEditing && (
          <form onSubmit={handleSave} className="space-y-4 p-4 rounded-3xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold block" style={{ color: 'var(--text-secondary)' }}>الاسم الكامل</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 outline-none"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold block" style={{ color: 'var(--text-secondary)' }}>اسم المستخدم</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 outline-none"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-semibold block" style={{ color: 'var(--text-secondary)' }}>البريد الإلكتروني</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 outline-none"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold block" style={{ color: 'var(--text-secondary)' }}>الهاتف</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 outline-none"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold block" style={{ color: 'var(--text-secondary)' }}>المرحلة الدراسية</label>
              <select
                value={stageId}
                onChange={(e) => setStageId(e.target.value)}
                className="w-full rounded-xl px-3 py-2.5 outline-none"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              >
                <option value="">غير محددة</option>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold block" style={{ color: 'var(--text-secondary)' }}>
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  كلمة المرور الجديدة (اختياري — اتركها فارغة للإبقاء على الحالية)
                </span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl pr-10 pl-3 py-2.5 outline-none"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-2.5 top-2.5 p-0.5 rounded-lg transition"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {password && password.length < 6 ? '⚠️ كلمة المرور يجب أن تكون 6 أحرف على الأقل.' : '✓ اتركها فارغة إذا كنت لا ترغب في تغيير كلمة المرور.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                style={{ background: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
              >
                <X className="w-4 h-4" />
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl text-white font-bold text-xs transition shadow-lg olive-gradient hover:opacity-90 flex items-center justify-center gap-1"
              >
                <Save className="w-4 h-4 inline-block" />
                {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
              </button>
            </div>
          </form>
        )}

        {!isEditing && (
          <div
            className="grid grid-cols-3 gap-3 p-4 rounded-2xl text-center text-xs"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            <div>
              <span className="block font-bold text-lg" style={{ color: 'var(--olive-1)' }}>
                {completedAttempts.length}
              </span>
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>الاختبارات المكتملة</span>
            </div>
            <div style={{ borderRight: '1px solid var(--border)', borderLeft: '1px solid var(--border)' }}>
              <span className="block font-bold text-lg" style={{ color: 'var(--olive-2)' }}>
                {passedCount}
              </span>
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>مرات النجاح</span>
            </div>
            <div>
              <span className="block font-bold text-lg" style={{ color: 'var(--olive-3)' }}>
                {avgScore}%
              </span>
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>متوسط الدرجات</span>
            </div>
          </div>
        )}
      </div>

      {/* Quiz Attempts History */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Award className="w-5 h-5" style={{ color: 'var(--olive-1)' }} />
          <span>سجل محاولات الاختبارات</span>
        </h2>

        {completedAttempts.length === 0 ? (
          <div
            className="p-8 text-center rounded-2xl text-xs"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            لم تقم بأداء أي اختبار حتى الآن.
          </div>
        ) : (
          <div className="space-y-3">
            {completedAttempts.map((attempt) => (
              <div
                key={attempt.id}
                className="card p-4 sm:p-5 flex items-center justify-between gap-4 shadow-md"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: attempt.isPassed ? 'var(--olive-glow)' : 'rgba(239, 68, 68, 0.1)',
                        color: attempt.isPassed ? 'var(--olive-1)' : '#ef4444',
                      }}
                    >
                      {attempt.isPassed ? 'ناجح' : 'لم يجتز'}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {new Date(attempt.completedAt || attempt.startedAt).toLocaleDateString('ar-EG')}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {attempt.quiz?.title}
                  </h4>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{attempt.quiz?.subject?.name}</p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-left">
                    <span className="text-lg font-black block" style={{ color: 'var(--olive-1)' }}>
                      {attempt.score}%
                    </span>
                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {attempt.correctAnswers} من {attempt.totalQuestions} صحيحة
                    </span>
                  </div>

                  <button
                    onClick={() => onNavigate(`/quizzes/${attempt.quizId}/result/${attempt.id}`)}
                    className="p-2 rounded-xl transition"
                    style={{ background: 'var(--bg-surface)', color: 'var(--olive-1)' }}
                    title="عرض نتيجة وتفاصيل النتيجة"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
