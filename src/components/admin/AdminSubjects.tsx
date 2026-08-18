import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { Stage, Subject } from '../../types';
import { BookOpen, Plus, Edit2, Trash2, Save, X, Filter } from 'lucide-react';

export const AdminSubjects: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [selectedStageId, setSelectedStageId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [stageId, setStageId] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [subsData, stagesData] = await Promise.all([
        api.getSubjects(selectedStageId || undefined, true),
        api.getStages(true),
      ]);
      setSubjects(subsData);
      setStages(stagesData);
    } catch (err: any) {
      showToast('فشل تحميل المواد الدراسية', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedStageId]);

  const handleOpenAdd = () => {
    setEditingSubject(null);
    setName('');
    setDescription('');
    setStageId(stages[0]?.id || '');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (sub: Subject) => {
    setEditingSubject(sub);
    setName(sub.name);
    setDescription(sub.description || '');
    setStageId(sub.stageId);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingSubject) {
        await api.updateSubject(editingSubject.id, { name, description, stageId });
        showToast('تم تحديث المادة بنجاح!', 'success');
      } else {
        await api.createSubject({ name, description, stageId });
        showToast('تم إضافة المادة الدراسية بنجاح!', 'success');
      }

      setIsFormOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'حدث خطأ أثناء حفظ المادة.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه المادة الدراسية؟')) return;

    try {
      await api.deleteSubject(id);
      showToast('تم حذف المادة بنجاح', 'success');
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل حذف المادة.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-400" />
            <span>إدارة المواد الدراسية</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">إنشاء وتعديل المناهج العلمية لكل مرحلة دراسية</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition shadow-lg shadow-indigo-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مادة دراسية</span>
        </button>
      </div>

      {/* Filter by Stage */}
      <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs w-full max-w-md">
        <Filter className="w-4 h-4 text-slate-400 shrink-0" />
        <span className="text-slate-400 font-medium shrink-0">تصفية بالمرحلة:</span>
        <select
          value={selectedStageId}
          onChange={(e) => setSelectedStageId(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-3 py-1.5 focus:outline-none w-full"
        >
          <option value="">جميع المراحل الدراسية</option>
          {stages.map((st) => (
            <option key={st.id} value={st.id}>
              {st.name}
            </option>
          ))}
        </select>
      </div>

      {/* Form Drawer */}
      {isFormOpen && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-100">
              {editingSubject ? 'تعديل بيانات المادة' : 'إضافة مادة دراسية جديدة'}
            </h3>
            <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">اسم المادة الدراسية *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: الرياضيات المتقدمة"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">المرحلة الدراسية التابعة لها *</label>
                <select
                  required
                  value={stageId}
                  onChange={(e) => setStageId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="" disabled>اختر المرحلة...</option>
                  {stages.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">الوصف</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="شرح مختصر عن المقرر الدراسي..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-indigo-500 focus:outline-none"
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
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ المادة'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subjects Grid */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800 text-slate-400 text-sm">
          لا توجد مواد مضافة تطابق الفلتر الحالي.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map((sub) => (
            <div
              key={sub.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4 shadow-md"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {sub.stage?.name}
                </span>
                <h3 className="text-base font-bold text-slate-100">{sub.name}</h3>
                {sub.description && <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{sub.description}</p>}

                <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1 font-medium">
                  <span>{sub._count?.lectures || 0} محاضرات</span>
                  <span>•</span>
                  <span>{sub._count?.questions || 0} أسئلة</span>
                  <span>•</span>
                  <span>{sub._count?.quizzes || 0} اختبارات</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleOpenEdit(sub)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-400 transition"
                  title="تعديل"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(sub.id)}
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
