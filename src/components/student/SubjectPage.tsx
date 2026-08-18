import React, { useEffect, useState } from 'react';
import { Subject, Lecture, Quiz, Question } from '../../types';
import { api } from '../../lib/api';
import {
  BookOpen, FileText, HelpCircle, Award, ArrowRight, ArrowLeft,
  Clock, ChevronLeft, Eye, CheckCircle2
} from 'lucide-react';

interface SubjectPageProps {
  subjectId: string;
  onNavigate: (route: string) => void;
  defaultTab?: 'lectures' | 'questions' | 'quizzes';
}

export const SubjectPage: React.FC<SubjectPageProps> = ({
  subjectId,
  onNavigate,
  defaultTab = 'lectures',
}) => {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeTab, setActiveTab] = useState<'lectures' | 'questions' | 'quizzes'>(defaultTab);
  const [loading, setLoading] = useState(true);

  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('ALL');

  useEffect(() => {
    const fetchSubjectData = async () => {
      try {
        setLoading(true);
        const [subData, questionsData] = await Promise.all([
          api.getSubject(subjectId),
          api.getQuestions({ subjectId }),
        ]);
        setSubject(subData);
        setQuestions(questionsData);
      } catch (err) {
        console.error('Failed to load subject details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjectData();
  }, [subjectId]);

  const toggleRevealAnswer = (qId: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse pb-16">
        <div className="h-36 skeleton rounded-3xl" />
        <div className="h-12 skeleton rounded-2xl w-full max-w-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 skeleton rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!subject) {
    return (
      <div
        className="text-center py-16 rounded-3xl space-y-4 animate-scale-in"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <BookOpen className="w-12 h-12 mx-auto" style={{ color: 'var(--text-muted)' }} />
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          المادة الدراسية غير موجودة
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

  const filteredQuestions = questions.filter((q) => {
    if (selectedDifficulty !== 'ALL' && q.difficulty !== selectedDifficulty) return false;
    return true;
  });

  return (
    <div className="space-y-8 pb-16">

      {/* Header Breadcrumb & Subject Card */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl animate-fade-in-down"
        style={{
          background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--bg-surface) 100%)',
          border: '1.5px solid var(--border-olive)',
        }}
      >
        <button
          onClick={() => onNavigate(subject.stageId ? `/stages/${subject.stageId}` : '/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold transition hover:opacity-75"
          style={{ color: 'var(--olive-1)' }}
        >
          <ArrowRight className="w-4 h-4" />
          <span>{subject.stage?.name || 'العودة للمرحلة'}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="p-3.5 rounded-2xl text-white olive-gradient shrink-0 animate-pulse-glow"
            >
              <BookOpen className="w-8 h-8" />
            </div>
            <div>
              <span
                className="text-[10px] font-bold px-2.5 py-1 rounded-full mb-2 inline-block"
                style={{
                  background: 'var(--olive-glow)',
                  color: 'var(--olive-1)',
                  border: '1px solid var(--border-olive)',
                }}
              >
                {subject.stage?.name}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {subject.name}
              </h1>
              <p className="text-xs sm:text-sm mt-1 leading-relaxed max-w-2xl" style={{ color: 'var(--text-muted)' }}>
                {subject.description || 'تصفح جميع محاضرات PDF التعليمية، بنك الأسئلة الشامل والاختبارات التقييمية.'}
              </p>
            </div>
          </div>

          {/* Counts overview */}
          <div
            className="flex items-center gap-3 p-3 rounded-2xl shrink-0 text-center text-xs"
            style={{ background: 'var(--bg-muted)', border: '1px solid var(--border)' }}
          >
            <div className="px-3" style={{ borderLeft: '1px solid var(--border)' }}>
              <span className="font-bold text-base block" style={{ color: 'var(--olive-1)' }}>
                {subject.lectures?.length || 0}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>محاضرات PDF</span>
            </div>
            <div className="px-3" style={{ borderLeft: '1px solid var(--border)' }}>
              <span className="font-bold text-base block" style={{ color: 'var(--olive-2)' }}>
                {questions.length}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>أسئلة</span>
            </div>
            <div className="px-3">
              <span className="font-bold text-base block" style={{ color: 'var(--olive-3)' }}>
                {subject.quizzes?.length || 0}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>اختبارات</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Control */}
      <div
        className="flex items-center gap-2 p-1.5 rounded-2xl w-full sm:w-fit overflow-x-auto"
        style={{ background: 'var(--bg-card)', border: '1.5px solid var(--border-olive)' }}
      >
        {[
          { id: 'lectures',  label: `محاضرات PDF (${subject.lectures?.length || 0})`, icon: FileText },
          { id: 'questions', label: `بنك الأسئلة (${questions.length})`, icon: HelpCircle },
          { id: 'quizzes',   label: `الاختبارات (${subject.quizzes?.length || 0})`, icon: Award },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap`}
              style={{
                background: active ? 'var(--olive-1)' : 'transparent',
                color: active ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LECTURES (PDF focused) */}
      {activeTab === 'lectures' && (
        <div className="space-y-4 animate-fade-in-up">
          {!subject.lectures || subject.lectures.length === 0 ? (
            <div
              className="p-12 text-center rounded-2xl text-sm"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
            >
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" style={{ color: 'var(--olive-2)' }} />
              <p className="font-medium">لا توجد محاضرات حالياً لهذه المادة.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subject.lectures.map((lec, i) => (
                <div
                  key={lec.id}
                  onClick={() => onNavigate(`/lectures/${lec.id}`)}
                  className="card cursor-pointer p-5 transition-all flex items-start justify-between gap-4 group animate-fade-in-up"
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1"
                        style={{
                          background: 'var(--olive-glow)',
                          color: 'var(--olive-1)',
                          border: '1px solid var(--border-olive)',
                        }}
                      >
                        <FileText className="w-3 h-3" />
                        محاضرة PDF
                      </span>
                      {lec.duration && (
                        <span className="text-[10px] flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                          <Clock className="w-3 h-3" />
                          <span>{lec.duration} دقيقة</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold transition group-hover:opacity-80" style={{ color: 'var(--text-primary)' }}>
                      {lec.title}
                    </h3>

                    {lec.description && (
                      <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        {lec.description}
                      </p>
                    )}
                  </div>

                  <div
                    className="p-2.5 rounded-xl transition shrink-0 self-center group-hover:scale-110"
                    style={{ background: 'var(--bg-surface)', color: 'var(--olive-1)' }}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: QUESTION BANK */}
      {activeTab === 'questions' && (
        <div className="space-y-6 animate-fade-in-up">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>الصعوبة:</span>
            {[
              { id: 'ALL', label: 'الجميع' },
              { id: 'EASY', label: 'سهل' },
              { id: 'MEDIUM', label: 'متوسط' },
              { id: 'HARD', label: 'صعب' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedDifficulty(f.id)}
                className="px-3 py-1 rounded-lg text-xs font-semibold transition"
                style={{
                  background: selectedDifficulty === f.id ? 'var(--olive-1)' : 'var(--bg-card)',
                  color: selectedDifficulty === f.id ? '#ffffff' : 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredQuestions.length === 0 ? (
            <div
              className="p-12 text-center rounded-2xl text-sm"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
            >
              <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-40" style={{ color: 'var(--olive-2)' }} />
              <p className="font-medium">لا توجد أسئلة تحت الفلتر المحدد.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q, idx) => {
                const isRevealed = revealedAnswers[q.id];
                const correctOption = q.options.find((o) => o.isCorrect);

                return (
                  <div
                    key={q.id}
                    className="card p-6 space-y-4 shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center"
                          style={{ background: 'var(--olive-glow)', color: 'var(--olive-1)' }}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                        >
                          {q.difficulty === 'EASY' ? 'سهل' : q.difficulty === 'MEDIUM' ? 'متوسط' : 'صعب'}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleRevealAnswer(q.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                        style={{
                          background: 'var(--olive-glow)',
                          color: 'var(--olive-1)',
                          border: '1px solid var(--border-olive)',
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isRevealed ? 'إخفاء الإجابة' : 'إظهار الحل'}</span>
                      </button>
                    </div>

                    <h4 className="text-base font-bold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      {q.questionText}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {q.options.map((opt, oIdx) => {
                        const showCorrectStyle = isRevealed && opt.isCorrect;
                        return (
                          <div
                            key={opt.id}
                            className="p-3 rounded-xl border text-xs flex items-center justify-between transition"
                            style={{
                              background: showCorrectStyle ? 'var(--olive-glow)' : 'var(--bg-surface)',
                              borderColor: showCorrectStyle ? 'var(--olive-1)' : 'var(--border)',
                              color: showCorrectStyle ? 'var(--olive-1)' : 'var(--text-primary)',
                              fontWeight: showCorrectStyle ? 'bold' : 'normal',
                            }}
                          >
                            <span>
                              <strong className="ml-2 opacity-70">{String.fromCharCode(65 + oIdx)}:</strong>
                              {opt.optionText}
                            </span>
                            {showCorrectStyle && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--olive-1)' }} />}
                          </div>
                        );
                      })}
                    </div>

                    {isRevealed && (
                      <div
                        className="p-4 rounded-xl space-y-2 text-xs animate-scale-in"
                        style={{ background: 'var(--bg-surface)', border: '1.5px solid var(--border-olive)' }}
                      >
                        <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--olive-1)' }}>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>الإجابة الصحيحة: {correctOption?.optionText || 'غير محددة'}</span>
                        </div>
                        {q.explanation && (
                          <p className="leading-relaxed pt-2" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                            <strong className="block mb-1" style={{ color: 'var(--olive-2)' }}>الشرح والتوضيح:</strong>
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: QUIZZES */}
      {activeTab === 'quizzes' && (
        <div className="space-y-4 animate-fade-in-up">
          {!subject.quizzes || subject.quizzes.length === 0 ? (
            <div
              className="p-12 text-center rounded-2xl text-sm"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
            >
              <Award className="w-12 h-12 mx-auto mb-3 opacity-40" style={{ color: 'var(--olive-2)' }} />
              <p className="font-medium">لا توجد اختبارات تفاعلية حالياً.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {subject.quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="card p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <span
                      className="text-[10px] font-bold px-2.5 py-1 rounded-full inline-block"
                      style={{
                        background: 'var(--olive-glow)',
                        color: 'var(--olive-1)',
                        border: '1px solid var(--border-olive)',
                      }}
                    >
                      اختبار MCQ
                    </span>
                    <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {quiz.title}
                    </h3>
                    {quiz.description && (
                      <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        {quiz.description}
                      </p>
                    )}
                  </div>

                  <div
                    className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl text-center text-xs"
                    style={{ background: 'var(--bg-muted)' }}
                  >
                    <div>
                      <span className="font-bold block" style={{ color: 'var(--olive-1)' }}>
                        {quiz._count?.quizQuestions || quiz.questionsCount}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>أسئلة</span>
                    </div>
                    <div>
                      <span className="font-bold block" style={{ color: 'var(--olive-2)' }}>
                        {quiz.durationMinutes} د
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>المدة</span>
                    </div>
                    <div>
                      <span className="font-bold block" style={{ color: 'var(--olive-3)' }}>
                        {quiz.passingScore}%
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>النجاح</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onNavigate(`/quizzes/${quiz.id}`)}
                    className="w-full py-2.5 px-4 rounded-xl text-white font-bold text-xs transition flex items-center justify-center gap-2 olive-gradient shadow hover:opacity-90"
                  >
                    <span>دخول صفحة الاختبار</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
