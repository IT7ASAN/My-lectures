import React, { useEffect, useState, useRef } from 'react';
import { api } from '../../lib/api';
import { Clock, HelpCircle, ChevronRight, ChevronLeft, Send, AlertTriangle } from 'lucide-react';

interface QuizEngineProps {
  quizId: string;
  onFinishQuiz: (attemptId: string) => void;
  onCancel: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ quizId, onFinishQuiz, onCancel }) => {
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [quizInfo, setQuizInfo] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // User answers map: questionId -> selectedOptionId
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});

  // Timer state
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dialogs
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const initQuiz = async () => {
      try {
        setLoading(true);
        const data = await api.startQuiz(quizId);
        setAttemptId(data.attemptId);
        setQuizInfo(data.quiz);
        setQuestions(data.questions);

        const durationSec = (data.quiz.durationMinutes || 15) * 60;
        setTimeLeftSeconds(durationSec);

        const cacheKey = `quiz_answers_${data.attemptId}`;
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          try {
            setUserAnswers(JSON.parse(cached));
          } catch (e) {
            console.error('Failed to parse cached answers', e);
          }
        }
      } catch (err: any) {
        setErrorMessage(err?.message || 'فشل في بدء الاختبار.');
      } finally {
        setLoading(false);
      }
    };

    initQuiz();
  }, [quizId]);

  useEffect(() => {
    if (!loading && timeLeftSeconds > 0 && !isSubmitting) {
      timerRef.current = setInterval(() => {
        setTimeLeftSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleFinalSubmit(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, timeLeftSeconds, isSubmitting]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    const updated = { ...userAnswers, [questionId]: optionId };
    setUserAnswers(updated);

    if (attemptId) {
      localStorage.setItem(`quiz_answers_${attemptId}`, JSON.stringify(updated));
    }
  };

  const handleFinalSubmit = async (isAutoTimeout = false) => {
    if (isSubmitting || !attemptId) return;

    setIsSubmitting(true);
    setShowConfirmModal(false);

    try {
      const formattedAnswers = questions.map((q) => ({
        questionId: q.id,
        selectedOptionId: userAnswers[q.id] || null,
      }));

      const res = await api.submitQuiz(quizId, {
        attemptId,
        userAnswers: formattedAnswers,
      });

      localStorage.removeItem(`quiz_answers_${attemptId}`);

      if (res.success && res.attemptId) {
        onFinishQuiz(res.attemptId);
      }
    } catch (err: any) {
      alert(err?.message || 'حدث خطأ أثناء تسليم الاختبار.');
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        className="max-w-3xl mx-auto p-8 rounded-3xl text-center space-y-4 animate-pulse pb-16"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <Clock className="w-12 h-12 mx-auto animate-spin" style={{ color: 'var(--olive-1)' }} />
        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
          جاري تجهيز أسئلة الاختبار وغرفة التقييم...
        </p>
      </div>
    );
  }

  if (errorMessage || questions.length === 0) {
    return (
      <div
        className="max-w-md mx-auto p-8 rounded-3xl text-center space-y-4 animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <AlertTriangle className="w-12 h-12 mx-auto" style={{ color: 'var(--olive-1)' }} />
        <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>فشل بدء الاختبار</h3>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {errorMessage || 'لا توجد أسئلة متوفرة في هذا الاختبار.'}
        </p>
        <button
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl text-white text-xs font-bold olive-gradient"
        >
          إلغاء والعودة
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(userAnswers).length;
  const minutesLeft = Math.floor(timeLeftSeconds / 60);
  const secondsLeft = timeLeftSeconds % 60;
  const formattedTime = `${String(minutesLeft).padStart(2, '0')}:${String(secondsLeft).padStart(2, '0')}`;
  const isTimeWarning = timeLeftSeconds < 180;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 select-none animate-fade-in-up">

      {/* Top Floating Control Header */}
      <div
        className="sticky top-4 z-30 backdrop-blur-md rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4"
        style={{
          background: 'var(--bg-card)',
          border: '1.5px solid var(--border-olive)',
        }}
      >
        <div className="space-y-1">
          <h2 className="text-sm sm:text-base font-bold line-clamp-1" style={{ color: 'var(--text-primary)' }}>
            {quizInfo?.title}
          </h2>
          <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <span>السؤال {currentIndex + 1} من {questions.length}</span>
            <span>•</span>
            <span className="font-bold" style={{ color: 'var(--olive-1)' }}>{answeredCount} مجابة</span>
          </div>
        </div>

        {/* Timer Display */}
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition`}
          style={{
            background: isTimeWarning ? '#7f1d1d' : 'var(--bg-surface)',
            color: isTimeWarning ? '#fca5a5' : 'var(--olive-1)',
            border: '1.5px solid var(--border-olive)',
          }}
        >
          <Clock className="w-4 h-4" />
          <span className="font-mono text-sm tracking-wider">{formattedTime}</span>
        </div>

        <button
          onClick={() => setShowConfirmModal(true)}
          className="px-4 py-2 rounded-xl text-white font-bold text-xs transition shadow-md olive-gradient hover:opacity-90 flex items-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">إنهاء وتسليم</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div
        className="w-full rounded-full h-2 overflow-hidden"
        style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}
      >
        <div
          className="h-full transition-all duration-300 olive-gradient"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div
        className="card p-6 sm:p-8 space-y-6 shadow-2xl relative animate-scale-in"
      >
        <div className="flex items-center justify-between">
          <span
            className="text-xs font-bold px-3 py-1 rounded-full"
            style={{
              background: 'var(--olive-glow)',
              color: 'var(--olive-1)',
              border: '1px solid var(--border-olive)',
            }}
          >
            سؤال {currentIndex + 1}
          </span>
          <span
            className="text-[10px] font-semibold px-2.5 py-1 rounded-md"
            style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
          >
            {currentQuestion.difficulty === 'EASY' ? 'سهل' : currentQuestion.difficulty === 'MEDIUM' ? 'متوسط' : 'صعب'}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-bold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
          {currentQuestion.questionText}
        </h3>

        {/* Options */}
        <div className="space-y-3 pt-2">
          {currentQuestion.options.map((opt: any, optIdx: number) => {
            const isSelected = userAnswers[currentQuestion.id] === opt.id;

            return (
              <div
                key={opt.id}
                onClick={() => handleSelectOption(currentQuestion.id, opt.id)}
                className="cursor-pointer p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between"
                style={{
                  background: isSelected ? 'var(--olive-glow)' : 'var(--bg-surface)',
                  borderColor: isSelected ? 'var(--olive-1)' : 'var(--border)',
                  color: isSelected ? 'var(--olive-1)' : 'var(--text-primary)',
                  fontWeight: isSelected ? 'bold' : 'normal',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-7 h-7 rounded-lg font-mono text-xs flex items-center justify-center font-bold"
                    style={{
                      background: isSelected ? 'var(--olive-1)' : 'var(--bg-card)',
                      color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {String.fromCharCode(65 + optIdx)}
                  </div>
                  <span className="text-xs sm:text-sm">{opt.optionText}</span>
                </div>

                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center"
                  style={{
                    border: isSelected ? '2px solid var(--olive-1)' : '1px solid var(--border)',
                    background: isSelected ? 'var(--olive-1)' : 'transparent',
                  }}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Palette */}
      <div
        className="rounded-2xl p-4 space-y-3"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <span className="text-xs font-semibold block" style={{ color: 'var(--text-muted)' }}>
          شبيكة الأسئلة (انقر للتنقل المباشر):
        </span>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const isAnswered = Boolean(userAnswers[q.id]);
            const isCurrent = idx === currentIndex;

            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className="w-9 h-9 rounded-xl font-bold text-xs transition flex items-center justify-center"
                style={{
                  background: isCurrent
                    ? 'var(--olive-1)'
                    : isAnswered
                    ? 'var(--olive-glow)'
                    : 'var(--bg-surface)',
                  color: isCurrent
                    ? '#ffffff'
                    : isAnswered
                    ? 'var(--olive-1)'
                    : 'var(--text-muted)',
                  border: isCurrent
                    ? '2px solid var(--olive-1)'
                    : '1px solid var(--border)',
                }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs transition disabled:opacity-40"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        >
          <ChevronRight className="w-4 h-4" />
          <span>السؤال السابق</span>
        </button>

        {currentIndex === questions.length - 1 ? (
          <button
            onClick={() => setShowConfirmModal(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-white text-xs font-bold transition shadow-lg olive-gradient"
          >
            <span>إنهاء الاختبار</span>
            <Send className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-xs font-bold transition shadow-lg olive-gradient"
          >
            <span>السؤال التالي</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl animate-scale-in"
            style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto"
              style={{ background: 'var(--olive-glow)', color: 'var(--olive-1)' }}
            >
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                تأكيد إنهاء الاختبار
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                لقد أجبت على <strong style={{ color: 'var(--olive-1)' }}>{answeredCount}</strong> من أصل{' '}
                <strong>{questions.length}</strong> سؤالاً. هل أنت متأكد من تسليم الإجابات الآن؟
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 rounded-xl font-bold text-xs transition"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              >
                متابعة الحل
              </button>
              <button
                onClick={() => handleFinalSubmit(false)}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl text-white text-xs font-bold transition shadow-lg olive-gradient flex items-center justify-center gap-2"
              >
                {isSubmitting ? <span>جاري التسليم...</span> : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>تأكيد التسليم</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
