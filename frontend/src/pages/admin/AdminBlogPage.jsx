import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { extractApiError, formatDate } from '../../utils/formatters';

const EMPTY = {
  title: '',
  category_id: '',
  excerpt: '',
  content: '',
  featured_image_url: '',
  read_time: 5,
  is_published: true,
};

export function AdminBlogPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  useDocumentTitle('Manage Blog — Agency.nv Admin');

  const load = async () => {
    const [bRes, cRes] = await Promise.all([
      api.get('/admin/blog?per_page=50'),
      api.get('/admin/blog-categories'),
    ]);
    setPosts(bRes.data?.data || []);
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

  const openEdit = (post) => {
    setEditing(post);
    setForm({
      title: post.title || '',
      category_id: post.category_id || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      featured_image_url: post.featured_image && post.featured_image.startsWith('http') ? post.featured_image : '',
      read_time: post.read_time || 5,
      is_published: Boolean(post.is_published),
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
        if (k === 'is_published') fd.append(k, v ? '1' : '0');
        else if (v !== '' && v !== null) fd.append(k, v);
      });
      if (file) fd.append('featured_image', file);

      if (editing) {
        fd.append('_method', 'PUT');
        await api.post(`/admin/blog/${editing.id}`, fd);
        toast.success('Article updated.');
      } else {
        await api.post('/admin/blog', fd);
        toast.success('Article published.');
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

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete article "${post.title}"?`)) return;
    await api.delete(`/admin/blog/${post.id}`);
    toast.success('Article deleted.');
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] font-semibold text-[#101828]">Blog Posts</h1>
          <p className="text-[14px] text-[#737B87]">Publish articles and insights for your audience.</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-full bg-[#2786E8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1B6BC4]">
          <Plus className="h-4 w-4" /> New Article
        </button>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#E5EAF0] bg-white">
        <table className="w-full min-w-[680px] text-left text-[14px]">
          <thead className="border-b border-[#E5EAF0] bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">
            <tr>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Published</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]">
            {posts.length === 0 ? (
              <tr><td colSpan={5}><AdminEmptyState title="No Data Found" description="No blog posts have been published yet." /></td></tr>
            ) : posts.map((post) => (
              <tr key={post.id} className="hover:bg-[#F8FBFF]">
                <td className="px-6 py-4 font-semibold text-[#101828]">{post.title}</td>
                <td className="px-6 py-4 text-[#525A66]">{post.category?.name || '—'}</td>
                <td className="px-6 py-4 text-[#525A66]">{formatDate(post.published_at || post.created_at)}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${post.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {post.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openEdit(post)} className="rounded-lg p-2 text-[#525A66] hover:bg-[#EAF4FF] hover:text-[#2786E8]"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(post)} className="rounded-lg p-2 text-[#525A66] hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal open={modalOpen} title={editing ? 'Edit Article' : 'New Article'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {error && <div className="rounded-xl bg-red-50 p-3 text-[13px] text-red-700">{error}</div>}
          <div>
            <label className="mb-1 block text-[13px] font-medium">Title *</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Category</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]">
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Read Time (minutes)</label>
              <input type="number" min="1" value={form.read_time} onChange={(e) => setForm({ ...form, read_time: Number(e.target.value) })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Excerpt *</label>
            <textarea required rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Content *</label>
            <textarea required rows={7} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13px] font-medium">Featured Image Upload</label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-[13px]" />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Or Image URL</label>
              <input value={form.featured_image_url} onChange={(e) => setForm({ ...form, featured_image_url: e.target.value })} placeholder="https://..." className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
            Published
          </label>
          <div className="flex justify-end gap-3 border-t border-[#E5EAF0] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-[#E5EAF0] px-5 py-2 text-[14px]">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-full bg-[#2786E8] px-6 py-2 text-[14px] font-semibold text-white">
              {saving ? 'Saving...' : 'Save Article'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
