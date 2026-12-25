import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Trash2, Eye } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDate } from '../../utils/formatters';

export function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const toast = useToast();
  const { refreshBadges } = useOutletContext() || {};

  useDocumentTitle('Contact Messages — Agency.nv Admin');

  const load = async () => {
    const q = statusFilter ? `?status=${statusFilter}` : '';
    const { data } = await api.get(`/admin/contact-messages${q}`);
    setMessages(data.data || []);
  };

  useEffect(() => { load(); }, [statusFilter]);

  const openMessage = async (msg) => {
    setSelected(msg);
    setNotes(msg.admin_notes || '');
    if (msg.status === 'new') {
      await api.put(`/admin/contact-messages/${msg.id}`, { status: 'read' });
      await load();
      refreshBadges?.();
    }
  };

  const updateStatus = async (status) => {
    if (!selected) return;
    await api.put(`/admin/contact-messages/${selected.id}`, { status, admin_notes: notes });
    setSelected({ ...selected, status, admin_notes: notes });
    toast.success(`Message marked as ${status}.`);
    await load();
    refreshBadges?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] font-semibold text-[#101828]">Contact Messages</h1>
          <p className="text-[14px] text-[#737B87]">Review and track inquiries submitted via the Contact page.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-[14px]">
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#E5EAF0] bg-white">
        <table className="w-full min-w-[700px] text-left text-[14px]">
          <thead className="border-b border-[#E5EAF0] bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">
            <tr>
              <th className="px-6 py-4">Sender</th>
              <th className="px-6 py-4">Subject</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]">
            {messages.length === 0 ? (
              <tr><td colSpan={5}><AdminEmptyState title="No Data Found" description="No contact messages found." /></td></tr>
            ) : messages.map((msg) => (
              <tr key={msg.id} className="hover:bg-[#F8FBFF]">
                <td className="px-6 py-4">
                  <div className="font-semibold text-[#101828]">{msg.full_name}</div>
                  <div className="text-[12px] text-[#737B87]">{msg.email}</div>
                </td>
                <td className="px-6 py-4 text-[#344054]">{msg.subject}</td>
                <td className="px-6 py-4 text-[#737B87]">{formatDate(msg.created_at)}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold capitalize ${
                    msg.status === 'new' ? 'bg-[#EAF4FF] text-[#2786E8]' : msg.status === 'replied' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {msg.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openMessage(msg)} className="rounded-lg p-2 text-[#525A66] hover:bg-[#EAF4FF] hover:text-[#2786E8]"><Eye className="h-4 w-4" /></button>
                  <button onClick={async () => { await api.delete(`/admin/contact-messages/${msg.id}`); toast.success('Message deleted.'); await load(); refreshBadges?.(); }} className="rounded-lg p-2 text-[#525A66] hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal open={Boolean(selected)} title={selected?.subject || 'Message Details'} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F8FAFC] p-4 text-[14px]">
              <div><strong>From:</strong> {selected.full_name} ({selected.email})</div>
              {selected.phone && <div><strong>Phone:</strong> {selected.phone}</div>}
              <div className="mt-3 whitespace-pre-wrap text-[#344054]">{selected.message}</div>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Internal Admin Notes</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {['read', 'replied', 'archived'].map((st) => (
                <button key={st} onClick={() => updateStatus(st)} className="rounded-full border border-[#E5EAF0] bg-white px-4 py-1.5 text-[13px] font-semibold capitalize hover:border-[#2786E8] hover:text-[#2786E8]">
                  Mark {st}
                </button>
              ))}
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
