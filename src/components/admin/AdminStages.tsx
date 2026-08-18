import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { Stage } from '../../types';
import { Layers, Plus, Edit2, Trash2, ArrowUp, ArrowDown, Save, X } from 'lucide-react';

export const AdminStages: React.FC = () => {
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<Stage | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [order, setOrder] = useState(1);
  const [saving, setSaving] = useState(false);

  const fetchStages = async () => {
    try {
      setLoading(true);
      const data = await api.getStages(true); // Fetch all including inactive
      setStages(data);
    } catch (err: any) {
      showToast('فشل في جلب المراحل الدراسية', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStages();
  }, []);

  const handleOpenAdd = () => {
    setEditingStage(null);
    setName('');
    setDescription('');
    setOrder(stages.length + 1);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (stage: Stage) => {
    setEditingStage(stage);
    setName(stage.name);
    setDescription(stage.description || '');
    setOrder(stage.order);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingStage) {
        await api.updateStage(editingStage.id, { name, description, order: Number(order) });
        showToast('تم تحديث المرحلة بنجاح!', 'success');
      } else {
        await api.createStage({ name, description, order: Number(order) });
        showToast('تم إضافة المرحلة الدراسية بنجاح!', 'success');
      }

      setIsFormOpen(false);
      fetchStages();
    } catch (err: any) {
      showToast(err?.message || 'حدث خطأ أثناء الحفظ.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه المرحلة والبيانات التابعة لها؟')) return;

    try {
      await api.deleteStage(id);
      showToast('تم حذف المرحلة بنجاح', 'success');
      fetchStages();
    } catch (err: any) {
      showToast(err?.message || 'فشل حذف المرحلة.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-6 h-6 text-sky-400" />
            <span>إدارة المراحل الدراسية</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">إضافة وتعديل وترتيب المراحل الدراسية والجامعية</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition shadow-lg shadow-sky-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مرحلة دراسية جديد</span>
        </button>
      </div>

      {/* Form Drawer / Modal */}
      {isFormOpen && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-100">
              {editingStage ? 'تعديل بيانات المرحلة' : 'إضافة مرحلة دراسية جديدة'}
            </h3>
            <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">اسم المرحلة *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: المرحلة الثانوية - الصف الأول"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">ترتيب العرض (الترتيب الرقمي)</label>
                <input
                  type="number"
                  required
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">الوصف أو التفاصيل</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="تفاصيل وشرح مختصر للمرحلة..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-sky-500 focus:outline-none"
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
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ البيانات'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stages List Grid */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      ) : stages.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800 text-slate-400 text-sm">
          لا توجد مراحل مضافة حتى الآن.
        </div>
      ) : (
        <div className="space-y-3">
          {stages.map((st) => (
            <div
              key={st.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-md"
            >
              <div className="flex items-center gap-4">
                <span className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-400 font-bold text-xs flex items-center justify-center shrink-0">
                  #{st.order}
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-100">{st.name}</h3>
                  {st.description && <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{st.description}</p>}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleOpenEdit(st)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 transition"
                  title="تعديل"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(st.id)}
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
