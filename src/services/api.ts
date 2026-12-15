import type {
  ActivityFilters,
  ActivityItem,
  ActivitySummary,
  AuthUser,
  CreateActivityInput,
  EntityItem,
  VisitStatus,
} from '../types/visit';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const TOKEN_STORAGE_KEY = 'visit_flow_token';
const USER_STORAGE_KEY = 'visit_flow_user';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

async function requestAuth<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      clearSession();
    }
    throw new Error(payload.message || `Permintaan gagal (${res.status}).`);
  }
  return payload as T;
}

export async function loginRequest(
  username: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.message || 'Login gagal.');
  }
  return payload as { token: string; user: AuthUser };
}

export async function logoutRequest(): Promise<void> {
  try {
    await requestAuth('/api/auth/logout', { method: 'POST' });
  } finally {
    clearSession();
  }
}

export async function fetchActivities(
  filters: ActivityFilters
): Promise<{ data: ActivityItem[]; summary: ActivitySummary }> {
  const params = new URLSearchParams();
  if (filters.segment) params.set('segment', filters.segment);
  if (filters.status) params.set('status', filters.status);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.search.trim()) params.set('search', filters.search.trim());

  const query = params.toString();
  return requestAuth<{ data: ActivityItem[]; summary: ActivitySummary }>(
    `/api/activities${query ? `?${query}` : ''}`
  );
}

export async function fetchEntities(
  segment?: '' | 'B2G' | 'B2B',
  search?: string
): Promise<{ source: 'MASTER_DATA' | 'ACTIVITY_HISTORY'; data: EntityItem[] }> {
  const params = new URLSearchParams();
  if (segment) params.set('segment', segment);
  if (search?.trim()) params.set('search', search.trim());

  const query = params.toString();
  return requestAuth<{ source: 'MASTER_DATA' | 'ACTIVITY_HISTORY'; data: EntityItem[] }>(
    `/api/entities${query ? `?${query}` : ''}`
  );
}

export async function createActivity(
  input: CreateActivityInput
): Promise<{ message: string; data: ActivityItem }> {
  return requestAuth<{ message: string; data: ActivityItem }>('/api/activities', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateActivityStatus(
  id: string,
  status: VisitStatus
): Promise<{ message: string; data: ActivityItem }> {
  return requestAuth<{ message: string; data: ActivityItem }>(`/api/activities/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}