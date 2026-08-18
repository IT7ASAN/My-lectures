import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../Toast';
import { Student, Stage } from '../../types';
import { Users, CheckCircle, XCircle, Trash2, Search, Award, Edit2, X, Save, Lock, Eye, EyeOff, User, Mail, Phone, GraduationCap, ShieldCheck, ShieldAlert } from 'lucide-react';

export const AdminUsers: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { showToast } = useToast();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  const [eName, setEName] = useState('');
  const [eUsername, setEUsername] = useState('');
  const [eEmail, setEEmail] = useState('');
  const [ePhone, setEPhone] = useState('');
  const [eStageId, setEStageId] = useState('');
  const [eIsActive, setEIsActive] = useState(true);
  const [ePassword, setEPassword] = useState('');
  const [eShowPassword, setEShowPassword] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsData, stagesData] = await Promise.all([
        api.getStudents(),
        api.getStages(true),
      ]);
      setStudents(studentsData);
      setStages(stagesData);
    } catch (err) {
      showToast('فشل جلب البيانات', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenEdit = async (st: Student) => {
    try {
      setEditLoading(true);
      setIsEditModalOpen(true);
      const fullStudent = await api.getStudent(st.id);
      setEditingStudent(fullStudent);
      setEName(fullStudent.name);
      setEUsername(fullStudent.username);
      setEEmail(fullStudent.email);
      setEPhone(fullStudent.phone || '');
      setEStageId(fullStudent.stageId || '');
      setEIsActive(fullStudent.isActive);
      setEPassword('');
      setEShowPassword(false);
    } catch (err: any) {
      showToast(err?.message || 'فشل جلب بيانات الطالب.', 'error');
      setIsEditModalOpen(false);
    } finally {
      setEditLoading(false);
    }
  };

  const handleCloseEdit = () => {
    setIsEditModalOpen(false);
    setEditingStudent(null);
    setEPassword('');
    setEShowPassword(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setEditSaving(true);
    try {
      const payload: any = {
        name: eName,
        username: eUsername,
        email: eEmail,
        phone: ePhone || null,
        stageId: eStageId || null,
        isActive: eIsActive,
      };
      if (ePassword && ePassword.length >= 6) {
        payload.password = ePassword;
      } else if (ePassword && ePassword.length > 0 && ePassword.length < 6) {
        showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل.', 'error');
        setEditSaving(false);
        return;
      }
      await api.updateStudent(editingStudent.id, payload);
      showToast('تم تحديث بيانات الطالب بنجاح!', 'success');
      handleCloseEdit();
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل حفظ التعديلات.', 'error');
    } finally {
      setEditSaving(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await api.updateStudentStatus(id, !currentStatus);
      showToast('تم تحديث حالة تفعيل حساب الطالب بنجاح!', 'success');
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل تحديث حالة الحساب.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف حساب هذا الطالب وسجل محاولاته؟')) return;

    try {
      await api.deleteStudent(id);
      showToast('تم حذف حساب الطالب بنجاح', 'success');
      fetchData();
    } catch (err: any) {
      showToast(err?.message || 'فشل حذف حساب الطالب.', 'error');
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.username.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-16">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-400" />
            <span>إدارة حسابات الطلاب</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">متابعة حسابات الطلاب المسجلين، تفعيل أو إيقاف الحسابات وتعديل بياناتهم</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="max-w-md bg-slate-900 p-2 rounded-2xl border border-slate-800">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 ابحث بالاسم، اسم المستخدم، أو البريد..."
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-purple-500"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 rounded-2xl border border-slate-800 text-slate-400 text-sm">
          لا يوجد طلاب مسجلون يطابقون البحث.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3.5">الاسم</th>
                  <th className="p-3.5">اسم المستخدم</th>
                  <th className="p-3.5">البريد الإلكتروني</th>
                  <th className="p-3.5">المرحلة</th>
                  <th className="p-3.5">عدد الاختبارات</th>
                  <th className="p-3.5">الحالة</th>
                  <th className="p-3.5 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-800/50">
                    <td className="p-3.5 font-bold text-slate-100">{st.name}</td>
                    <td className="p-3.5 text-slate-400">@{st.username}</td>
                    <td className="p-3.5 text-slate-300">{st.email}</td>
                    <td className="p-3.5 text-slate-400">{st.stage?.name || 'غير محدد'}</td>
                    <td className="p-3.5 font-bold text-sky-400">{st._count?.attempts || 0}</td>
                    <td className="p-3.5">
                      <button
                        onClick={() => handleToggleStatus(st.id, st.isActive)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold border transition flex items-center gap-1 ${
                          st.isActive
                            ? 'bg-emerald-950/80 border-emerald-600 text-emerald-300'
                            : 'bg-rose-950/80 border-rose-600 text-rose-300'
                        }`}
                      >
                        {st.isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>{st.isActive ? 'مفعل' : 'معطل'}</span>
                      </button>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(st)}
                          className="p-1.5 rounded-lg bg-purple-950/80 hover:bg-purple-900 text-purple-300 transition"
                          title="تعديل بيانات الطالب وكلمة المرور"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(st.id)}
                          className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 transition"
                          title="حذف حساب الطالب"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl animate-scale-in" style={{ background: '#141a0c', border: '1.5px solid #2a173f' }}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-purple-400" />
                  تعديل بيانات الطالب
                </h3>
                {editingStudent && (
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    حساب: <span className="text-purple-300 font-semibold">@{editingStudent.username}</span>
                  </p>
                )}
              </div>
              <button onClick={handleCloseEdit} className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            {editLoading ? (
              <div className="space-y-3 animate-pulse py-8">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-11 bg-slate-800 rounded-xl" />
                ))}
              </div>
            ) : (
              <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-purple-400" />
                      الاسم الكامل *
                    </label>
                    <input
                      type="text"
                      required
                      value={eName}
                      onChange={(e) => setEName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
                      اسم المستخدم *
                    </label>
                    <input
                      type="text"
                      required
                      value={eUsername}
                      onChange={(e) => setEUsername(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-purple-400" />
                      البريد الإلكتروني *
                    </label>
                    <input
                      type="email"
                      required
                      value={eEmail}
                      onChange={(e) => setEEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-purple-400" />
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      value={ePhone}
                      onChange={(e) => setEPhone(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
                      المرحلة الدراسية
                    </label>
                    <select
                      value={eStageId}
                      onChange={(e) => setEStageId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none"
                    >
                      <option value="">غير محددة</option>
                      {stages.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-300 font-semibold block flex items-center gap-1.5">
                      {eIsActive ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> : <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />}
                      حالة الحساب
                    </label>
                    <button
                      type="button"
                      onClick={() => setEIsActive(!eIsActive)}
                      className={`w-full rounded-xl px-3 py-2.5 font-bold border transition flex items-center justify-center gap-1.5 ${
                        eIsActive
                          ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300 hover:bg-emerald-900/60'
                          : 'bg-rose-950/60 border-rose-700 text-rose-300 hover:bg-rose-900/60'
                      }`}
                    >
                      {eIsActive ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span>{eIsActive ? 'الحساب مُفَعَّل' : 'الحساب مُعطَّل'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-300 font-semibold block flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-purple-400" />
                    كلمة المرور (تغيير/إعادة ضبط)
                  </label>
                  <div className="relative">
                    <input
                      type={eShowPassword ? 'text' : 'password'}
                      value={ePassword}
                      onChange={(e) => setEPassword(e.target.value)}
                      placeholder="•••••••• — اكتب كلمة مرور جديدة لتغييرها"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-3 py-2.5 text-slate-100 focus:border-purple-500 focus:outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setEShowPassword(!eShowPassword)}
                      className="absolute left-2.5 top-2.5 p-1 rounded-lg text-slate-500 hover:text-purple-400 transition"
                    >
                      {eShowPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                    </button>
                  </div>
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="flex-1 space-y-1">
                      <p className="text-[11px] text-purple-300 font-semibold">
                        💡 ملاحظات هامة:
                      </p>
                      <ul className="text-[10px] text-slate-400 space-y-0.5 pr-2" style={{ listStyle: 'disc' }}>
                        <li>كلمات المرور مخزنة بشكل مشفّر ولا يمكن استرجاعها.</li>
                        <li>لتغيير كلمة مرور الطالب: اكتب كلمة مرور جديدة (6 أحرف على الأقل).</li>
                        <li>اترك الحقل فارغاً للإبقاء على كلمة المرور الحالية.</li>
                      </ul>
                      {ePassword && ePassword.length > 0 && ePassword.length < 6 && (
                        <p className="text-[11px] text-rose-400 font-bold">⚠️ كلمة المرور يجب أن تكون 6 أحرف على الأقل.</p>
                      )}
                      {ePassword && ePassword.length >= 6 && (
                        <p className="text-[11px] text-emerald-400 font-bold">✓ كلمة المرور الجديدة صالحة وسيتم تحديثها عند الحفظ.</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleCloseEdit}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <X className="w-4 h-4" />
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={editSaving}
                    className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition shadow-lg shadow-purple-600/20 flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    {editSaving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
