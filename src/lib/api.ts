import type {
  AchievementItem,
  AdminBootstrapPayload,
  CommitteeMember,
  CommitteeSession,
  EventItem,
  GalleryItem,
  GeneralMember,
  MentorItem,
  ProjectItem,
  PublicBootstrapPayload,
  SiteSettings,
} from '../types/robotics';

export interface AuthStatusResponse {
  setupRequired: boolean;
  hasEnvPasscode: boolean;
  authenticated: boolean;
  user: {
    sub: string;
    email: string;
    fullName: string;
    role: string;
    exp: number;
  } | null;
}

async function requestJson<T>(url: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getPublicBootstrap: () => requestJson<PublicBootstrapPayload>('/api/public/bootstrap'),

  submitApplication: (payload: {
    fullName: string;
    studentId: string;
    department: string;
    email: string;
    phone: string;
    academicTerm: string;
    areasOfInterest: string[];
    previousExperience: string;
    motivation: string;
    consentAccepted: boolean;
  }) =>
    requestJson<{ id: string; message: string }>('/api/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitContact: (payload: {
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
  }) =>
    requestJson<{ id: string; message: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  registerForEvent: (
    eventId: string,
    payload: {
      fullName: string;
      studentId: string;
      department: string;
      email: string;
      phone: string;
    },
  ) =>
    requestJson<{ registrationId: string; eventTitle: string; message: string }>(
      `/api/events/${encodeURIComponent(eventId)}/register`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

  getAuthStatus: (token?: string | null) => requestJson<AuthStatusResponse>('/api/auth/status', {}, token),

  bootstrapAdmin: (payload: { email: string; fullName: string; password: string }) =>
    requestJson<{ token: string; user: AuthStatusResponse['user'] }>('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginAdmin: (payload: { email: string; password: string }) =>
    requestJson<{ token: string; user: AuthStatusResponse['user'] }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminBootstrap: (token: string) => requestJson<AdminBootstrapPayload>('/api/admin/bootstrap', {}, token),

  uploadImage: (token: string, dataUrl: string) =>
    requestJson<{ url: string }>('/api/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) }, token),

  updateSettings: (token: string, payload: Partial<SiteSettings>) =>
    requestJson<SiteSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }, token),

  createSession: (token: string, payload: Partial<CommitteeSession>) =>
    requestJson<CommitteeSession>(
      '/api/admin/committee-sessions',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  updateSession: (token: string, id: string, payload: Partial<CommitteeSession>) =>
    requestJson<CommitteeSession>(
      `/api/admin/committee-sessions/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  deleteSession: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/committee-sessions/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token,
    ),

  createCommitteeMember: (token: string, payload: Partial<CommitteeMember>) =>
    requestJson<CommitteeMember>(
      '/api/admin/committee-members',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  updateCommitteeMember: (token: string, id: string, payload: Partial<CommitteeMember>) =>
    requestJson<CommitteeMember>(
      `/api/admin/committee-members/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  deleteCommitteeMember: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/committee-members/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token,
    ),

  createMentor: (token: string, payload: Partial<MentorItem>) =>
    requestJson<MentorItem>('/api/admin/mentors', { method: 'POST', body: JSON.stringify(payload) }, token),

  updateMentor: (token: string, id: string, payload: Partial<MentorItem>) =>
    requestJson<MentorItem>(
      `/api/admin/mentors/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  deleteMentor: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/mentors/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  createMember: (token: string, payload: Partial<GeneralMember>) =>
    requestJson<GeneralMember>('/api/admin/members', { method: 'POST', body: JSON.stringify(payload) }, token),

  updateMember: (token: string, id: string, payload: Partial<GeneralMember>) =>
    requestJson<GeneralMember>(
      `/api/admin/members/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  deleteMember: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/members/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  createProject: (token: string, payload: Partial<ProjectItem>) =>
    requestJson<ProjectItem>('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) }, token),

  updateProject: (token: string, id: string, payload: Partial<ProjectItem>) =>
    requestJson<ProjectItem>(
      `/api/admin/projects/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  deleteProject: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  createEvent: (token: string, payload: Partial<EventItem>) =>
    requestJson<EventItem>('/api/admin/events', { method: 'POST', body: JSON.stringify(payload) }, token),

  updateEvent: (token: string, id: string, payload: Partial<EventItem>) =>
    requestJson<EventItem>(
      `/api/admin/events/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  deleteEvent: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/events/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  createAchievement: (token: string, payload: Partial<AchievementItem>) =>
    requestJson<AchievementItem>(
      '/api/admin/achievements',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  updateAchievement: (token: string, id: string, payload: Partial<AchievementItem>) =>
    requestJson<AchievementItem>(
      `/api/admin/achievements/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),

  deleteAchievement: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/achievements/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token,
    ),

  createGalleryItem: (token: string, payload: Partial<GalleryItem>) =>
    requestJson<GalleryItem>('/api/admin/gallery', { method: 'POST', body: JSON.stringify(payload) }, token),

  deleteGalleryItem: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  updateApplicationStatus: (
    token: string,
    id: string,
    status: 'Pending' | 'Under Review' | 'Approved' | 'Archived',
  ) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/applications/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token,
    ),

  updateMessageStatus: (token: string, id: string, status: 'Unread' | 'Reviewed') =>
    requestJson<{ ok: boolean }>(
      `/api/admin/messages/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token,
    ),
};
