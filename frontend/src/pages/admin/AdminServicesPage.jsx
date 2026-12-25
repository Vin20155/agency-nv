import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { ServiceIcon } from '../../components/ServiceIcon';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { extractApiError, parseListField } from '../../utils/formatters';

const ICON_OPTIONS = ['Rocket', 'Code2', 'Smartphone', 'Palette', 'Workflow', 'ShieldCheck', 'Layers', 'Globe', 'Cpu', 'BarChart3'];

const EMPTY_FORM = {
  title: '',
  icon: 'Layers',
  short_description: '',
  description: '',
  features: '',
  deliverables: '',
  sort_order: 0,
  is_active: true,
  is_featured: false,
};

export function AdminServicesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  useDocumentTitle('Manage Services — Agency.nv Admin');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/services');
      setItems(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      icon: item.icon || 'Layers',
      short_description: item.short_description || '',
      description: item.description || '',
      features: parseListField(item.features).join('\n'),
      deliverables: parseListField(item.deliverables).join('\n'),
      sort_order: item.sort_order ?? 0,
      is_active: Boolean(item.is_active),
      is_featured: Boolean(item.is_featured),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        features: form.features.split('\n').map((s) => s.trim()).filter(Boolean),
        deliverables: form.deliverables.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      if (editing) {
        await api.put(`/admin/services/${editing.id}`, payload);
        toast.success('Service updated.');
      } else {
        await api.post('/admin/services', payload);
        toast.success('Service created.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      const msg = extractApiError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete service "${item.title}"?`)) return;
    await api.delete(`/admin/services/${item.id}`);
    toast.success('Service deleted.');
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] font-semibold text-[#101828]">Services</h1>
          <p className="text-[14px] text-[#737B87]">Manage service offerings shown on the homepage and detail pages.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#2786E8] px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1B6BC4]"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#E5EAF0] bg-white">
        <table className="w-full min-w-[680px] text-left text-[14px]">
          <thead className="border-b border-[#E5EAF0] bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">
            <tr>
              <th className="px-6 py-4">Service</th>
              <th className="px-6 py-4">Features</th>
              <th className="px-6 py-4">Order</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-[#737B87]">Loading services...</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5}><AdminEmptyState title="No Data Found" description="No services have been added yet." /></td></tr>
            ) : items.map((item) => (
              <tr key={item.id} className="hover:bg-[#F8FBFF]">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#2786E8]">
                      <ServiceIcon name={item.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-[#101828]">{item.title}</div>
                      <div className="text-[12px] text-[#737B87]">/{item.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-[#525A66]">{parseListField(item.features).length} items</td>
                <td className="px-6 py-4 text-[#525A66]">{item.sort_order}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${item.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {item.is_active ? 'Active' : 'Hidden'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="inline-flex gap-2">
                    <button onClick={() => openEdit(item)} className="rounded-lg p-2 text-[#525A66] hover:bg-[#EAF4FF] hover:text-[#2786E8]"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(item)} className="rounded-lg p-2 text-[#525A66] hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal open={modalOpen} title={editing ? 'Edit Service' : 'Add Service'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {error && <div className="rounded-xl bg-red-50 p-3 text-[13px] text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium text-[#344054]">Title *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#2786E8]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium text-[#344054]">Icon</label>
              <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#2786E8]">
                {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium text-[#344054]">Short Description *</label>
            <textarea required rows={2} value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#2786E8]" />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium text-[#344054]">Full Description</label>
            <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#2786E8]" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium text-[#344054]">Features (one per line)</label>
              <textarea rows={4} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#2786E8]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium text-[#344054]">Deliverables (one per line)</label>
              <textarea rows={4} value={form.deliverables} onChange={(e) => setForm({ ...form, deliverables: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px] outline-none focus:border-[#2786E8]" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <label className="mb-1 block text-[13px] font-medium text-[#344054]">Sort Order</label>
              <input type="number" min="0" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className="w-24 rounded-xl border border-[#E5EAF0] px-3 py-2 text-[14px]" />
            </div>
            <label className="mt-5 flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Active
            </label>
            <label className="mt-5 flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Featured
            </label>
          </div>
          <div className="flex justify-end gap-3 border-t border-[#E5EAF0] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-[#E5EAF0] px-5 py-2 text-[14px] font-medium">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-full bg-[#2786E8] px-6 py-2 text-[14px] font-semibold text-white disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
