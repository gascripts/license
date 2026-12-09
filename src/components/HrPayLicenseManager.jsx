import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://pnhtcxumapthwzawplzd.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_drd85mFJI26kn2hAnZf1Qw_QkRM2bdv';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function generateHrPayKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `HRPAY-${seg()}-${seg()}-${seg()}`;
}

export default function HrPayLicenseManager({ isOpen, onClose, onSaved }) {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    license_key: generateHrPayKey(),
    store_name: '',
    customer_name: '',
    plan: 'PRO',
    status: 'ACTIVE',
    expires_at: '',
    max_employees: 30,
    max_branches: 2,
  });

  const loadHrPayLicenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: fetchErr } = await supabase
        .from('store_licenses')
        .select('*')
        .eq('product_code', 'HRPAY')
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;
      setLicenses(data || []);
    } catch (err) {
      setError(err?.message || 'ไม่สามารถโหลดรายการคีย์ HRPay จาก store_licenses ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadHrPayLicenses();
    }
  }, [isOpen, loadHrPayLicenses]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      license_key: generateHrPayKey(),
      store_name: '',
      customer_name: '',
      plan: 'PRO',
      status: 'ACTIVE',
      expires_at: '',
      max_employees: 30,
      max_branches: 2,
    });
  };

  const handleEdit = (row) => {
    setEditingId(row.id);
    setForm({
      license_key: row.license_key || '',
      store_name: row.store_name || '',
      customer_name: row.customer_name || '',
      plan: row.plan || 'PRO',
      status: row.status || 'ACTIVE',
      expires_at: row.expires_at ? String(row.expires_at).slice(0, 10) : '',
      max_employees: Number(row.max_employees ?? 20),
      max_branches: Number(row.max_branches ?? 1),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccessMsg('');

    try {
      const payload = {
        license_key: String(form.license_key).trim().toUpperCase(),
        product_code: 'HRPAY',
        store_name: String(form.store_name).trim() || null,
        customer_name: String(form.customer_name).trim() || null,
        plan: form.plan || 'PRO',
        status: form.status || 'ACTIVE',
        expires_at: form.expires_at ? new Date(`${form.expires_at}T23:59:59Z`).toISOString() : null,
        max_employees: Math.max(1, Number(form.max_employees || 20)),
        max_branches: Math.max(1, Number(form.max_branches || 1)),
      };

      if (editingId) {
        const { error: updErr } = await supabase
          .from('store_licenses')
          .update(payload)
          .eq('id', editingId);
        if (updErr) throw updErr;
        setSuccessMsg('อัปเดตคีย์และโควตา HRPay เรียบร้อยแล้ว');
      } else {
        const { error: insErr } = await supabase.from('store_licenses').insert([payload]);
        if (insErr) throw insErr;
        setSuccessMsg(`สร้างคีย์ ${payload.license_key} เรียบร้อยแล้ว`);
      }

      resetForm();
      await loadHrPayLicenses();
      if (typeof onSaved === 'function') onSaved();
    } catch (err) {
      setError(err?.message || 'บันทึกคีย์ HRPay ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (row) => {
    const nextStatus = row.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const { error: updErr } = await supabase
        .from('store_licenses')
        .update({ status: nextStatus })
        .eq('id', row.id);
      if (updErr) throw updErr;
      await loadHrPayLicenses();
      if (typeof onSaved === 'function') onSaved();
    } catch (err) {
      setError(err?.message || 'เปลี่ยนสถานะไม่สำเร็จ');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-slate-900 border border-slate-700 text-slate-100 shadow-2xl overflow-hidden my-8">
        <div className="px-6 py-4 bg-slate-800/80 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                HRPAY SaaS
              </span>
              จัดการ License Key และโควตาระบบเงินเดือน (HRPay)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              สร้างคีย์และกำหนดจำนวนพนักงานสูงสุด (max_employees) / สาขาสูงสุด (max_branches) ลงใน store_licenses
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white"
          >
            ปิดหน้าต่าง
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs">
              {successMsg}
            </div>
          )}

          {/* Form Create / Edit */}
          <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-indigo-300">
                {editingId ? 'แก้ไข License Key เดิม' : 'สร้าง License Key ใหม่สำหรับลูกค้า HRPay'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-white underline"
                >
                  ยกเลิกการแก้ไข (สร้างใหม่)
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">License Key</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    required
                    value={form.license_key}
                    onChange={(e) => setForm({ ...form, license_key: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, license_key: generateHrPayKey() })}
                    className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 shrink-0"
                    title="สุ่มคีย์ใหม่"
                  >
                    สุ่ม
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">ชื่อบริษัท / องค์กรลูกค้า</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น บริษัท ตัวอย่าง จำกัด"
                  value={form.store_name}
                  onChange={(e) => setForm({ ...form, store_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">ชื่อผู้ติดต่อ / เจ้าของ</label>
                <input
                  type="text"
                  placeholder="ชื่อลูกค้าหรือเบอร์โทร"
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">แพ็กเกจ (Plan)</label>
                <select
                  value={form.plan}
                  onChange={(e) => setForm({ ...form, plan: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  <option value="STARTER">STARTER</option>
                  <option value="PRO">PRO</option>
                  <option value="ENTERPRISE">ENTERPRISE</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-indigo-300 font-semibold mb-1">
                  พนักงานสูงสุด (คน)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.max_employees}
                  onChange={(e) => setForm({ ...form, max_employees: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-indigo-500/50 text-xs font-bold text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-indigo-300 font-semibold mb-1">
                  สาขาสูงสุด (สาขา)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.max_branches}
                  onChange={(e) => setForm({ ...form, max_branches: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-indigo-500/50 text-xs font-bold text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">วันหมดอายุ (ว่าง=ตลอดชีพ)</label>
                <input
                  type="date"
                  value={form.expires_at}
                  onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">สถานะ</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  <option value="ACTIVE">ACTIVE (ใช้งานได้)</option>
                  <option value="SUSPENDED">SUSPENDED (ระงับ)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-bold text-white"
              >
                {saving ? 'กำลังบันทึก...' : editingId ? 'บันทึกการแก้ไขคีย์' : 'สร้าง License Key HRPay'}
              </button>
            </div>
          </form>

          {/* Table List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-white">
                รายการ License Key ของ HRPay ({licenses.length} รายการ)
              </h3>
              <button
                type="button"
                onClick={loadHrPayLicenses}
                className="text-xs text-indigo-400 hover:text-indigo-300"
              >
                รีเฟรชรายการ
              </button>
            </div>

            {loading ? (
              <div className="text-center py-6 text-xs text-slate-400">กำลังโหลดข้อมูล...</div>
            ) : licenses.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500 bg-slate-950/50 rounded-xl border border-slate-800">
                ยังไม่มี License Key สำหรับ HRPay — กรอกฟอร์มด้านบนเพื่อสร้างคีย์แรกได้เลย
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800/80 text-slate-300">
                    <tr>
                      <th className="px-3 py-2.5">License Key</th>
                      <th className="px-3 py-2.5">บริษัทลูกค้า</th>
                      <th className="px-3 py-2.5">แพ็กเกจ</th>
                      <th className="px-3 py-2.5">โควตา (คน / สาขา)</th>
                      <th className="px-3 py-2.5">หมดอายุ</th>
                      <th className="px-3 py-2.5">สถานะ</th>
                      <th className="px-3 py-2.5 text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-950/40">
                    {licenses.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-800/40">
                        <td className="px-3 py-2.5 font-mono font-bold text-indigo-300">
                          {row.license_key}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-white">{row.store_name || '-'}</div>
                          {row.customer_name && (
                            <div className="text-[11px] text-slate-400">{row.customer_name}</div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">{row.plan || 'PRO'}</td>
                        <td className="px-3 py-2.5 font-semibold text-emerald-300">
                          {row.max_employees ?? 20} คน / {row.max_branches ?? 1} สาขา
                        </td>
                        <td className="px-3 py-2.5 text-slate-400">
                          {row.expires_at ? String(row.expires_at).slice(0, 10) : 'ตลอดชีพ'}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === 'ACTIVE'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(row)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                          >
                            แก้ไข
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(row)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300"
                          >
                            {row.status === 'ACTIVE' ? 'ระงับ' : 'เปิดใช้'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
