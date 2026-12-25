import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import api from '../../services/api';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const EMPTY = { client_name: '', role: '', company: '', quote: '', rating: 5, is_sample: true, is_featured: true };

export function AdminTestimonialsPage() {
  const [items, setItems] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  useDocumentTitle('Testimonials — Agency.nv Admin');

  const load = async () => {
    const { data } = await api.get('/admin/testimonials');
    setItems(data.data || []);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (editing) await api.put(`/admin/testimonials/${editing.id}`, form);
    else await api.post('/admin/testimonials', form);
    setModalOpen(false);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] font-semibold text-[#101828]">Testimonials</h1>
          <p className="text-[14px] text-[#737B87]">Manage client reviews displayed on the homepage.</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(EMPTY); setModalOpen(true); }} className="inline-flex items-center gap-2 rounded-full bg-[#2786E8] px-5 py-2.5 text-[14px] font-semibold text-white">
          <Plus className="h-4 w-4" /> Add Testimonial
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-[#E5EAF0] bg-white">
            <AdminEmptyState title="No Data Found" description="No testimonials have been added yet." />
          </div>
        ) : items.map((item) => (
          <div key={item.id} className="flex flex-col rounded-3xl border border-[#E5EAF0] bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: item.rating || 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              {item.is_sample && <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[11px] text-[#647082]">Sample</span>}
            </div>
            <p className="mt-4 flex-1 text-[14px] leading-relaxed text-[#344054]">“{item.quote}”</p>
            <div className="mt-4 flex items-center justify-between border-t border-[#E5EAF0] pt-4">
              <div>
                <div className="text-[14px] font-semibold text-[#101828]">{item.client_name}</div>
                <div className="text-[12px] text-[#737B87]">{item.company}</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditing(item); setForm(item); setModalOpen(true); }} className="rounded-lg p-2 hover:bg-[#EAF4FF] hover:text-[#2786E8]"><Pencil className="h-4 w-4" /></button>
                <button onClick={async () => { await api.delete(`/admin/testimonials/${item.id}`); load(); }} className="rounded-lg p-2 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModal open={modalOpen} title={editing ? 'Edit Testimonial' : 'Add Testimonial'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Client Name *</label>
              <input required value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Company *</label>
              <input required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Role</label>
              <input value={form.role || ''} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Rating</label>
              <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]">
                {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Quote *</label>
            <textarea required rows={3} value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
            <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={form.is_sample} onChange={(e) => setForm({ ...form, is_sample: e.target.checked })} /> Mark as Sample</label>
          </div>
          <div className="flex justify-end gap-3 border-t border-[#E5EAF0] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-[#E5EAF0] px-5 py-2 text-[14px]">Cancel</button>
            <button type="submit" className="rounded-full bg-[#2786E8] px-6 py-2 text-[14px] font-semibold text-white">Save</button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
