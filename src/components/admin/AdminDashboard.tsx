import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { DashboardStats } from '../../types';
import { Layers, BookOpen, FileText, HelpCircle, Award, Users, Database, Sparkles } from 'lucide-react';

export const AdminDashboard: React.FC<{ onNavigateSection: (sec: string) => void }> = ({ onNavigateSection }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await api.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleBackupDB = async () => {
    try {
      setBackingUp(true);
      const res = await api.backupDatabase();
      showToast('تم إنشاء نسخة احتياطية من قاعدة البيانات SQLite بنجاح!', 'success');

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.backup, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `sqlite_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err: any) {
      showToast(err?.message || 'فشل إنشاء النسخة الاحتياطية.', 'error');
    } finally {
      setBackingUp(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse pb-16">
        <div className="h-32 skeleton rounded-3xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const overview = stats?.overview;

  return (
    <div className="space-y-8 pb-16 animate-fade-in-up">

      {/* Top Header Card */}
      <div
        className="rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl"
        style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}
      >
        <div className="space-y-2">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold"
            style={{ background: 'var(--olive-glow)', color: 'var(--olive-1)', border: '1px solid var(--border-olive)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>نظام إدارة المحتوى والأدوات الأكاديمية</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            لوحة إحصائيات النظام
          </h1>
          <p className="text-xs max-w-xl" style={{ color: 'var(--text-muted)' }}>
            نظرة عامة شائعة على أداء المنصة، المراحل، المواد المضافة، والطلاب المسجلين مع أداة أخذ النسخ الاحتياطية لقاعدة البيانات SQLite.
          </p>
        </div>

        <button
          onClick={handleBackupDB}
          disabled={backingUp}
          className="px-5 py-3 rounded-2xl text-white font-bold text-xs transition shadow-lg olive-gradient flex items-center gap-2 shrink-0 hover:opacity-90"
        >
          <Database className="w-4 h-4" />
          <span>{backingUp ? 'جاري تجهيز النسخة...' : 'تحميل نسخة احتياطية DB Backup'}</span>
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'المراحل الدراسية', val: overview?.stagesCount, icon: Layers, sec: 'stages' },
          { label: 'المواد الدراسية', val: overview?.subjectsCount, icon: BookOpen, sec: 'subjects' },
          { label: 'المحاضرات (PDF)', val: overview?.lecturesCount, icon: FileText, sec: 'lectures' },
          { label: 'بنك الأسئلة', val: overview?.questionsCount, icon: HelpCircle, sec: 'questions' },
          { label: 'الاختبارات', val: overview?.quizzesCount, icon: Award, sec: 'quizzes' },
          { label: 'الطلاب المسجلين', val: overview?.studentsCount, icon: Users, sec: 'students' },
        ].map((m, idx) => {
          const Icon = m.icon;
          return (
            <div
              key={idx}
              onClick={() => onNavigateSection(m.sec)}
              className="card p-5 cursor-pointer transition shadow-md group animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="flex items-center justify-between mb-3">
                <Icon className="w-5 h-5" style={{ color: 'var(--olive-1)' }} />
                <span className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>إدارة</span>
              </div>
              <div className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>{m.val || 0}</div>
              <div className="text-xs font-medium mt-1" style={{ color: 'var(--text-muted)' }}>{m.label}</div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity Table */}
      {stats?.recentAttempts && stats.recentAttempts.length > 0 && (
        <div
          className="rounded-2xl p-6 space-y-4 shadow-xl"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Award className="w-5 h-5" style={{ color: 'var(--olive-1)' }} />
            <span>آخر محاولات الاختبارات المجراة حديثاً</span>
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}>
                <tr>
                  <th className="p-3">الطالب</th>
                  <th className="p-3">الاختبار</th>
                  <th className="p-3">النتيجة</th>
                  <th className="p-3">الحالة</th>
                  <th className="p-3">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {stats.recentAttempts.map((att: any) => (
                  <tr key={att.id} className="hover:opacity-80">
                    <td className="p-3 font-bold" style={{ color: 'var(--text-primary)' }}>{att.student?.name || 'زائر'}</td>
                    <td className="p-3" style={{ color: 'var(--text-secondary)' }}>{att.quiz?.title}</td>
                    <td className="p-3 font-black" style={{ color: 'var(--olive-1)' }}>{att.score}%</td>
                    <td className="p-3">
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          background: att.isPassed ? 'var(--olive-glow)' : 'rgba(239, 68, 68, 0.1)',
                          color: att.isPassed ? 'var(--olive-1)' : '#ef4444',
                        }}
                      >
                        {att.isPassed ? 'ناجح' : 'راسب'}
                      </span>
                    </td>
                    <td className="p-3" style={{ color: 'var(--text-muted)' }}>
                      {new Date(att.completedAt).toLocaleString('ar-EG')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
