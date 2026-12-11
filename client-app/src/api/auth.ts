import { API_BASE_URL } from './config';
import type { AuthResponse, User } from '../types/models';

let token: string | null = null;
let currentUser: User | null = null;

export function getToken(): string | null {
  return token;
}

export function getAuthHeader(): Record<string, string> {
  if (!token) {
    return {};
  }

  return { Authorization: `Bearer ${token}` };
}

export function isAuthenticated(): boolean {
  return token !== null;
}

export function getCurrentUser(): User | null {
  return currentUser;
}

export function clearAuth(): void {
  token = null;
  currentUser = null;
}

export async function login(
  username: string,
  password: string
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    let message = 'Ошибка входа';

    try {
      const body = (await response.json()) as { message?: string };
      message = body.message ?? message;
    } catch {
      /* ответ не JSON */
    }

    throw new Error(message);
  }

  const data = (await response.json()) as AuthResponse;
  token = data.token;
  currentUser = data.user;
}

export async function logout(): Promise<void> {
  clearAuth();
}