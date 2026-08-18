import React, { useEffect, useState } from 'react';
import { Quiz } from '../../types';
import { api } from '../../lib/api';
import { Award, Clock, HelpCircle, CheckCircle2, ArrowRight, Play, AlertCircle } from 'lucide-react';

interface QuizStartScreenProps {
  quizId: string;
  onNavigate: (route: string) => void;
  onStartQuiz: () => void;
}

export const QuizStartScreen: React.FC<QuizStartScreenProps> = ({ quizId, onNavigate, onStartQuiz }) => {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const data = await api.getQuiz(quizId);
        setQuiz(data);
      } catch (err) {
        console.error('Failed to load quiz overview', err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-pulse pb-16">
        <div className="h-64 skeleton rounded-3xl" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div
        className="text-center py-16 rounded-3xl space-y-4 max-w-xl mx-auto animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <Award className="w-12 h-12 mx-auto" style={{ color: 'var(--text-muted)' }} />
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          الاختبار غير موجود أو غير متاح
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
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      <button
        onClick={() => onNavigate(quiz.subjectId ? `/subjects/${quiz.subjectId}` : '/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold transition hover:opacity-75"
        style={{ color: 'var(--olive-1)' }}
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة لـ {quiz.subject?.name || 'المادة'}</span>
      </button>

      <div
        className="rounded-3xl p-8 space-y-6 shadow-2xl relative overflow-hidden animate-fade-in-up"
        style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}
      >
        <div className="space-y-2 text-center">
          <div
            className="w-16 h-16 rounded-2xl text-white olive-gradient flex items-center justify-center mx-auto mb-2 shadow-lg animate-pulse-glow"
          >
            <Award className="w-8 h-8" />
          </div>
          <span
            className="text-xs font-bold px-3 py-1 rounded-full inline-block"
            style={{
              background: 'var(--olive-glow)',
              color: 'var(--olive-1)',
              border: '1px solid var(--border-olive)',
            }}
          >
            {quiz.subject?.name} - {quiz.subject?.stage?.name}
          </span>
          <h1 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
            {quiz.title}
          </h1>
          {quiz.description && (
            <p className="text-xs max-w-md mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {quiz.description}
            </p>
          )}
        </div>

        {/* Quiz Parameters Cards */}
        <div
          className="grid grid-cols-3 gap-3 p-4 rounded-2xl text-center text-xs"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <div className="p-2 space-y-1">
            <HelpCircle className="w-5 h-5 mx-auto" style={{ color: 'var(--olive-1)' }} />
            <span className="block font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              {quiz._count?.quizQuestions || quiz.questionsCount}
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>عدد الأسئلة</span>
          </div>
          <div className="p-2 space-y-1" style={{ borderRight: '1px solid var(--border)', borderLeft: '1px solid var(--border)' }}>
            <Clock className="w-5 h-5 mx-auto" style={{ color: 'var(--olive-2)' }} />
            <span className="block font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              {quiz.durationMinutes} دقيقة
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>المدة الزمنية</span>
          </div>
          <div className="p-2 space-y-1">
            <CheckCircle2 className="w-5 h-5 mx-auto" style={{ color: 'var(--olive-3)' }} />
            <span className="block font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              {quiz.passingScore}%
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>درجة النجاح</span>
          </div>
        </div>

        {/* Guidelines */}
        <div
          className="p-4 rounded-2xl text-xs space-y-2"
          style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-olive)' }}
        >
          <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--olive-1)' }}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>تعليمات مهمة قبل البدء:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            <li>يحتوي الاختبار على أسئلة اختيار من متعدد MCQ.</li>
            <li>يبدأ العداد التنازلي للوقت فور الضغط على زر "بدء الاختبار".</li>
            <li>يتم حفظ الإجابات تلقائياً ويمكنك تنقل الأسئلة بحرية أثناء الوقت المتاح.</li>
            <li>عند انتهاء الوقت سيتم تسليم إجاباتك أوتوماتيكياً وحساب النتيجة.</li>
          </ul>
        </div>

        {/* Start Button */}
        <button
          onClick={onStartQuiz}
          className="w-full py-4 rounded-2xl text-white font-black text-sm transition shadow-xl olive-gradient hover:opacity-90 flex items-center justify-center gap-2 active:scale-95"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>بدء الاختبار الآن</span>
        </button>
      </div>
    </div>
  );
};
