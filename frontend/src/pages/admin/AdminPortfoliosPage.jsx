import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { resolveMediaUrl } from '../../utils/media';
import { extractApiError, parseListField } from '../../utils/formatters';

const EMPTY = {
  title: '',
  category_id: '',
  industry: '',
  client_name: '',
  summary: '',
  description: '',
  challenge: '',
  solution: '',
  results: '',
  technologies: '',
  thumbnail_url: '',
  live_url: '',
  completed_at: '',
  is_featured: false,
  is_published: true,
};

export function AdminPortfoliosPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  useDocumentTitle('Manage Portfolio — Agency.nv Admin');

  const load = async () => {
    const [pRes, cRes] = await Promise.all([
      api.get('/admin/portfolios?per_page=50'),
      api.get('/admin/portfolio-categories'),
    ]);
    setItems(pRes.data?.data || []);
    setCategories(cRes.data?.data || []);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFile(null);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      category_id: item.category_id || '',
      industry: item.industry || '',
      client_name: item.client_name || '',
      summary: item.summary || '',
      description: item.description || '',
      challenge: item.challenge || '',
      solution: item.solution || '',
      results: item.results || '',
      technologies: parseListField(item.technologies).join(', '),
      thumbnail_url: item.thumbnail && item.thumbnail.startsWith('http') ? item.thumbnail : '',
      live_url: item.live_url || '',
      completed_at: item.completed_at || '',
      is_featured: Boolean(item.is_featured),
      is_published: Boolean(item.is_published),
    });
    setFile(null);
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'is_featured' || k === 'is_published') {
          fd.append(k, v ? '1' : '0');
        } else if (v !== '' && v !== null) {
          fd.append(k, v);
        }
      });
      if (file) fd.append('thumbnail', file);

      if (editing) {
        fd.append('_method', 'PUT');
        await api.post(`/admin/portfolios/${editing.id}`, fd);
        toast.success('Project updated.');
      } else {
        await api.post('/admin/portfolios', fd);
        toast.success('Project created.');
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
    if (!window.confirm(`Delete project "${item.title}"?`)) return;
    await api.delete(`/admin/portfolios/${item.id}`);
    toast.success('Project deleted.');
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] font-semibold text-[#101828]">Portfolio</h1>
          <p className="text-[14px] text-[#737B87]">Upload thumbnails and curate showcase case studies.</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-full bg-[#2786E8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1B6BC4]">
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#E5EAF0] bg-white">
        <table className="w-full min-w-[720px] text-left text-[14px]">
          <thead className="border-b border-[#E5EAF0] bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">
            <tr>
              <th className="px-6 py-4">Project</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Industry</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]">
            {items.length === 0 ? (
              <tr><td colSpan={5}><AdminEmptyState title="No Data Found" description="No portfolio projects found." /></td></tr>
            ) : items.map((item) => (
              <tr key={item.id} className="hover:bg-[#F8FBFF]">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {item.thumbnail ? (
                      <img src={resolveMediaUrl(item.thumbnail)} alt={item.title} className="h-11 w-16 rounded-lg object-cover" />
                    ) : (
                      <div className="h-11 w-16 rounded-lg bg-[#EAF4FF]" />
                    )}
                    <div>
                      <div className="font-semibold text-[#101828]">{item.title}</div>
                      <div className="text-[12px] text-[#737B87]">{item.client_name || item.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-[#525A66]">{item.category?.name || '—'}</td>
                <td className="px-6 py-4 text-[#525A66]">{item.industry || '—'}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${item.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {item.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openEdit(item)} className="rounded-lg p-2 text-[#525A66] hover:bg-[#EAF4FF] hover:text-[#2786E8]"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(item)} className="rounded-lg p-2 text-[#525A66] hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal open={modalOpen} title={editing ? 'Edit Project' : 'Add Project'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {error && <div className="rounded-xl bg-red-50 p-3 text-[13px] text-red-700">{error}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Project Title *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Category</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]">
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Industry</label>
              <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Client Name</label>
              <input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Summary *</label>
            <textarea required rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Technologies (comma-separated)</label>
            <input value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} placeholder="React, Laravel, MySQL" className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Upload Thumbnail</label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-[13px]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Or Thumbnail URL</label>
              <input value={form.thumbnail_url} onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })} placeholder="https://..." className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Challenge</label>
              <textarea rows={2} value={form.challenge} onChange={(e) => setForm({ ...form, challenge: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Solution</label>
              <textarea rows={2} value={form.solution} onChange={(e) => setForm({ ...form, solution: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Results / Impact</label>
            <textarea rows={2} value={form.results} onChange={(e) => setForm({ ...form, results: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
              Published
            </label>
            <label className="flex items-center gap-2 text-[14px]">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Featured
            </label>
          </div>
          <div className="flex justify-end gap-3 border-t border-[#E5EAF0] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-[#E5EAF0] px-5 py-2 text-[14px]">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-full bg-[#2786E8] px-6 py-2 text-[14px] font-semibold text-white">
              {saving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
