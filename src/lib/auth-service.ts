import { AppUser } from '../types.ts';

export function getAuthToken(): string | null {
  return localStorage.getItem('sgm_token');
}

export function setAuthToken(token: string): void {
  localStorage.setItem('sgm_token', token);
}

export function clearAuthToken(): void {
  localStorage.removeItem('sgm_token');
}

export function getApiUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const baseUrl = (import.meta as any).env?.VITE_API_URL || '';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `${cleanBase}${cleanPath}`;
}

export async function getJsonResponse(res: Response): Promise<any> {
  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await res.text();
    if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
      throw new Error(`Server returned HTML instead of JSON. This often happens when the API URL is incorrect, or the backend is offline, and Netlify falls back to index.html. (HTTP Status: ${res.status})`);
    }
    throw new Error(`Expected JSON response, but received non-JSON response of type "${contentType || 'unknown'}". (HTTP Status: ${res.status}). Content: ${text.slice(0, 150)}...`);
  }
  return res.json();
}

export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  const targetUrl = getApiUrl(url);
  const res = await fetch(targetUrl, {
    ...options,
    headers,
  });
  
  if (res.status === 401) {
    clearAuthToken();
    if (url !== '/api/auth/me' && typeof window !== 'undefined') {
      window.location.reload();
    }
  }
  
  return res;
}

export async function verifySession(): Promise<AppUser | null> {
  try {
    const token = getAuthToken();
    if (!token) return null;

    const res = await authFetch('/api/auth/me', {
      method: 'GET'
    });
    if (!res.ok) return null;
    const data = await getJsonResponse(res);
    if (data.user) {
      return {
        id: data.user.id.toString(),
        name: data.user.fullName,
        username: data.user.username,
        email: data.user.email,
        role: data.user.role,
        avatarUrl: data.user.profilePhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.user.fullName)}`,
        associatedId: getAssociatedId(data.user.role)
      };
    }
    return null;
  } catch (error) {
    console.error('Verify session failed:', error);
    return null;
  }
}

export async function logoutApi(): Promise<boolean> {
  try {
    const res = await authFetch('/api/auth/logout', {
      method: 'POST'
    });
    clearAuthToken();
    return res.ok;
  } catch (error) {
    console.error('Logout failed:', error);
    clearAuthToken();
    return false;
  }
}

function getAssociatedId(role: string): string | undefined {
  if (role === 'teacher') return 'TCH-2003';
  if (role === 'student' || role === 'parent') return 'STU-1001';
  return undefined;
}

