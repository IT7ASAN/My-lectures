import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Award, CheckCircle2, XCircle, ArrowRight, RefreshCw, Eye } from 'lucide-react';

interface QuizResultPageProps {
  attemptId: string;
  onNavigate: (route: string) => void;
}

export const QuizResultPage: React.FC<QuizResultPageProps> = ({ attemptId, onNavigate }) => {
  const [resultData, setResultData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const data = await api.getAttemptResult(attemptId);
        setResultData(data);
      } catch (err) {
        console.error('Failed to load quiz result', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-pulse pb-16">
        <div className="h-64 skeleton rounded-3xl" />
      </div>
    );
  }

  if (!resultData) {
    return (
      <div
        className="text-center py-16 rounded-3xl space-y-4 max-w-xl mx-auto animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <Award className="w-12 h-12 mx-auto" style={{ color: 'var(--text-muted)' }} />
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>نتيجة الاختبار غير متوفرة</h2>
        <button
          onClick={() => onNavigate('/')}
          className="px-5 py-2.5 rounded-xl text-white text-xs font-semibold olive-gradient"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  const { attempt, breakdown } = resultData;
  const isPassed = attempt.isPassed;

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16 animate-fade-in-up">

      {/* Result Card Header */}
      <div
        className="card p-8 text-center space-y-6 shadow-2xl relative overflow-hidden animate-scale-in"
      >
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-xl"
          style={{
            background: isPassed ? 'var(--olive-glow)' : 'rgba(239, 68, 68, 0.1)',
            color: isPassed ? 'var(--olive-1)' : '#ef4444',
            border: isPassed ? '1.5px solid var(--border-olive)' : '1.5px solid #ef4444',
          }}
        >
          {isPassed ? <CheckCircle2 className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
        </div>

        <div className="space-y-2">
          <span
            className="text-xs font-bold px-3 py-1 rounded-full inline-block"
            style={{
              background: isPassed ? 'var(--olive-glow)' : 'rgba(239, 68, 68, 0.1)',
              color: isPassed ? 'var(--olive-1)' : '#ef4444',
              border: isPassed ? '1px solid var(--border-olive)' : '1px solid #ef4444',
            }}
          >
            {isPassed ? '🎉 تم الاجتياز بنجاح!' : '❌ لم يتم اجتياز درجة النجاح المطلوبة'}
          </span>

          <h1 className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
            {attempt.quiz?.title}
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{attempt.quiz?.subject?.name}</p>
        </div>

        {/* Big Score Display */}
        <div className="py-4">
          <div className="text-5xl font-black tracking-tight" style={{ color: 'var(--olive-1)' }}>
            {attempt.score}%
          </div>
          <span className="text-xs mt-1 block" style={{ color: 'var(--text-muted)' }}>
            درجة النجاح المطلوبة: {attempt.quiz?.passingScore || 50}%
          </span>
        </div>

        {/* Stats Grid */}
        <div
          className="grid grid-cols-3 gap-3 p-4 rounded-2xl text-xs"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <div className="p-2 space-y-1">
            <span className="block font-bold text-lg" style={{ color: 'var(--olive-1)' }}>
              {attempt.correctAnswers}
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>إجابات صحيحة</span>
          </div>
          <div className="p-2 space-y-1" style={{ borderRight: '1px solid var(--border)', borderLeft: '1px solid var(--border)' }}>
            <span className="block font-bold text-lg text-rose-500">
              {attempt.wrongAnswers}
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>إجابات خاطئة</span>
          </div>
          <div className="p-2 space-y-1">
            <span className="block font-bold text-lg" style={{ color: 'var(--text-muted)' }}>
              {attempt.unanswered}
            </span>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>غير مجابة</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => onNavigate(attempt.quiz?.subjectId ? `/subjects/${attempt.quiz.subjectId}` : '/')}
            className="flex-1 py-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2"
            style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للمادة</span>
          </button>

          <button
            onClick={() => onNavigate(`/quizzes/${attempt.quizId}`)}
            className="flex-1 py-3 rounded-xl text-white font-bold text-xs transition shadow-lg olive-gradient flex items-center justify-center gap-2 hover:opacity-90"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      </div>

      {/* Answers Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Eye className="w-5 h-5" style={{ color: 'var(--olive-1)' }} />
            <span>مراجعة إجابات الأسئلة ({breakdown?.length || 0})</span>
          </h2>
        </div>

        <div className="space-y-4">
          {breakdown.map((item: any, idx: number) => (
            <div
              key={item.questionId}
              className="card p-6 space-y-4 shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center"
                    style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{
                      background: item.isCorrect ? 'var(--olive-glow)' : 'rgba(239,68,68,0.1)',
                      color: item.isCorrect ? 'var(--olive-1)' : '#ef4444',
                    }}
                  >
                    {item.isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                  </span>
                </div>
              </div>

              <h4 className="text-base font-bold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {item.questionText}
              </h4>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {item.options.map((opt: any, oIdx: number) => {
                  const isUserSelected = item.selectedOptionId === opt.id;
                  const isCorrectOpt = opt.isCorrect;

                  let optionStyle = {
                    background: 'var(--bg-surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-primary)',
                    fontWeight: 'normal',
                  };

                  if (isCorrectOpt) {
                    optionStyle = {
                      background: 'var(--olive-glow)',
                      borderColor: 'var(--olive-1)',
                      color: 'var(--olive-1)',
                      fontWeight: 'bold',
                    };
                  } else if (isUserSelected && !isCorrectOpt) {
                    optionStyle = {
                      background: 'rgba(239,68,68,0.1)',
                      borderColor: '#ef4444',
                      color: '#ef4444',
                      fontWeight: 'bold',
                    };
                  }

                  return (
                    <div
                      key={opt.id}
                      className="p-3 rounded-xl border text-xs flex items-center justify-between"
                      style={optionStyle}
                    >
                      <span>
                        <strong className="ml-2 opacity-70">{String.fromCharCode(65 + oIdx)}:</strong>
                        {opt.optionText}
                      </span>
                      {isCorrectOpt && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--olive-1)' }} />}
                      {isUserSelected && !isCorrectOpt && <XCircle className="w-4 h-4 shrink-0 text-rose-500" />}
                    </div>
                  );
                })}
              </div>

              {/* Explanation */}
              {item.explanation && (
                <div
                  className="p-3.5 rounded-xl text-xs leading-relaxed"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                >
                  <strong className="block mb-1" style={{ color: 'var(--olive-1)' }}>توضيح الحل:</strong>
                  {item.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
