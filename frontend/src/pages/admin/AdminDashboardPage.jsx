import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  FileText,
  FolderKanban,
  Mail,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import api from '../../services/api';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDate } from '../../utils/formatters';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentTitle('Dashboard — Agency.nv Admin');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#EAF4FF] border-t-[#2786E8]" />
      </div>
    );
  }

  const totals = stats?.totals || {};
  const cards = [
    { label: 'Total Projects', value: totals.projects ?? 0, icon: FolderKanban, to: '/admin/portfolios', color: 'bg-[#EAF4FF] text-[#2786E8]' },
    { label: 'Total Services', value: totals.services ?? 0, icon: Briefcase, to: '/admin/services', color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Blog Posts', value: totals.blog_posts ?? 0, icon: FileText, to: '/admin/blog', color: 'bg-emerald-50 text-emerald-600' },
    { label: 'New Messages', value: totals.new_messages ?? 0, icon: Mail, to: '/admin/messages', color: 'bg-amber-50 text-amber-600' },
    { label: 'Pending Bookings', value: totals.pending_bookings ?? 0, icon: CalendarClock, to: '/admin/bookings', color: 'bg-rose-50 text-rose-600' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-[26px] font-semibold text-[#101828]">Overview</h1>
        <p className="mt-1 text-[14px] text-[#737B87]">
          Real-time agency metrics, inquiries, and content publishing activity.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(({ label, value, icon: Icon, to, color }) => (
          <Link
            key={label}
            to={to}
            className="rounded-2xl border border-[#E5EAF0] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#65A9ED]"
          >
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="mt-4 font-display text-[28px] font-bold leading-none text-[#101828]">
              {value}
            </div>
            <div className="mt-1.5 text-[13px] font-medium text-[#737B87]">{label}</div>
          </Link>
        ))}
      </div>

      {/* Activity Chart */}
      <div className="rounded-3xl border border-[#E5EAF0] bg-white p-6">
        <div className="mb-6">
          <h2 className="font-display text-[18px] font-semibold text-[#101828]">
            Monthly Website Activity
          </h2>
          <p className="text-[13px] text-[#737B87]">
            Contact messages, discovery call bookings, and published posts over the last 6 months.
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats?.monthly_activity || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
              <XAxis dataKey="month" stroke="#737B87" fontSize={12} />
              <YAxis stroke="#737B87" fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="messages" name="Messages" fill="#2786E8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="bookings" name="Bookings" fill="#65A9ED" radius={[6, 6, 0, 0]} />
              <Bar dataKey="posts" name="Blog Posts" fill="#101828" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E5EAF0] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[17px] font-semibold text-[#101828]">Recent Messages</h2>
            <Link to="/admin/messages" className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2786E8]">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#E5EAF0]">
            {(stats?.recent_messages || []).length === 0 ? (
              <AdminEmptyState title="No Data Found" description="No recent contact messages." />
            ) : (stats?.recent_messages || []).map((msg) => (
              <div key={msg.id} className="flex items-start justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold text-[#101828]">{msg.full_name}</div>
                  <div className="truncate text-[13px] text-[#737B87]">{msg.subject}</div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                  msg.status === 'new' ? 'bg-[#EAF4FF] text-[#2786E8]' : 'bg-[#F1F5F9] text-[#525A66]'
                }`}>
                  {msg.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E5EAF0] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[17px] font-semibold text-[#101828]">Recent Bookings</h2>
            <Link to="/admin/bookings" className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2786E8]">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#E5EAF0]">
            {(stats?.recent_bookings || []).length === 0 ? (
              <AdminEmptyState title="No Data Found" description="No recent discovery bookings." />
            ) : (stats?.recent_bookings || []).map((b) => (
              <div key={b.id} className="flex items-start justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold text-[#101828]">{b.full_name}</div>
                  <div className="truncate text-[13px] text-[#737B87]">
                    {b.project_type} • {formatDate(b.preferred_date)}
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                  b.status === 'pending'
                    ? 'bg-amber-50 text-amber-700'
                    : b.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-[#F1F5F9] text-[#525A66]'
                }`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
