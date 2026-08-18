import React, { useEffect, useState } from 'react';
import { Stage, Subject } from '../../types';
import { api } from '../../lib/api';
import { GraduationCap, BookOpen, ArrowRight, ArrowLeft, FileText, HelpCircle, Award } from 'lucide-react';

interface StagePageProps {
  stageId: string;
  onNavigate: (route: string) => void;
}

export const StagePage: React.FC<StagePageProps> = ({ stageId, onNavigate }) => {
  const [stage, setStage] = useState<Stage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStage = async () => {
      try {
        setLoading(true);
        const data = await api.getStage(stageId);
        setStage(data);
      } catch (err) {
        console.error('Failed to fetch stage details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStage();
  }, [stageId]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse pb-16">
        <div className="h-32 skeleton rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!stage) {
    return (
      <div
        className="text-center py-16 rounded-3xl space-y-4 animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <GraduationCap className="w-12 h-12 mx-auto" style={{ color: 'var(--text-muted)' }} />
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          المرحلة الدراسية غير موجودة
        </h2>
        <button
          onClick={() => onNavigate('/')}
          className="px-5 py-2.5 rounded-xl text-white text-xs font-semibold olive-gradient"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">

      {/* Stage Header */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl animate-fade-in-down"
        style={{
          background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--bg-surface) 100%)',
          border: '1.5px solid var(--border-olive)',
        }}
      >
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold transition hover:opacity-75"
          style={{ color: 'var(--olive-1)' }}
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>

        <div className="flex items-start gap-4">
          <div
            className="p-3.5 rounded-2xl text-white olive-gradient shrink-0 animate-pulse-glow"
          >
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {stage.name}
            </h1>
            <p className="text-xs sm:text-sm mt-1 leading-relaxed max-w-2xl" style={{ color: 'var(--text-muted)' }}>
              {stage.description || 'تصفح قائمة المواد الدراسية ومحاضرات PDF وبنك الأسئلة المخصصة لهذه المرحلة.'}
            </p>
          </div>
        </div>
      </div>

      {/* Subjects List */}
      <div className="space-y-4 animate-fade-in-up">
        <h2 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <BookOpen className="w-5 h-5" style={{ color: 'var(--olive-1)' }} />
          <span>المواد الدراسية ({stage.subjects?.length || 0})</span>
        </h2>

        {!stage.subjects || stage.subjects.length === 0 ? (
          <div
            className="p-12 text-center rounded-2xl text-sm"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" style={{ color: 'var(--olive-2)' }} />
            <p className="font-medium">لا توجد مواد دراسية مضافة لهذه المرحلة حالياً.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {stage.subjects.map((sub, i) => (
              <div
                key={sub.id}
                onClick={() => onNavigate(`/subjects/${sub.id}`)}
                className="card cursor-pointer p-6 transition-all flex flex-col justify-between group animate-fade-in-up"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="p-3 rounded-xl text-white olive-gradient transition-transform group-hover:scale-110"
                    >
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2.5 py-1 rounded-full"
                      style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                    >
                      مادة دراسية
                    </span>
                  </div>

                  <h3
                    className="text-lg font-bold transition mb-2"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {sub.name}
                  </h3>
                  <p
                    className="text-xs line-clamp-2 leading-relaxed mb-4"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {sub.description || 'انقر لفتح المادة ومشاهدة محاضرات PDF وحل الأسئلة.'}
                  </p>
                </div>

                <div className="space-y-3 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 rounded-xl" style={{ background: 'var(--bg-muted)' }}>
                      <FileText className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--olive-1)' }} />
                      <span className="font-bold block" style={{ color: 'var(--text-primary)' }}>
                        {sub._count?.lectures || 0}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>PDF</span>
                    </div>
                    <div className="p-2 rounded-xl" style={{ background: 'var(--bg-muted)' }}>
                      <HelpCircle className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--olive-2)' }} />
                      <span className="font-bold block" style={{ color: 'var(--text-primary)' }}>
                        {sub._count?.questions || 0}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>سؤال</span>
                    </div>
                    <div className="p-2 rounded-xl" style={{ background: 'var(--bg-muted)' }}>
                      <Award className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--olive-3)' }} />
                      <span className="font-bold block" style={{ color: 'var(--text-primary)' }}>
                        {sub._count?.quizzes || 0}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>اختبار</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold pt-1" style={{ color: 'var(--olive-1)' }}>
                    <span>فتح المادة</span>
                    <ArrowLeft className="w-4 h-4 group-hover:translate-x-[-4px] transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
