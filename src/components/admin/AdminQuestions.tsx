import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { Question, Subject, Lecture } from '../../types';
import { HelpCircle, Plus, Edit2, Trash2, Copy, CheckCircle2, Save, X, Search, Filter } from 'lucide-react';

export const AdminQuestions: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);

  // Filters
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const [questionText, setQuestionText] = useState('');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [explanation, setExplanation] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [lectureId, setLectureId] = useState('');

  // Options array: { optionText: string, isCorrect: boolean }
  const [options, setOptions] = useState<Array<{ id?: string; optionText: string; isCorrect: boolean }>>([
    { optionText: '', isCorrect: true },
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
    { optionText: '', isCorrect: false },
  ]);

  const [saving, setSaving] = useState(false);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const [qData, subData] = await Promise.all([
        api.getQuestions({
          subjectId: selectedSubjectId || undefined,
          difficulty: selectedDifficulty || undefined,
          search: searchQuery || undefined,
        }),
        api.getSubjects(undefined, true),
      ]);
      setQuestions(qData);
      setSubjects(subData);
    } catch (err) {
      showToast('فشل جلب الأسئلة', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [selectedSubjectId, selectedDifficulty, searchQuery]);

  // Handle subject select in form to filter lectures
  useEffect(() => {
    if (subjectId) {
      api.getLectures(subjectId, true).then(setLectures).catch(console.error);
    } else {
      setLectures([]);
    }
  }, [subjectId]);

  const handleOpenAdd = () => {
    setEditingQuestion(null);
    setQuestionText('');
    setDifficulty('MEDIUM');
    setExplanation('');
    setSubjectId(subjects[0]?.id || '');
    setLectureId('');
    setOptions([
      { optionText: 'خيار أ', isCorrect: true },
      { optionText: 'خيار ب', isCorrect: false },
      { optionText: 'خيار ج', isCorrect: false },
      { optionText: 'خيار د', isCorrect: false },
    ]);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (q: Question) => {
    setEditingQuestion(q);
    setQuestionText(q.questionText);
    setDifficulty(q.difficulty);
    setExplanation(q.explanation || '');
    setSubjectId(q.subjectId);
    setLectureId(q.lectureId || '');
    setOptions(
      q.options.map((o) => ({
        id: o.id,
        optionText: o.optionText,
        isCorrect: o.isCorrect,
      }))
    );
    setIsFormOpen(true);
  };

  const handleDuplicate = async (id: string) => {
    try {
      await api.duplicateQuestion(id);
      showToast('تم نسق السؤال بنجاح!', 'success');
      fetchQuestions();
    } catch (err: any) {
      showToast(err?.message || 'فشل نسخ السؤال.', 'error');
    }
  };

  const handleOptionChange = (idx: number, text: string) => {
    const updated = [...options];
    updated[idx].optionText = text;
    setOptions(updated);
  };

  const handleSetCorrectOption = (idx: number) => {
    const updated = options.map((opt, i) => ({
      ...opt,
      isCorrect: i === idx,
    }));
    setOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: check if at least one correct option exists
    if (!options.some((o) => o.isCorrect)) {
      showToast('يرجى تحديد خيار صحيح واحد على الأقل للسؤال.', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        questionText,
        difficulty,
        explanation,
        subjectId,
        lectureId: lectureId || null,
        options,
      };

      if (editingQuestion) {
        await api.updateQuestion(editingQuestion.id, payload);
        showToast('تم تحديث السؤال بنجاح!', 'success');
      } else {
        await api.createQuestion(payload);
        showToast('تم إضافة السؤال بنجاح!', 'success');
      }

      setIsFormOpen(false);
      fetchQuestions();
    } catch (err: any) {
      showToast(err?.message || 'فشل حفظ السؤال.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;

    try {
      await api.deleteQuestion(id);
      showToast('تم حذف السؤال بنجاح', 'success');
      fetchQuestions();
    } catch (err: any) {
      showToast(err?.message || 'فشل حذف السؤال.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-amber-400" />
            <span>إدارة بنك الأسئلة (MCQ)</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">إنشاء الأسئلة وتحديد الإجابات الصحيحة والشروحات التوضيحية</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs transition shadow-lg shadow-amber-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة سؤال جديد</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800 text-xs">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 بحث في أصل السؤال..."
          className="bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-3 py-2 focus:outline-none"
        />

        <select
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-3 py-2 focus:outline-none"
        >
          <option value="">جميع المواد الدراسية</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.name} ({sub.stage?.name})
            </option>
          ))}
        </select>

        <select
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-3 py-2 focus:outline-none"
        >
          <option value="">جميع مستويات الصعوبة</option>
          <option value="EASY">سهل</option>
          <option value="MEDIUM">متوسط</option>
          <option value="HARD">صعب</option>
        </select>
      </div>

      {/* Form Drawer */}
      {isFormOpen && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl animate-in fade-in max-w-3xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-100">
              {editingQuestion ? 'تعديل السؤال' : 'إضافة سؤال اختيارات جديد'}
            </h3>
            <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">نص السؤال *</label>
              <textarea
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="اكتب أصل السؤال هنا..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">المادة الدراسية *</label>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="" disabled>اختر المادة...</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">المحاضرة (اختياري)</label>
                <select
                  value={lectureId}
                  onChange={(e) => setLectureId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="">بدون ربط بمحاضرة شخصية</option>
                  {lectures.map((lec) => (
                    <option key={lec.id} value={lec.id}>
                      {lec.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">مستوى الصعوبة *</label>
                <select
                  value={difficulty}
                  onChange={(e: any) => setDifficulty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="EASY">سهل</option>
                  <option value="MEDIUM">متوسط</option>
                  <option value="HARD">صعب</option>
                </select>
              </div>
            </div>

            {/* Options Management Block */}
            <div className="space-y-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <span className="text-slate-200 font-bold block mb-1">الخيارات الأربعة (حدد الخيار الصحيح بضعطه):</span>

              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleSetCorrectOption(idx)}
                    className={`p-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
                      opt.isCorrect
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{opt.isCorrect ? 'الإجابة الصحيحة' : 'تحديد كإجابة صحيحة'}</span>
                  </button>

                  <input
                    type="text"
                    required
                    value={opt.optionText}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`نص الخيار ${String.fromCharCode(65 + idx)}...`}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">الشرح والتوضيح (يظهر للطالب بعد الحل)</label>
              <textarea
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="شرح وتبرير سبب صحة هذه الإجابة..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:border-amber-500 focus:outline-none"
              />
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
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ السؤال'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Questions List */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      ) : questions.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800 text-slate-400 text-sm">
          لا توجد أسئلة تطابق معايير البحث.
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-amber-500/10 text-amber-400 font-bold text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {q.difficulty}
                  </span>
                  <span className="text-xs text-slate-400">{q.subject?.name}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleDuplicate(q.id)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 transition"
                    title="مضاعفة / تكرار السؤال"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(q)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition"
                    title="تعديل"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 transition"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h4 className="text-sm font-bold text-slate-100">{q.questionText}</h4>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {q.options.map((opt) => (
                  <div
                    key={opt.id}
                    className={`p-2 rounded-lg border ${
                      opt.isCorrect ? 'bg-emerald-950/60 border-emerald-500/80 text-emerald-200 font-bold' : 'bg-slate-950/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    {opt.optionText}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
