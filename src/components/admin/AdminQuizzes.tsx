import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { Quiz, Subject, Question } from '../../types';
import { Award, Plus, Edit2, Trash2, Save, X, Clock, HelpCircle, CheckCircle2 } from 'lucide-react';

export const AdminQuizzes: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [passingScore, setPassingScore] = useState(50);

  // Array of question IDs attached to quiz
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [quizzesData, subjectsData] = await Promise.all([
        api.getQuizzes(undefined, true),
        api.getSubjects(undefined, true),
      ]);
      setQuizzes(quizzesData);
      setSubjects(subjectsData);
    } catch (err) {
      showToast('فشل تحميل الاختبارات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch available questions when subject changes in form
  useEffect(() => {
    if (subjectId) {
      api.getQuestions({ subjectId }).then(setAvailableQuestions).catch(console.error);
    } else {
      setAvailableQuestions([]);
    }
  }, [subjectId]);

  const handleOpenAdd = () => {
    setEditingQuiz(null);
    setTitle('');
    setDescription('');
    setSubjectId(subjects[0]?.id || '');
    setDurationMinutes(15);
    setPassingScore(50);
    setSelectedQuestionIds([]);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setTitle(quiz.title);
    setDescription(quiz.description || '');
    setSubjectId(quiz.subjectId);
    setDurationMinutes(quiz.durationMinutes);
    setPassingScore(quiz.passingScore);

    const qIds = quiz.quizQuestions?.map((qq) => qq.questionId || qq.question?.id).filter(Boolean) as string[] || [];
    setSelectedQuestionIds(qIds);
    setIsFormOpen(true);
  };

  const toggleQuestionSelection = (qId: string) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedQuestionIds.length === 0) {
      showToast('يرجى اختيار سؤال واحد على الأقل لإضافته للاختبار.', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title,
        description,
        subjectId,
        durationMinutes: Number(durationMinutes),
        passingScore: Number(passingScore),
        questionIds: selectedQuestionIds,
      };

      if (editingQuiz) {
        await api.updateQuiz(editingQuiz.id, payload);
        showToast('تم تحديث الاختبار بنجاح!', 'success');
      } else {
        await api.createQuiz(payload);
        showToast('تم إشهار الاختبار جديد بنجاح!', 'success');
      }

      setIsFormOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل حفظ الاختبار.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الاختبار؟')) return;

    try {
      await api.deleteQuiz(id);
      showToast('تم حذف الاختبار بنجاح', 'success');
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل حذف الاختبار.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-6 h-6 text-emerald-400" />
            <span>إدارة الاختبارات التفاعلية</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">إنشاء الاختبارات، ربط الأسئلة من بنك الأسئلة وتحديد مدة الامتحان</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء اختبار جديد</span>
        </button>
      </div>

      {/* Form Drawer */}
      {isFormOpen && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl animate-in fade-in max-w-3xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-100">
              {editingQuiz ? 'تعديل الاختبار' : 'إعداد اختبار جديد'}
            </h3>
            <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">عنوان الاختبار *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: اختبار الفصل الأول الشامل"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">المادة الدراسية *</label>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="" disabled>اختر المادة...</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} ({sub.stage?.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">مدة الاختبار (بالدقائق) *</label>
                <input
                  type="number"
                  required
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">نسبة النجاح المطلوب المئوية % *</label>
                <input
                  type="number"
                  required
                  value={passingScore}
                  onChange={(e) => setPassingScore(Number(e.target.value))}
                  placeholder="50"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">الوصف أو الملاحظات</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="تعليمات أو شرح مختصر للطلاب..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Questions Picker Selector */}
            <div className="space-y-2 p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-200 font-bold block">
                  حدد الأسئلة التابعة للمادة ({selectedQuestionIds.length} سؤال مخصص):
                </span>
              </div>

              {availableQuestions.length === 0 ? (
                <p className="text-slate-500 text-xs">لا توجد أسئلة مضافة لهذه المادة بعد. يرجى إضافة أسئلة من تبويب بنك الأسئلة أولاً.</p>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 p-2">
                  {availableQuestions.map((q) => {
                    const isSelected = selectedQuestionIds.includes(q.id);

                    return (
                      <div
                        key={q.id}
                        onClick={() => toggleQuestionSelection(q.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between text-xs ${
                          isSelected
                            ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <span className="line-clamp-1">{q.questionText}</span>
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-slate-700'}`} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ ونشر الاختبار'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quizzes Grid */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800 text-slate-400 text-sm">
          لا توجد اختبارات تفاعلية مضافة حتى الآن.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4 shadow-md"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {quiz.subject?.name}
                </span>
                <h3 className="text-base font-bold text-slate-100">{quiz.title}</h3>

                <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                  <span>{quiz._count?.quizQuestions || quiz.questionsCount} سؤال</span>
                  <span>•</span>
                  <span>{quiz.durationMinutes} دقيقة</span>
                  <span>•</span>
                  <span>نجاح: {quiz.passingScore}%</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleOpenEdit(quiz)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 transition"
                  title="تعديل"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(quiz.id)}
                  className="p-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 transition"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
