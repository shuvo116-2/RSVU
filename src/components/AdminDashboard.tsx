import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Database,
  FolderGit2,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Shield,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { api, type AuthStatusResponse } from '../lib/api';
import type {
  AchievementItem,
  AdminBootstrapPayload,
  CommitteeMember,
  EventItem,
  GeneralMember,
  MentorItem,
  ProjectItem,
} from '../types/robotics';
import { SafeImage } from './SafeImage';

interface AdminDashboardProps {
  onClose: () => void;
  onPublicDataChanged: () => Promise<void>;
}

type AdminTab =
  | 'overview'
  | 'committee'
  | 'mentors'
  | 'members'
  | 'projects'
  | 'events'
  | 'achievements'
  | 'gallery'
  | 'applications'
  | 'content'
  | 'settings';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard({ onClose, onPublicDataChanged }: AdminDashboardProps) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showRecoveryHelp, setShowRecoveryHelp] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [bootstrapForm, setBootstrapForm] = useState({
    fullName: '',
    email: '',
    password: '',
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [adminData, setAdminData] = useState<AdminBootstrapPayload | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    let mounted = true;
    api
      .getAuthStatus(authToken)
      .then((status) => {
        if (mounted) {
          setAuthStatus(status);
          setAuthLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setAuthError(err instanceof Error ? err.message : 'Unable to reach auth server.');
          setAuthLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [authToken]);

  const loadAdminData = async (token: string) => {
    const data = await api.getAdminBootstrap(token);
    setAdminData(data);
  };

  useEffect(() => {
    if (authToken) {
      loadAdminData(authToken).catch((err) =>
        showToast('err', err instanceof Error ? err.message : 'Failed to load admin data.'),
      );
    }
  }, [authToken]);

  const refreshAll = async () => {
    if (!authToken) return;
    await loadAdminData(authToken);
    await onPublicDataChanged();
  };

  const handleUploadFile = async (
    e: ChangeEvent<HTMLInputElement>,
    onUrlReady: (url: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file || !authToken) return;
    setUploadingImage(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const { url } = await api.uploadImage(authToken, dataUrl);
      onUrlReady(url);
      showToast('ok', 'Image uploaded safely to server storage.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleBootstrapSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await api.bootstrapAdmin(bootstrapForm);
      setAuthToken(res.token);
      setAuthStatus({
        setupRequired: false,
        hasEnvPasscode: false,
        authenticated: true,
        user: res.user,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await api.loginAdmin(loginForm);
      setAuthToken(res.token);
      setAuthStatus((prev) =>
        prev ? { ...prev, authenticated: true, user: res.user } : null,
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  // Sub-forms state
  const [editingCommittee, setEditingCommittee] = useState<Partial<CommitteeMember> | null>(null);
  const [newSessionForm, setNewSessionForm] = useState({ yearLabel: '', title: '', isCurrent: false });
  const [editingMentor, setEditingMentor] = useState<Partial<MentorItem> | null>(null);
  const [editingMember, setEditingMember] = useState<Partial<GeneralMember> | null>(null);
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  const [editingEvent, setEditingEvent] = useState<Partial<EventItem> | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<Partial<AchievementItem> | null>(null);
  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Laboratory Sessions',
    caption: '',
    imageUrl: '',
    capturedAt: '',
  });
  const [settingsDraft, setSettingsDraft] = useState<AdminBootstrapPayload['settings'] | null>(null);

  useEffect(() => {
    if (adminData) {
      setSettingsDraft(adminData.settings);
    }
  }, [adminData]);

  // Auth Gate Screen
  if (!authToken || !authStatus?.authenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/95 p-4 overflow-y-auto">
        <div className="w-full max-w-md rounded-lg border border-[#1B2B3B] bg-[#090F18] p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#1B2B3B] pb-4">
            <div className="flex items-center gap-2.5">
              <Shield className="h-5 w-5 text-[#00D9FF]" />
              <span className="font-display text-lg font-bold text-[#F5F8FC]">
                RS·VU Admin Portal
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Return to public website"
              className="rounded border border-[#1B2B3B] p-1.5 text-[#A1AFBD] hover:text-[#F5F8FC]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {authLoading ? (
            <p className="py-10 text-center text-sm text-[#A1AFBD]">
              Verifying server authentication state...
            </p>
          ) : authStatus?.setupRequired ? (
            <form onSubmit={handleBootstrapSubmit} className="mt-6 space-y-4">
              <div className="rounded border border-[#00D9FF]/30 bg-[#00D9FF]/10 p-3.5 text-xs leading-relaxed text-[#F5F8FC]">
                First-run initialization: Create the primary Executive Committee administrator account. Once saved, this setup route locks permanently.
              </div>
              <div>
                <label className="block text-xs text-[#A1AFBD]">Administrator Full Name *</label>
                <input
                  type="text"
                  required
                  value={bootstrapForm.fullName}
                  onChange={(e) =>
                    setBootstrapForm({ ...bootstrapForm, fullName: e.target.value })
                  }
                  className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A1AFBD]">Official Admin Email *</label>
                <input
                  type="email"
                  required
                  value={bootstrapForm.email}
                  onChange={(e) =>
                    setBootstrapForm({ ...bootstrapForm, email: e.target.value })
                  }
                  className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A1AFBD]">
                  Admin Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={bootstrapForm.password}
                  onChange={(e) =>
                    setBootstrapForm({ ...bootstrapForm, password: e.target.value })
                  }
                  className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                />
              </div>
              {authError && (
                <p className="rounded border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-200">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded bg-[#00D9FF] py-2.5 text-xs font-semibold tracking-wider text-[#05080D] hover:bg-[#3CE4FF]"
              >
                INITIALIZE ADMIN ACCESS
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <p className="text-xs text-[#A1AFBD]">
                {authStatus?.hasEnvPasscode
                  ? 'Environment passcode authentication is active.'
                  : 'Sign in with your society administrator credentials.'}
              </p>
              {!authStatus?.hasEnvPasscode && (
                <div>
                  <label className="block text-xs text-[#A1AFBD]">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs text-[#A1AFBD]">
                  {authStatus?.hasEnvPasscode ? 'Admin Passcode' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              {authError && (
                <p className="rounded border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-200">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded bg-[#00D9FF] py-2.5 text-xs font-semibold tracking-wider text-[#05080D] hover:bg-[#3CE4FF]"
              >
                SIGN IN TO DASHBOARD
              </button>

              <button
                type="button"
                onClick={() => setShowRecoveryHelp((v) => !v)}
                className="w-full text-center text-xs text-[#A1AFBD] hover:text-[#00D9FF]"
              >
                Password recovery instructions
              </button>

              {showRecoveryHelp && (
                <div className="rounded border border-[#1B2B3B] bg-[#05080D] p-3 text-xs leading-relaxed text-[#A1AFBD]">
                  For security, passwords are hashed on the server. To recover or override access, set <code className="text-[#00D9FF]">ADMIN_PASSCODE</code> in your deployment environment secrets or configure Supabase Auth in <code className="text-[#00D9FF]">supabase/schema.sql</code>.
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'committee', label: 'Executive Committee', icon: Users },
    { id: 'mentors', label: 'Mentors & Advisors', icon: GraduationCap },
    { id: 'members', label: 'General Members', icon: UserCheck },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'applications', label: 'Applications', icon: Inbox },
    { id: 'content', label: 'Website Content', icon: Globe },
    { id: 'settings', label: 'Social & Contact', icon: Settings },
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#05080D] text-[#F5F8FC]">
      {/* Admin Top Header */}
      <header className="flex items-center justify-between border-b border-[#1B2B3B] bg-[#090F18] px-5 py-3">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-[#00D9FF]" />
          <span className="font-display text-sm font-bold sm:text-base">
            RS·VU Content Management System
          </span>
          <span className="hidden font-mono-tech text-xs text-[#A1AFBD] md:inline">
            / {adminData?.backendMode === 'supabase-configured' ? 'Supabase Mode' : 'Local Express DB Mode'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-[#A1AFBD] sm:inline">
            {authStatus.user?.email}
          </span>
          <button
            type="button"
            onClick={() => {
              setAuthToken(null);
              setAdminData(null);
            }}
            className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#A1AFBD] hover:text-[#F5F8FC]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded bg-[#00D9FF] px-3.5 py-1.5 text-xs font-semibold text-[#05080D]"
          >
            <span>Exit to Site</span>
          </button>
        </div>
      </header>

      {toast && (
        <div
          className={`border-b px-5 py-2 text-xs font-medium ${
            toast.type === 'ok'
              ? 'border-[#00D9FF]/40 bg-[#00D9FF]/15 text-[#F5F8FC]'
              : 'border-rose-500/40 bg-rose-500/20 text-rose-100'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 shrink-0 overflow-y-auto border-r border-[#1B2B3B] bg-[#090F18] p-3 hidden md:block">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                      : 'text-[#A1AFBD] hover:bg-[#101A27] hover:text-[#F5F8FC]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 overflow-y-auto p-5 sm:p-8">
          {/* Mobile Tab Bar */}
          <div className="mb-6 flex gap-1.5 overflow-x-auto pb-2 md:hidden">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium ${
                  activeTab === item.id
                    ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                    : 'border border-[#1B2B3B] bg-[#090F18] text-[#A1AFBD]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {!adminData ? (
            <p className="text-sm text-[#A1AFBD]">Loading society database...</p>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="font-display text-2xl font-bold">Platform Overview</h2>
                    <p className="mt-1 text-sm text-[#A1AFBD]">
                      Manage all public pages, leadership terms, media uploads, and incoming student applications.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[
                      { label: 'Committee Members', value: adminData.committeeMembers.length },
                      { label: 'Faculty Mentors', value: adminData.mentors.length },
                      { label: 'Projects', value: adminData.projects.length },
                      { label: 'Events', value: adminData.events.length },
                      { label: 'Achievements', value: adminData.achievements.length },
                      { label: 'Gallery Photos', value: adminData.gallery.length },
                      { label: 'Membership Applications', value: adminData.applications.length },
                      { label: 'Contact Messages', value: adminData.contactMessages.length },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                      >
                        <p className="font-mono-tech text-[11px] text-[#A1AFBD]">{stat.label}</p>
                        <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#F5F8FC]">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-6">
                    <div className="flex items-center gap-2.5">
                      <Database className="h-5 w-5 text-[#00D9FF]" />
                      <h3 className="font-display text-lg font-semibold">
                        Backend &amp; Supabase Integration Status
                      </h3>
                    </div>
                    <p className="mt-2 text-sm text-[#A1AFBD]">
                      {adminData.backendMode === 'supabase-configured'
                        ? 'Supabase environment keys detected.'
                        : 'Running in persistent local full-stack development mode (data/store.json + /uploads). All CMS changes persist across refreshes. To switch to external Supabase PostgreSQL + Auth + Storage, run supabase/schema.sql and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment secrets.'}
                    </p>
                  </div>
                </div>
              )}

              {/* 2. EXECUTIVE COMMITTEE & SESSIONS */}
              {activeTab === 'committee' && (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold">Executive Committee</h2>
                      <p className="text-sm text-[#A1AFBD]">
                        Add, edit, reorder, upload portraits, and manage committee academic sessions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCommittee({
                          sessionId: adminData.committeeSessions[0]?.id || 'sess-current',
                          fullName: '',
                          designation: 'Executive Member',
                          department: 'Computer Science & Engineering',
                          bio: '',
                          photoUrl: '',
                          linkedinUrl: '',
                          facebookUrl: '',
                          officialEmail: '',
                          isFeaturedLead: false,
                          isCurrent: true,
                          isPublished: true,
                          displayOrder: adminData.committeeMembers.length + 1,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Committee Member</span>
                    </button>
                  </div>

                  {/* Sessions Manager */}
                  <div className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-5">
                    <h3 className="font-display text-sm font-semibold text-[#F5F8FC]">
                      Committee Sessions
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {adminData.committeeSessions.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center gap-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-1.5 text-xs"
                        >
                          <span className="font-medium text-[#F5F8FC]">{s.yearLabel}</span>
                          {s.isCurrent && <span className="text-[#00D9FF]">(Current)</span>}
                          {!s.isCurrent && (
                            <button
                              type="button"
                              onClick={async () => {
                                await api.updateSession(authToken, s.id, { isCurrent: true });
                                await refreshAll();
                                showToast('ok', `${s.yearLabel} set as current committee.`);
                              }}
                              className="text-[#00D9FF] hover:underline"
                            >
                              Set Current
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await api.createSession(authToken, newSessionForm);
                        setNewSessionForm({ yearLabel: '', title: '', isCurrent: false });
                        await refreshAll();
                        showToast('ok', 'Committee session added.');
                      }}
                      className="mt-4 flex flex-wrap gap-2"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Year Label (e.g. 2026–2027)"
                        value={newSessionForm.yearLabel}
                        onChange={(e) =>
                          setNewSessionForm({ ...newSessionForm, yearLabel: e.target.value })
                        }
                        className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-1.5 text-xs text-[#F5F8FC]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Session Title"
                        value={newSessionForm.title}
                        onChange={(e) =>
                          setNewSessionForm({ ...newSessionForm, title: e.target.value })
                        }
                        className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-1.5 text-xs text-[#F5F8FC]"
                      />
                      <button
                        type="submit"
                        className="rounded border border-[#1B2B3B] bg-[#101A27] px-3 py-1.5 text-xs font-medium text-[#F5F8FC] hover:border-[#00D9FF]"
                      >
                        Add Session
                      </button>
                    </form>
                  </div>

                  {/* Editor Modal / Inline Form */}
                  {editingCommittee && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (editingCommittee.id) {
                          await api.updateCommitteeMember(
                            authToken,
                            editingCommittee.id,
                            editingCommittee,
                          );
                          showToast('ok', 'Committee profile updated.');
                        } else {
                          await api.createCommitteeMember(authToken, editingCommittee);
                          showToast('ok', 'Committee member added.');
                        }
                        setEditingCommittee(null);
                        await refreshAll();
                      }}
                      className="rounded-lg border border-[#00D9FF]/50 bg-[#090F18] p-6 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-semibold">
                          {editingCommittee.id ? 'Edit Committee Profile' : 'New Committee Member'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingCommittee(null)}
                          className="text-xs text-[#A1AFBD]"
                        >
                          Cancel
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={editingCommittee.fullName || ''}
                          onChange={(e) =>
                            setEditingCommittee({ ...editingCommittee, fullName: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Official Designation (e.g. President)"
                          value={editingCommittee.designation || ''}
                          onChange={(e) =>
                            setEditingCommittee({
                              ...editingCommittee,
                              designation: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Department"
                          value={editingCommittee.department || ''}
                          onChange={(e) =>
                            setEditingCommittee({
                              ...editingCommittee,
                              department: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <select
                          value={editingCommittee.sessionId || ''}
                          onChange={(e) =>
                            setEditingCommittee({ ...editingCommittee, sessionId: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        >
                          {adminData.committeeSessions.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.yearLabel}
                            </option>
                          ))}
                        </select>
                        <input
                          type="url"
                          placeholder="LinkedIn URL"
                          value={editingCommittee.linkedinUrl || ''}
                          onChange={(e) =>
                            setEditingCommittee({
                              ...editingCommittee,
                              linkedinUrl: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="url"
                          placeholder="Facebook URL"
                          value={editingCommittee.facebookUrl || ''}
                          onChange={(e) =>
                            setEditingCommittee({
                              ...editingCommittee,
                              facebookUrl: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="email"
                          placeholder="Official Email (optional)"
                          value={editingCommittee.officialEmail || ''}
                          onChange={(e) =>
                            setEditingCommittee({
                              ...editingCommittee,
                              officialEmail: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="number"
                          placeholder="Display Order"
                          value={editingCommittee.displayOrder ?? 1}
                          onChange={(e) =>
                            setEditingCommittee({
                              ...editingCommittee,
                              displayOrder: Number(e.target.value),
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-xs text-[#F5F8FC] hover:border-[#00D9FF]">
                          <Upload className="h-3.5 w-3.5 text-[#00D9FF]" />
                          <span>{uploadingImage ? 'Uploading...' : 'Upload Portrait Photo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) =>
                              handleUploadFile(e, (url) =>
                                setEditingCommittee((prev) =>
                                  prev ? { ...prev, photoUrl: url } : null,
                                ),
                              )
                            }
                          />
                        </label>
                        {editingCommittee.photoUrl && (
                          <span className="font-mono-tech text-xs text-[#00D9FF]">
                            Photo attached
                          </span>
                        )}
                      </div>

                      <textarea
                        rows={3}
                        placeholder="Short Biography"
                        value={editingCommittee.bio || ''}
                        onChange={(e) =>
                          setEditingCommittee({ ...editingCommittee, bio: e.target.value })
                        }
                        className="w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />

                      <div className="flex flex-wrap gap-6 text-xs text-[#A1AFBD]">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={Boolean(editingCommittee.isFeaturedLead)}
                            onChange={(e) =>
                              setEditingCommittee({
                                ...editingCommittee,
                                isFeaturedLead: e.target.checked,
                              })
                            }
                          />
                          <span>Featured Leadership Tier</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editingCommittee.isPublished !== false}
                            onChange={(e) =>
                              setEditingCommittee({
                                ...editingCommittee,
                                isPublished: e.target.checked,
                              })
                            }
                          />
                          <span>Published on Public Site</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="rounded bg-[#00D9FF] px-5 py-2 text-xs font-semibold text-[#05080D]"
                      >
                        Save Executive Profile
                      </button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {adminData.committeeMembers.map((cm) => (
                      <div
                        key={cm.id}
                        className="flex items-center justify-between gap-4 rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded border border-[#1B2B3B] bg-[#101A27]">
                            <SafeImage src={cm.photoUrl} alt={cm.fullName} variant="portrait" className="h-full w-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-mono-tech text-[11px] text-[#00D9FF] truncate">
                              {cm.designation}
                            </p>
                            <p className="font-display text-sm font-semibold truncate">
                              {cm.fullName}
                            </p>
                            <p className="text-xs text-[#A1AFBD] truncate">
                              Order {cm.displayOrder} · {cm.isPublished ? 'Published' : 'Draft'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingCommittee(cm)}
                            className="rounded border border-[#1B2B3B] px-2.5 py-1 text-xs hover:border-[#00D9FF]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteCommitteeMember(authToken, cm.id);
                              await refreshAll();
                              showToast('ok', 'Committee profile deleted.');
                            }}
                            aria-label={`Delete ${cm.fullName}`}
                            className="rounded border border-[#1B2B3B] p-1.5 text-rose-400 hover:border-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. MENTORS & ADVISORS */}
              {activeTab === 'mentors' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold">Faculty Mentors &amp; Advisors</h2>
                      <p className="text-sm text-[#A1AFBD]">
                        Manage faculty advisors, technical mentors, expertise areas, and portraits.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingMentor({
                          fullName: '',
                          officialDesignation: '',
                          department: 'Department of Computer Science & Engineering',
                          institution: 'Varendra University',
                          mentorRole: 'Faculty Mentor',
                          bio: '',
                          expertise: [],
                          academicBackground: '',
                          photoUrl: '',
                          linkedinUrl: '',
                          officialEmail: '',
                          isPublished: true,
                          displayOrder: adminData.mentors.length + 1,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Mentor</span>
                    </button>
                  </div>

                  {editingMentor && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (editingMentor.id) {
                          await api.updateMentor(authToken, editingMentor.id, editingMentor);
                          showToast('ok', 'Mentor updated.');
                        } else {
                          await api.createMentor(authToken, editingMentor);
                          showToast('ok', 'Mentor added.');
                        }
                        setEditingMentor(null);
                        await refreshAll();
                      }}
                      className="rounded-lg border border-[#00D9FF]/50 bg-[#090F18] p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={editingMentor.fullName || ''}
                          onChange={(e) =>
                            setEditingMentor({ ...editingMentor, fullName: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Official Academic Designation"
                          value={editingMentor.officialDesignation || ''}
                          onChange={(e) =>
                            setEditingMentor({
                              ...editingMentor,
                              officialDesignation: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Mentor Role (e.g. Faculty Advisor)"
                          value={editingMentor.mentorRole || ''}
                          onChange={(e) =>
                            setEditingMentor({ ...editingMentor, mentorRole: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Department"
                          value={editingMentor.department || ''}
                          onChange={(e) =>
                            setEditingMentor({ ...editingMentor, department: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Expertise (comma separated)"
                          value={(editingMentor.expertise || []).join(', ')}
                          onChange={(e) =>
                            setEditingMentor({
                              ...editingMentor,
                              expertise: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Academic Background"
                          value={editingMentor.academicBackground || ''}
                          onChange={(e) =>
                            setEditingMentor({
                              ...editingMentor,
                              academicBackground: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="url"
                          placeholder="LinkedIn URL"
                          value={editingMentor.linkedinUrl || ''}
                          onChange={(e) =>
                            setEditingMentor({ ...editingMentor, linkedinUrl: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="email"
                          placeholder="Official Email"
                          value={editingMentor.officialEmail || ''}
                          onChange={(e) =>
                            setEditingMentor({ ...editingMentor, officialEmail: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                      </div>

                      <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-xs text-[#F5F8FC]">
                        <Upload className="h-3.5 w-3.5 text-[#00D9FF]" />
                        <span>Upload Mentor Portrait</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadFile(e, (url) =>
                              setEditingMentor((prev) => (prev ? { ...prev, photoUrl: url } : null)),
                            )
                          }
                        />
                      </label>

                      <textarea
                        rows={3}
                        placeholder="Mentor Biography"
                        value={editingMentor.bio || ''}
                        onChange={(e) =>
                          setEditingMentor({ ...editingMentor, bio: e.target.value })
                        }
                        className="w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="rounded bg-[#00D9FF] px-5 py-2 text-xs font-semibold text-[#05080D]"
                        >
                          Save Mentor
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMentor(null)}
                          className="rounded border border-[#1B2B3B] px-4 py-2 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {adminData.mentors.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-4 rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                      >
                        <div>
                          <p className="font-mono-tech text-xs text-[#00D9FF]">{m.mentorRole}</p>
                          <p className="font-display text-base font-semibold">{m.fullName}</p>
                          <p className="text-xs text-[#A1AFBD]">
                            {m.officialDesignation} · {m.department}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingMentor(m)}
                            className="rounded border border-[#1B2B3B] px-3 py-1.5 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteMentor(authToken, m.id);
                              await refreshAll();
                              showToast('ok', 'Mentor removed.');
                            }}
                            className="rounded border border-[#1B2B3B] p-1.5 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. GENERAL MEMBERS */}
              {activeTab === 'members' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-2xl font-bold">General Members</h2>
                      <p className="text-sm text-[#A1AFBD]">
                        Only members marked as approved for public display appear in the public directory.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingMember({
                          fullName: '',
                          department: 'Computer Science & Engineering',
                          membershipCategory: 'General Member',
                          areasOfInterest: [],
                          approvedForPublic: true,
                          displayOrder: adminData.members.length + 1,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Member</span>
                    </button>
                  </div>

                  {editingMember && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (editingMember.id) {
                          await api.updateMember(authToken, editingMember.id, editingMember);
                        } else {
                          await api.createMember(authToken, editingMember);
                        }
                        setEditingMember(null);
                        await refreshAll();
                        showToast('ok', 'Member saved.');
                      }}
                      className="rounded-lg border border-[#00D9FF]/50 bg-[#090F18] p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={editingMember.fullName || ''}
                          onChange={(e) =>
                            setEditingMember({ ...editingMember, fullName: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Department"
                          value={editingMember.department || ''}
                          onChange={(e) =>
                            setEditingMember({ ...editingMember, department: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Membership Category"
                          value={editingMember.membershipCategory || ''}
                          onChange={(e) =>
                            setEditingMember({
                              ...editingMember,
                              membershipCategory: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Areas of Interest (comma separated)"
                          value={(editingMember.areasOfInterest || []).join(', ')}
                          onChange={(e) =>
                            setEditingMember({
                              ...editingMember,
                              areasOfInterest: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs text-[#A1AFBD]">
                        <input
                          type="checkbox"
                          checked={editingMember.approvedForPublic !== false}
                          onChange={(e) =>
                            setEditingMember({
                              ...editingMember,
                              approvedForPublic: e.target.checked,
                            })
                          }
                        />
                        <span>Approved for Public Directory Display</span>
                      </label>
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="rounded bg-[#00D9FF] px-5 py-2 text-xs font-semibold text-[#05080D]"
                        >
                          Save Member
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMember(null)}
                          className="rounded border border-[#1B2B3B] px-4 py-2 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {adminData.members.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                      >
                        <div>
                          <p className="font-display text-sm font-semibold">{m.fullName}</p>
                          <p className="text-xs text-[#A1AFBD]">
                            {m.membershipCategory} · {m.department} ·{' '}
                            {m.approvedForPublic ? 'Public' : 'Private'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingMember(m)}
                            className="rounded border border-[#1B2B3B] px-3 py-1 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteMember(authToken, m.id);
                              await refreshAll();
                              showToast('ok', 'Member deleted.');
                            }}
                            className="rounded border border-[#1B2B3B] p-1.5 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold">Projects Portfolio</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({
                          title: '',
                          category: 'Autonomous Robotics',
                          summary: '',
                          description: '',
                          coverImage: '',
                          technologies: [],
                          teamMembers: [],
                          status: 'Active Prototype',
                          githubUrl: '',
                          demoUrl: '',
                          isPublished: true,
                          displayOrder: adminData.projects.length + 1,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {editingProject && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (editingProject.id) {
                          await api.updateProject(authToken, editingProject.id, editingProject);
                        } else {
                          await api.createProject(authToken, editingProject);
                        }
                        setEditingProject(null);
                        await refreshAll();
                        showToast('ok', 'Project saved.');
                      }}
                      className="rounded-lg border border-[#00D9FF]/50 bg-[#090F18] p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Project Title"
                          value={editingProject.title || ''}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, title: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Category (e.g. Line Following Robot)"
                          value={editingProject.category || ''}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, category: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Status (e.g. Completed, Active Prototype)"
                          value={editingProject.status || ''}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, status: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Technologies (comma separated)"
                          value={(editingProject.technologies || []).join(', ')}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              technologies: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Team Members (comma separated)"
                          value={(editingProject.teamMembers || []).join(', ')}
                          onChange={(e) =>
                            setEditingProject({
                              ...editingProject,
                              teamMembers: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="url"
                          placeholder="GitHub Repository URL"
                          value={editingProject.githubUrl || ''}
                          onChange={(e) =>
                            setEditingProject({ ...editingProject, githubUrl: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                      </div>

                      <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-xs text-[#F5F8FC]">
                        <Upload className="h-3.5 w-3.5 text-[#00D9FF]" />
                        <span>Upload Cover Photograph</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadFile(e, (url) =>
                              setEditingProject((prev) =>
                                prev ? { ...prev, coverImage: url } : null,
                              ),
                            )
                          }
                        />
                      </label>

                      <input
                        type="text"
                        placeholder="Short Summary"
                        value={editingProject.summary || ''}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, summary: e.target.value })
                        }
                        className="w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />
                      <textarea
                        rows={3}
                        placeholder="Full Technical Description"
                        value={editingProject.description || ''}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, description: e.target.value })
                        }
                        className="w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="rounded bg-[#00D9FF] px-5 py-2 text-xs font-semibold text-[#05080D]"
                        >
                          Save Project
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="rounded border border-[#1B2B3B] px-4 py-2 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {adminData.projects.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                      >
                        <div>
                          <p className="font-mono-tech text-xs text-[#00D9FF]">
                            {p.category} · {p.status}
                          </p>
                          <p className="font-display text-sm font-semibold">{p.title}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProject(p)}
                            className="rounded border border-[#1B2B3B] px-3 py-1 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteProject(authToken, p.id);
                              await refreshAll();
                              showToast('ok', 'Project removed.');
                            }}
                            className="rounded border border-[#1B2B3B] p-1.5 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. EVENTS */}
              {activeTab === 'events' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold">Events &amp; Workshops</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingEvent({
                          title: '',
                          eventType: 'Workshop',
                          status: 'Open',
                          date: '',
                          time: '',
                          location: 'Varendra University',
                          description: '',
                          capacity: 60,
                          isPublished: true,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Publish Event</span>
                    </button>
                  </div>

                  {editingEvent && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (editingEvent.id) {
                          await api.updateEvent(authToken, editingEvent.id, editingEvent);
                        } else {
                          await api.createEvent(authToken, editingEvent);
                        }
                        setEditingEvent(null);
                        await refreshAll();
                        showToast('ok', 'Event saved.');
                      }}
                      className="rounded-lg border border-[#00D9FF]/50 bg-[#090F18] p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Event Title"
                          value={editingEvent.title || ''}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, title: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Type (Workshop, Seminar, Competition)"
                          value={editingEvent.eventType || ''}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, eventType: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <select
                          value={editingEvent.status || 'Open'}
                          onChange={(e) =>
                            setEditingEvent({
                              ...editingEvent,
                              status: e.target.value as EventItem['status'],
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        >
                          <option value="Open">Open</option>
                          <option value="Upcoming">Upcoming</option>
                          <option value="Completed">Completed</option>
                          <option value="Draft">Draft</option>
                        </select>
                        <input
                          type="number"
                          placeholder="Capacity"
                          value={editingEvent.capacity ?? 60}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, capacity: Number(e.target.value) })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Date"
                          value={editingEvent.date || ''}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, date: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Time"
                          value={editingEvent.time || ''}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, time: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Location"
                          value={editingEvent.location || ''}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, location: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="url"
                          placeholder="External Registration URL (optional)"
                          value={editingEvent.registrationUrl || ''}
                          onChange={(e) =>
                            setEditingEvent({
                              ...editingEvent,
                              registrationUrl: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-xs text-[#F5F8FC]">
                        <Upload className="h-3.5 w-3.5 text-[#00D9FF]" />
                        <span>Upload Event Cover Image</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadFile(e, (url) =>
                              setEditingEvent((prev) =>
                                prev ? { ...prev, coverImage: url } : null,
                              ),
                            )
                          }
                        />
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Event Description"
                        value={editingEvent.description || ''}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, description: e.target.value })
                        }
                        className="w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="rounded bg-[#00D9FF] px-5 py-2 text-xs font-semibold text-[#05080D]"
                        >
                          Save Event
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingEvent(null)}
                          className="rounded border border-[#1B2B3B] px-4 py-2 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {adminData.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                      >
                        <div>
                          <p className="font-mono-tech text-xs text-[#00D9FF]">
                            {ev.eventType} · {ev.status} · {ev.registeredCount}/{ev.capacity} seats
                          </p>
                          <p className="font-display text-sm font-semibold">{ev.title}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingEvent(ev)}
                            className="rounded border border-[#1B2B3B] px-3 py-1 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteEvent(authToken, ev.id);
                              await refreshAll();
                              showToast('ok', 'Event deleted.');
                            }}
                            className="rounded border border-[#1B2B3B] p-1.5 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {adminData.eventRegistrations.length > 0 && (
                    <div className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-5">
                      <h3 className="font-display text-base font-semibold">
                        Recent Event Registrations ({adminData.eventRegistrations.length})
                      </h3>
                      <div className="mt-3 space-y-2 text-xs text-[#A1AFBD]">
                        {adminData.eventRegistrations.map((r) => (
                          <div
                            key={r.id}
                            className="flex flex-wrap justify-between border-b border-[#1B2B3B] pb-2"
                          >
                            <span className="text-[#F5F8FC]">
                              {r.fullName} ({r.studentId}) — {r.department}
                            </span>
                            <span>
                              {r.eventTitle} · {r.email}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 7. ACHIEVEMENTS */}
              {activeTab === 'achievements' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold">Achievements &amp; Awards</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingAchievement({
                          title: '',
                          eventName: '',
                          date: '',
                          category: 'Robotics Competition',
                          awardDetails: '',
                          description: '',
                          participatingMembers: [],
                          isPublished: true,
                          displayOrder: adminData.achievements.length + 1,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Achievement</span>
                    </button>
                  </div>

                  {editingAchievement && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (editingAchievement.id) {
                          await api.updateAchievement(
                            authToken,
                            editingAchievement.id,
                            editingAchievement,
                          );
                        } else {
                          await api.createAchievement(authToken, editingAchievement);
                        }
                        setEditingAchievement(null);
                        await refreshAll();
                        showToast('ok', 'Achievement saved.');
                      }}
                      className="rounded-lg border border-[#00D9FF]/50 bg-[#090F18] p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Achievement Title"
                          value={editingAchievement.title || ''}
                          onChange={(e) =>
                            setEditingAchievement({ ...editingAchievement, title: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Event Name"
                          value={editingAchievement.eventName || ''}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              eventName: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Date"
                          value={editingAchievement.date || ''}
                          onChange={(e) =>
                            setEditingAchievement({ ...editingAchievement, date: e.target.value })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Award Details (e.g. Finalist / 1st Runner-Up)"
                          value={editingAchievement.awardDetails || ''}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              awardDetails: e.target.value,
                            })
                          }
                          className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                        <input
                          type="text"
                          placeholder="Participating Members (comma separated)"
                          value={(editingAchievement.participatingMembers || []).join(', ')}
                          onChange={(e) =>
                            setEditingAchievement({
                              ...editingAchievement,
                              participatingMembers: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="sm:col-span-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                        />
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-xs text-[#F5F8FC]">
                        <Upload className="h-3.5 w-3.5 text-[#00D9FF]" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadFile(e, (url) =>
                              setEditingAchievement((prev) =>
                                prev ? { ...prev, photoUrl: url } : null,
                              ),
                            )
                          }
                        />
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Description"
                        value={editingAchievement.description || ''}
                        onChange={(e) =>
                          setEditingAchievement({
                            ...editingAchievement,
                            description: e.target.value,
                          })
                        }
                        className="w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="rounded bg-[#00D9FF] px-5 py-2 text-xs font-semibold text-[#05080D]"
                        >
                          Save Achievement
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingAchievement(null)}
                          className="rounded border border-[#1B2B3B] px-4 py-2 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-3">
                    {adminData.achievements.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                      >
                        <div>
                          <p className="font-mono-tech text-xs text-[#00D9FF]">
                            {a.eventName} · {a.date}
                          </p>
                          <p className="font-display text-sm font-semibold">{a.title}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingAchievement(a)}
                            className="rounded border border-[#1B2B3B] px-3 py-1 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteAchievement(authToken, a.id);
                              await refreshAll();
                              showToast('ok', 'Achievement removed.');
                            }}
                            className="rounded border border-[#1B2B3B] p-1.5 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. GALLERY */}
              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  <h2 className="font-display text-2xl font-bold">Photography Gallery</h2>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await api.createGalleryItem(authToken, newGallery);
                      setNewGallery({
                        title: '',
                        category: 'Laboratory Sessions',
                        caption: '',
                        imageUrl: '',
                        capturedAt: '',
                      });
                      await refreshAll();
                      showToast('ok', 'Photograph added to gallery.');
                    }}
                    className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-6 space-y-4"
                  >
                    <h3 className="font-display text-base font-semibold">Upload New Photograph</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <input
                        type="text"
                        required
                        placeholder="Photo Title"
                        value={newGallery.title}
                        onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                        className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />
                      <select
                        value={newGallery.category}
                        onChange={(e) =>
                          setNewGallery({ ...newGallery, category: e.target.value })
                        }
                        className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      >
                        {[
                          'Robotics Projects',
                          'Competitions',
                          'Workshops',
                          'Events',
                          'Team Activities',
                          'Laboratory Sessions',
                          'Behind the Scenes',
                        ].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Capture Date / Label"
                        value={newGallery.capturedAt}
                        onChange={(e) =>
                          setNewGallery({ ...newGallery, capturedAt: e.target.value })
                        }
                        className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Caption"
                      value={newGallery.caption}
                      onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                      className="w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC]"
                    />
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-xs text-[#F5F8FC]">
                        <Upload className="h-3.5 w-3.5 text-[#00D9FF]" />
                        <span>{uploadingImage ? 'Uploading...' : 'Select Image File'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadFile(e, (url) =>
                              setNewGallery((prev) => ({ ...prev, imageUrl: url })),
                            )
                          }
                        />
                      </label>
                      {newGallery.imageUrl && (
                        <span className="inline-flex items-center gap-1 text-xs text-[#00D9FF]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Ready to publish
                        </span>
                      )}
                      <button
                        type="submit"
                        disabled={!newGallery.imageUrl}
                        className="rounded bg-[#00D9FF] px-5 py-2 text-xs font-semibold text-[#05080D] disabled:opacity-40"
                      >
                        Add to Gallery
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {adminData.gallery.map((g) => (
                      <div
                        key={g.id}
                        className="overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18]"
                      >
                        <div className="aspect-[4/3] bg-[#101A27]">
                          <SafeImage src={g.imageUrl} alt={g.title} className="h-full w-full object-cover" />
                        </div>
                        <div className="flex items-center justify-between p-3">
                          <div className="min-w-0">
                            <p className="font-mono-tech text-[11px] text-[#00D9FF]">{g.category}</p>
                            <p className="truncate text-xs font-medium">{g.title}</p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteGalleryItem(authToken, g.id);
                              await refreshAll();
                              showToast('ok', 'Gallery image deleted.');
                            }}
                            className="rounded border border-[#1B2B3B] p-1.5 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 9. MEMBERSHIP APPLICATIONS */}
              {activeTab === 'applications' && (
                <div className="space-y-6">
                  <h2 className="font-display text-2xl font-bold">
                    Membership Applications ({adminData.applications.length})
                  </h2>
                  {adminData.applications.length === 0 ? (
                    <div className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-10 text-center text-sm text-[#A1AFBD]">
                      No membership applications submitted yet. Submissions from the public "Join Us" form appear here privately.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {adminData.applications.map((app) => (
                        <div
                          key={app.id}
                          className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="font-mono-tech text-xs text-[#00D9FF]">
                                {app.id} · {app.studentId} · {app.department}
                              </p>
                              <h3 className="mt-1 font-display text-lg font-semibold">
                                {app.fullName}
                              </h3>
                              <p className="text-xs text-[#A1AFBD]">
                                {app.email} · {app.phone} · {app.academicTerm}
                              </p>
                            </div>
                            <select
                              value={app.status}
                              onChange={async (e) => {
                                await api.updateApplicationStatus(
                                  authToken,
                                  app.id,
                                  e.target.value as typeof app.status,
                                );
                                await refreshAll();
                                showToast('ok', 'Application status updated.');
                              }}
                              className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-1.5 text-xs text-[#F5F8FC]"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Approved">Approved</option>
                              <option value="Archived">Archived</option>
                            </select>
                          </div>
                          <p className="mt-3 text-sm text-[#A1AFBD]">
                            <strong className="text-[#F5F8FC]">Motivation:</strong> {app.motivation}
                          </p>
                          {app.areasOfInterest.length > 0 && (
                            <p className="mt-2 font-mono-tech text-xs text-[#A1AFBD]">
                              Interests: {app.areasOfInterest.join(' · ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 10. WEBSITE CONTENT */}
              {activeTab === 'content' && settingsDraft && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.updateSettings(authToken, settingsDraft);
                    await refreshAll();
                    showToast('ok', 'Website content saved and published.');
                  }}
                  className="max-w-3xl space-y-5"
                >
                  <h2 className="font-display text-2xl font-bold">Website Content</h2>
                  <div>
                    <label className="block text-xs text-[#A1AFBD]">Hero Main Tagline</label>
                    <input
                      type="text"
                      value={settingsDraft.heroTagline}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, heroTagline: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1AFBD]">Hero Subtitle</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.heroSubtitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1AFBD]">About Us</label>
                    <textarea
                      rows={3}
                      value={settingsDraft.aboutUs}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, aboutUs: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1AFBD]">Our Mission</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.mission}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, mission: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1AFBD]">Our Vision</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.vision}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, vision: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1AFBD]">What We Do</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.whatWeDo}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatWeDo: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded bg-[#00D9FF] px-6 py-2.5 text-xs font-semibold text-[#05080D]"
                  >
                    Save Website Content
                  </button>
                </form>
              )}

              {/* 11. SOCIAL LINKS, CONTACT SETTINGS & INBOX */}
              {activeTab === 'settings' && settingsDraft && (
                <div className="space-y-8 max-w-3xl">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await api.updateSettings(authToken, settingsDraft);
                      await refreshAll();
                      showToast('ok', 'Contact & social settings updated.');
                    }}
                    className="space-y-4"
                  >
                    <h2 className="font-display text-2xl font-bold">Social Links &amp; Contact Settings</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs text-[#A1AFBD]">Official Email</label>
                        <input
                          type="email"
                          value={settingsDraft.officialEmail}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, officialEmail: e.target.value })
                          }
                          className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#A1AFBD]">Office / Lab Hours</label>
                        <input
                          type="text"
                          value={settingsDraft.officeHours}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, officeHours: e.target.value })
                          }
                          className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-[#A1AFBD]">Campus Address</label>
                      <input
                        type="text"
                        value={settingsDraft.campusAddress}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, campusAddress: e.target.value })
                        }
                        className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {(['facebook', 'linkedin', 'youtube', 'github'] as const).map((net) => (
                        <div key={net}>
                          <label className="block text-xs capitalize text-[#A1AFBD]">{net} URL</label>
                          <input
                            type="url"
                            value={settingsDraft.socialLinks[net]}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                socialLinks: {
                                  ...settingsDraft.socialLinks,
                                  [net]: e.target.value,
                                },
                              })
                            }
                            className="mt-1 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3 py-2 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="rounded bg-[#00D9FF] px-6 py-2.5 text-xs font-semibold text-[#05080D]"
                    >
                      Save Contact Settings
                    </button>
                  </form>

                  <div className="border-t border-[#1B2B3B] pt-8">
                    <h3 className="font-display text-lg font-semibold">
                      Contact Form Inbox ({adminData.contactMessages.length})
                    </h3>
                    {adminData.contactMessages.length === 0 ? (
                      <p className="mt-2 text-sm text-[#A1AFBD]">No contact messages received yet.</p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {adminData.contactMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4"
                          >
                            <div className="flex items-center justify-between">
                              <p className="font-display text-sm font-semibold">
                                {msg.subject} — {msg.senderName} ({msg.senderEmail})
                              </p>
                              <button
                                type="button"
                                onClick={async () => {
                                  await api.updateMessageStatus(
                                    authToken,
                                    msg.id,
                                    msg.status === 'Unread' ? 'Reviewed' : 'Unread',
                                  );
                                  await refreshAll();
                                }}
                                className="rounded border border-[#1B2B3B] px-2.5 py-1 text-xs text-[#00D9FF]"
                              >
                                {msg.status}
                              </button>
                            </div>
                            <p className="mt-2 text-sm text-[#A1AFBD]">{msg.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
