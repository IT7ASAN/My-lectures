import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { Subject, Lecture } from '../../types';
import { FileText, Plus, Edit2, Trash2, Upload, Video, ExternalLink, Save, X, Clock } from 'lucide-react';

export const AdminLectures: React.FC = () => {
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLecture, setEditingLecture] = useState<Lecture | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [contentType, setContentType] = useState<'TEXT' | 'PDF' | 'VIDEO' | 'LINK'>('TEXT');
  const [content, setContent] = useState('');
  const [duration, setDuration] = useState<number | undefined>(20);
  const [videoUrl, setVideoUrl] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [filePath, setFilePath] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [lecsData, subsData] = await Promise.all([
        api.getLectures(selectedSubjectId || undefined, true),
        api.getSubjects(undefined, true),
      ]);
      setLectures(lecsData);
      setSubjects(subsData);
    } catch (err) {
      showToast('فشل جلب المحاضرات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedSubjectId]);

  const handleOpenAdd = () => {
    setEditingLecture(null);
    setTitle('');
    setDescription('');
    setSubjectId(subjects[0]?.id || '');
    setContentType('PDF');
    setContent('');
    setDuration(20);
    setVideoUrl('');
    setExternalUrl('');
    setFilePath('/uploads/sample.pdf');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (lec: Lecture) => {
    setEditingLecture(lec);
    setTitle(lec.title);
    setDescription(lec.description || '');
    setSubjectId(lec.subjectId);
    setContentType(lec.contentType);
    setContent(lec.content || '');
    setDuration(lec.duration || undefined);
    setVideoUrl(lec.videoUrl || '');
    setExternalUrl(lec.externalUrl || '');
    setFilePath(lec.filePath || '');
    setIsFormOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await api.uploadFile(file);
      setFilePath(res.filePath);
      showToast('تم رفع الملف بنجاح!', 'success');
    } catch (err: any) {
      showToast(err?.message || 'فشل رفع الملف.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        title,
        description,
        subjectId,
        contentType,
        content,
        duration: duration ? Number(duration) : null,
        videoUrl: contentType === 'VIDEO' ? videoUrl : null,
        externalUrl: contentType === 'LINK' ? externalUrl : null,
        filePath: contentType === 'PDF' ? filePath : null,
      };

      if (editingLecture) {
        await api.updateLecture(editingLecture.id, payload);
        showToast('تم تحديث المحاضرة بنجاح!', 'success');
      } else {
        await api.createLecture(payload);
        showToast('تم إضافة المحاضرة بنجاح!', 'success');
      }

      setIsFormOpen(false);
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل حفظ المحاضرة.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه المحاضرة؟')) return;

    try {
      await api.deleteLecture(id);
      showToast('تم حذف المحاضرة بنجاح', 'success');
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل حذف المحاضرة.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-purple-400" />
            <span>إدارة المحاضرات والدروس</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">إضافة الدروس النصية والملفات والفيديوهات التعليمية</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition shadow-lg shadow-purple-600/20 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة محاضرة جديدة</span>
        </button>
      </div>

      {/* Subject Filter */}
      <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs w-full max-w-md">
        <span className="text-slate-400 font-medium shrink-0">تصفية بالمادة:</span>
        <select
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-3 py-1.5 focus:outline-none w-full"
        >
          <option value="">جميع المواد الدراسية</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.name} ({sub.stage?.name})
            </option>
          ))}
        </select>
      </div>

      {/* Form Drawer */}
      {isFormOpen && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl animate-in fade-in max-w-3xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-100">
              {editingLecture ? 'تعديل المحاضرة' : 'إضافة محاضرة جديدة'}
            </h3>
            <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">عنوان المحاضرة *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="عنوان الدرس..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">المادة الدراسية *</label>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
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
                <label className="text-slate-300 font-semibold block">نوع المحتوى *</label>
                <select
                  value={contentType}
                  onChange={(e: any) => setContentType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                >
                  <option value="TEXT">محتوى نصي/شرح</option>
                  <option value="PDF">ملف PDF مرفق</option>
                  <option value="VIDEO">فيديو (يوتيوب أو MP4)</option>
                  <option value="LINK">رابط خارجي</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">المدة المقدرة (بالدقائق)</label>
                <input
                  type="number"
                  value={duration || ''}
                  onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="20"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Dynamic Type Fields */}
            {contentType === 'PDF' && (
              <div className="space-y-2 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <label className="text-slate-300 font-semibold block">رفع ملف PDF للمحاضرة</label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileUpload}
                    className="text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-500 cursor-pointer"
                  />
                  {uploading && <span className="text-amber-400 font-bold">جاري الرفع...</span>}
                </div>
                {filePath && <p className="text-[11px] text-emerald-400 font-mono">مسار الملف: {filePath}</p>}
              </div>
            )}

            {contentType === 'VIDEO' && (
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">رابط الفيديو (YouTube Embed / MP4 Direct)</label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                />
              </div>
            )}

            {contentType === 'LINK' && (
              <div className="space-y-1">
                <label className="text-slate-300 font-semibold block">الرابط الخارجي</label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://example.com/lecture"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-slate-300 font-semibold block">المحتوى النصي والشرح التفصيلي</label>
              <textarea
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="اكتب تفاصيل الدرس والشرح النصي الموجه للطلاب هنا..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none font-sans"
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
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'جاري الحفظ...' : 'حفظ المحاضرة'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lectures Grid */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      ) : lectures.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800 text-slate-400 text-sm">
          لا توجد محاضرات مضافة.
        </div>
      ) : (
        <div className="space-y-3">
          {lectures.map((lec) => (
            <div
              key={lec.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-md"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    {lec.contentType}
                  </span>
                  <span className="text-xs text-slate-400">{lec.subject?.name}</span>
                </div>
                <h3 className="text-base font-bold text-slate-100">{lec.title}</h3>
                {lec.duration && <span className="text-[11px] text-slate-500">{lec.duration} دقيقة</span>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleOpenEdit(lec)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-400 transition"
                  title="تعديل"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(lec.id)}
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
