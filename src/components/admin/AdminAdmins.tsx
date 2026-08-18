import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { AdminUser } from '../../types';
import { useToast } from '../Toast';

export const AdminAdmins: React.FC = () => {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const { showToast } = useToast();

  const loadAdmins = async () => {
    try {
      setLoading(true);
      setAdmins(await api.getAdmins());
    } catch (error: any) {
      showToast(error?.message || 'فشل جلب حسابات المدراء.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAdmins(); }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.createAdmin(form);
      setForm({ name: '', username: '', email: '', password: '' });
      showToast('تم إنشاء حساب المدير الجديد بنجاح.', 'success');
      await loadAdmins();
    } catch (error: any) {
      showToast(error?.message || 'فشل إنشاء حساب المدير.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-amber-400" />إدارة المدراء</h1>
        <p className="text-xs text-slate-400 mt-1">إضافة حسابات مدراء جديدة للوصول إلى لوحة التحكم.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 text-sm font-bold text-slate-100">المدراء الحاليون</div>
          {loading ? <div className="p-6 text-xs text-slate-400">جارِ التحميل...</div> : (
            <div className="divide-y divide-slate-800">
              {admins.map((admin) => (
                <div key={admin.id} className="p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center"><ShieldCheck className="w-4 h-4" /></div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-100">{admin.name}</p>
                    <p className="text-xs text-slate-400">{admin.username} · {admin.email}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2"><Plus className="w-4 h-4 text-amber-400" />إضافة مدير جديد</h2>
          <label className="block text-xs text-slate-300">الاسم الكامل<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5 w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500" /></label>
          <label className="block text-xs text-slate-300">اسم المستخدم<input required minLength={3} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="mt-1.5 w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500" /></label>
          <label className="block text-xs text-slate-300">البريد الإلكتروني<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5 w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-slate-100 focus:outline-none focus:border-amber-500" /></label>
          <label className="block text-xs text-slate-300">كلمة المرور <span className="text-slate-500">(8 أحرف فأكثر)</span><div className="relative mt-1.5"><input required minLength={8} type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 pl-10 text-slate-100 focus:outline-none focus:border-amber-500" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-2.5 text-slate-400">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></label>
          <button disabled={saving} className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 py-2.5 text-xs font-black text-slate-950">{saving ? 'جارِ الإنشاء...' : 'إنشاء حساب المدير'}</button>
        </form>
      </div>
    </div>
  );
};
