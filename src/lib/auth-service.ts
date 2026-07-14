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

export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  const res = await fetch(url, {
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
    const data = await res.json();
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

