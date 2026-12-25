import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Trash2, Eye } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDate } from '../../utils/formatters';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ status: 'pending', preferred_date: '', preferred_time: '', admin_notes: '' });
  const toast = useToast();
  const { refreshBadges } = useOutletContext() || {};

  useDocumentTitle('Discovery Bookings — Agency.nv Admin');

  const load = async () => {
    const q = statusFilter ? `?status=${statusFilter}` : '';
    const { data } = await api.get(`/admin/bookings${q}`);
    setBookings(data.data || []);
  };

  useEffect(() => { load(); }, [statusFilter]);

  const openBooking = (b) => {
    setSelected(b);
    setForm({
      status: b.status,
      preferred_date: b.preferred_date || '',
      preferred_time: b.preferred_time || '',
      admin_notes: b.admin_notes || '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return;
    await api.put(`/admin/bookings/${selected.id}`, form);
    setSelected(null);
    toast.success('Booking updated successfully.');
    await load();
    refreshBadges?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[24px] font-semibold text-[#101828]">Discovery Bookings</h1>
          <p className="text-[14px] text-[#737B87]">Approve, reschedule, or manage incoming discovery call requests.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-[14px]">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rescheduled">Rescheduled</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#E5EAF0] bg-white">
        <table className="w-full min-w-[720px] text-left text-[14px]">
          <thead className="border-b border-[#E5EAF0] bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">
            <tr>
              <th className="px-6 py-4">Client</th>
              <th className="px-6 py-4">Project Type</th>
              <th className="px-6 py-4">Preferred Slot</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]">
            {bookings.length === 0 ? (
              <tr><td colSpan={5}><AdminEmptyState title="No Data Found" description="No discovery bookings found." /></td></tr>
            ) : bookings.map((b) => (
              <tr key={b.id} className="hover:bg-[#F8FBFF]">
                <td className="px-6 py-4">
                  <div className="font-semibold text-[#101828]">{b.full_name}</div>
                  <div className="text-[12px] text-[#737B87]">{b.company_name || b.email}</div>
                </td>
                <td className="px-6 py-4 text-[#344054]">{b.project_type}</td>
                <td className="px-6 py-4 text-[#525A66]">{formatDate(b.preferred_date)} • {b.preferred_time}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold capitalize ${
                    b.status === 'pending'
                      ? 'bg-amber-50 text-amber-700'
                      : b.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : b.status === 'rejected'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {b.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openBooking(b)} className="rounded-lg p-2 text-[#525A66] hover:bg-[#EAF4FF] hover:text-[#2786E8]"><Eye className="h-4 w-4" /></button>
                  <button onClick={async () => { await api.delete(`/admin/bookings/${b.id}`); toast.success('Booking deleted.'); await load(); refreshBadges?.(); }} className="rounded-lg p-2 text-[#525A66] hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal open={Boolean(selected)} title="Manage Discovery Booking" onClose={() => setSelected(null)}>
        {selected && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="rounded-2xl bg-[#F8FAFC] p-4 text-[14px]">
              <div><strong>Name:</strong> {selected.full_name} ({selected.email})</div>
              {selected.company_name && <div><strong>Company:</strong> {selected.company_name}</div>}
              <div><strong>Project:</strong> {selected.project_type}</div>
              <div className="mt-2 text-[#525A66]">{selected.project_description}</div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[13px] font-medium">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3 py-2 text-[14px]">
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rescheduled">Rescheduled</option>
                  <option value="rejected">Rejected</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium">Date</label>
                <input type="date" value={form.preferred_date} onChange={(e) => setForm({ ...form, preferred_date: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3 py-2 text-[14px]" />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-medium">Time</label>
                <input value={form.preferred_time} onChange={(e) => setForm({ ...form, preferred_time: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3 py-2 text-[14px]" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium">Admin Notes</label>
              <textarea rows={3} value={form.admin_notes} onChange={(e) => setForm({ ...form, admin_notes: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
            </div>
            <div className="flex justify-end gap-3 border-t border-[#E5EAF0] pt-4">
              <button type="button" onClick={() => setSelected(null)} className="rounded-full border border-[#E5EAF0] px-5 py-2 text-[14px]">Cancel</button>
              <button type="submit" className="rounded-full bg-[#2786E8] px-6 py-2 text-[14px] font-semibold text-white">Update Booking</button>
            </div>
          </form>
        )}
      </AdminModal>
    </div>
  );
}
