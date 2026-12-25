import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { BrandMark } from '../../components/BrandMark';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function AdminClientsPage() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [file, setFile] = useState(null);

  useDocumentTitle('Clients & Brands — Agency.nv Admin');

  const load = async () => {
    const { data } = await api.get('/admin/clients');
    setItems(data.data || []);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const fd = new FormData();
    fd.append('name', name.trim());
    if (websiteUrl.trim()) fd.append('website_url', websiteUrl.trim());
    if (file) fd.append('logo', file);
    await api.post('/admin/clients', fd);
    setName('');
    setWebsiteUrl('');
    setFile(null);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#101828]">Clients & Platforms</h1>
        <p className="text-[14px] text-[#737B87]">Manage brand logos featured below the hero section.</p>
      </div>

      <form onSubmit={handleAdd} className="grid gap-3 rounded-3xl border border-[#E5EAF0] bg-white p-6 sm:grid-cols-4">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Brand name" className="rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
        <input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://website.com" className="rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="self-center text-[12.5px]" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2786E8] px-4 py-2.5 text-[14px] font-semibold text-white">
          <Plus className="h-4 w-4" /> Add Brand
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-[#E5EAF0] bg-white">
            <AdminEmptyState title="No Data Found" description="No client brands have been added yet." />
          </div>
        ) : items.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-2xl border border-[#E5EAF0] bg-white px-5 py-4">
            <BrandMark client={item} />
            <button onClick={async () => { await api.delete(`/admin/clients/${item.id}`); load(); }} className="rounded-lg p-2 text-[#737B87] hover:bg-red-50 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
