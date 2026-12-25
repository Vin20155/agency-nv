import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  FolderKanban,
  FileText,
  Tags,
  MessageSquareQuote,
  Building2,
  Mail,
  CalendarClock,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { BrandLogo } from '../components/BrandLogo';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/services', label: 'Services', icon: Briefcase },
  { to: '/admin/portfolios', label: 'Portfolio', icon: FolderKanban },
  { to: '/admin/blog', label: 'Blog Posts', icon: FileText },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/admin/clients', label: 'Clients', icon: Building2 },
  { to: '/admin/messages', label: 'Contact Messages', icon: Mail, badgeKey: 'new_messages' },
  { to: '/admin/bookings', label: 'Discovery Bookings', icon: CalendarClock, badgeKey: 'pending_bookings' },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badges, setBadges] = useState({ new_messages: 0, pending_bookings: 0 });

  const refreshBadges = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/dashboard');
      setBadges({
        new_messages: data?.totals?.new_messages ?? 0,
        pending_bookings: data?.totals?.pending_bookings ?? 0,
      });
    } catch {
      // Keep previous badge counts if request fails
    }
  }, []);

  useEffect(() => {
    refreshBadges();
  }, [location.pathname, refreshBadges]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col bg-white border-r border-[#E5EAF0]">
      <div className="flex h-16 items-center justify-between border-b border-[#E5EAF0] px-6">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo name={settings.site_name || 'Agency.nv'} logoUrl={settings.logo_url} />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-[#737B87] hover:bg-[#F1F5F9] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {SIDEBAR_ITEMS.map(({ to, label, icon: Icon, end, badgeKey }) => {
          const count = badgeKey ? badges[badgeKey] : 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition ${
                  isActive
                    ? 'bg-[#EAF4FF] text-[#2786E8]'
                    : 'text-[#525A66] hover:bg-[#F8FAFC] hover:text-[#101828]'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </span>
              {count > 0 && (
                <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#E5EAF0] p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-red-600 transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F9FC] text-[#101828]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{renderSidebar()}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#101828]/40 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[80vw]">{renderSidebar()}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5EAF0] bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#E5EAF0] p-2 text-[#101828] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-[14px] font-semibold text-[#101828]">Admin Dashboard</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-full border border-[#E5EAF0] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#525A66] transition hover:border-[#2786E8] hover:text-[#2786E8] sm:inline-flex"
            >
              View Website
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2786E8] text-[12px] font-bold text-white">
                {(user?.name || 'A')[0].toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <div className="text-[13px] font-semibold leading-none text-[#101828]">{user?.name}</div>
                <div className="mt-0.5 text-[11px] text-[#737B87]">{user?.email}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet context={{ refreshBadges }} />
        </main>
      </div>
    </div>
  );
}
