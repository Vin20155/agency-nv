import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function AdminCategoriesPage() {
  const [pCats, setPCats] = useState([]);
  const [bCats, setBCats] = useState([]);
  const [pName, setPName] = useState('');
  const [bName, setBName] = useState('');

  useDocumentTitle('Categories — Agency.nv Admin');

  const load = async () => {
    const [pRes, bRes] = await Promise.all([
      api.get('/admin/portfolio-categories'),
      api.get('/admin/blog-categories'),
    ]);
    setPCats(pRes.data?.data || []);
    setBCats(bRes.data?.data || []);
  };

  useEffect(() => { load(); }, []);

  const addPortfolioCat = async (e) => {
    e.preventDefault();
    if (!pName.trim()) return;
    await api.post('/admin/portfolio-categories', { name: pName.trim() });
    setPName('');
    await load();
  };

  const addBlogCat = async (e) => {
    e.preventDefault();
    if (!bName.trim()) return;
    await api.post('/admin/blog-categories', { name: bName.trim() });
    setBName('');
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#101828]">Categories</h1>
        <p className="text-[14px] text-[#737B87]">Organize portfolio projects and blog articles.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E5EAF0] bg-white p-6">
          <h2 className="font-display text-[17px] font-semibold text-[#101828]">Portfolio Categories</h2>
          <form onSubmit={addPortfolioCat} className="mt-4 flex gap-2">
            <input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="New category name" className="flex-1 rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
            <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-[#2786E8] px-4 py-2 text-[13.5px] font-semibold text-white">
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>
          <ul className="mt-4 divide-y divide-[#E5EAF0]">
            {pCats.length === 0 ? (
              <li><AdminEmptyState title="No Data Found" description="No portfolio categories yet." /></li>
            ) : pCats.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium text-[#101828]">{c.name}</div>
                  <div className="text-[12px] text-[#737B87]">{c.portfolios_count ?? 0} projects</div>
                </div>
                <button onClick={async () => { await api.delete(`/admin/portfolio-categories/${c.id}`); load(); }} className="rounded-lg p-2 text-[#737B87] hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-[#E5EAF0] bg-white p-6">
          <h2 className="font-display text-[17px] font-semibold text-[#101828]">Blog Categories</h2>
          <form onSubmit={addBlogCat} className="mt-4 flex gap-2">
            <input value={bName} onChange={(e) => setBName(e.target.value)} placeholder="New category name" className="flex-1 rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
            <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-[#2786E8] px-4 py-2 text-[13.5px] font-semibold text-white">
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>
          <ul className="mt-4 divide-y divide-[#E5EAF0]">
            {bCats.length === 0 ? (
              <li><AdminEmptyState title="No Data Found" description="No blog categories yet." /></li>
            ) : bCats.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium text-[#101828]">{c.name}</div>
                  <div className="text-[12px] text-[#737B87]">{c.posts_count ?? 0} posts</div>
                </div>
                <button onClick={async () => { await api.delete(`/admin/blog-categories/${c.id}`); load(); }} className="rounded-lg p-2 text-[#737B87] hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
