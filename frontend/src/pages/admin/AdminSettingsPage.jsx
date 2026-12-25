import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, CheckCircle2, Lock } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { extractApiError } from '../../utils/formatters';

export function AdminSettingsPage() {
  const { logout } = useAuth();
  const { refreshSite } = useSite();
  const toast = useToast();
  const navigate = useNavigate();
  const [settings, setSettings] = useState({});
  const [socials, setSocials] = useState([]);
  const [logoFile, setLogoFile] = useState(null);
  const [newSocial, setNewSocial] = useState({ platform: '', url: '' });
  const [saved, setSaved] = useState(false);
  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [pwStatus, setPwStatus] = useState({ loading: false, error: '', success: '' });

  useDocumentTitle('Website Settings — Agency.nv Admin');

  const load = async () => {
    const { data } = await api.get('/admin/settings');
    setSettings(data.settings || {});
    setSocials(data.social_links || []);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    const fd = new FormData();
    Object.entries(settings).forEach(([k, v]) => fd.append(`settings[${k}]`, v ?? ''));
    if (logoFile) fd.append('logo', logoFile);
    await api.post('/admin/settings', fd);
    setLogoFile(null);
    setSaved(true);
    toast.success('Website settings saved.');
    await refreshSite();
    await load();
  };

  const addSocial = async (e) => {
    e.preventDefault();
    if (!newSocial.platform.trim() || !newSocial.url.trim()) return;
    await api.post('/admin/social-links', newSocial);
    setNewSocial({ platform: '', url: '' });
    toast.success('Social link added.');
    await refreshSite();
    await load();
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwStatus({ loading: true, error: '', success: '' });
    try {
      const { data } = await api.post('/admin/change-password', pwForm);
      setPwStatus({
        loading: false,
        error: '',
        success: data.message || 'Password updated! Signing out...',
      });
      setTimeout(async () => {
        await logout();
        navigate('/admin/login');
      }, 1200);
    } catch (err) {
      setPwStatus({
        loading: false,
        error: extractApiError(err, 'Could not update password.'),
        success: '',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-[24px] font-semibold text-[#101828]">Website Settings</h1>
        <p className="text-[14px] text-[#737B87]">Update agency branding, contact details, hero text, and social links.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5 rounded-3xl border border-[#E5EAF0] bg-white p-6 sm:p-8">
        {saved && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Settings saved successfully.
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[13px] font-medium">Agency Name</label>
            <input value={settings.site_name || ''} onChange={(e) => setSettings({ ...settings, site_name: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Contact Email</label>
            <input value={settings.contact_email || ''} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Contact Phone</label>
            <input value={settings.contact_phone || ''} onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Address</label>
            <input value={settings.address || ''} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[13px] font-medium">Hero Description</label>
          <textarea rows={2} value={settings.hero_description || ''} onChange={(e) => setSettings({ ...settings, hero_description: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
        </div>
        <div>
          <label className="mb-1 block text-[13px] font-medium">Footer Description</label>
          <textarea rows={2} value={settings.footer_description || ''} onChange={(e) => setSettings({ ...settings, footer_description: e.target.value })} className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]" />
        </div>
        <div>
          <label className="mb-1 block text-[13px] font-medium">Upload Custom Logo (optional)</label>
          <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} className="text-[13px]" />
        </div>
        <button type="submit" className="rounded-full bg-[#2786E8] px-7 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1B6BC4]">
          Save Settings
        </button>
      </form>

      <div className="rounded-3xl border border-[#E5EAF0] bg-white p-6 sm:p-8">
        <h2 className="font-display text-[18px] font-semibold text-[#101828]">Social Media Links</h2>
        <form onSubmit={addSocial} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input required value={newSocial.platform} onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })} placeholder="Platform (e.g., LinkedIn)" className="rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px] sm:w-48" />
          <input required value={newSocial.url} onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })} placeholder="https://..." className="flex-1 rounded-xl border border-[#E5EAF0] px-3.5 py-2 text-[14px]" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#2786E8] px-4 py-2 text-[13.5px] font-semibold text-white">
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>
        <ul className="mt-5 divide-y divide-[#E5EAF0]">
          {socials.map((s) => (
            <li key={s.id} className="flex items-center justify-between py-3 text-[14px]">
              <div>
                <span className="font-semibold text-[#101828]">{s.platform}</span>{' '}
                <span className="text-[#737B87]">{s.url}</span>
              </div>
              <button onClick={async () => { await api.delete(`/admin/social-links/${s.id}`); await refreshSite(); load(); }} className="rounded-lg p-2 text-[#737B87] hover:bg-red-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={handlePasswordChange} className="space-y-4 rounded-3xl border border-[#E5EAF0] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#2786E8]">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-[18px] font-semibold text-[#101828]">Change Admin Password</h2>
            <p className="text-[13px] text-[#737B87]">
              Updating your password signs out all active sessions for security.
            </p>
          </div>
        </div>

        {pwStatus.error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-700">
            {pwStatus.error}
          </div>
        )}
        {pwStatus.success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> {pwStatus.success}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[13px] font-medium">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.current_password}
              onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
              className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">New Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-medium">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.new_password_confirmation}
              onChange={(e) => setPwForm({ ...pwForm, new_password_confirmation: e.target.value })}
              className="w-full rounded-xl border border-[#E5EAF0] px-3.5 py-2.5 text-[14px]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pwStatus.loading}
          className="rounded-full bg-[#101828] px-7 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#2786E8] disabled:opacity-60"
        >
          {pwStatus.loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
