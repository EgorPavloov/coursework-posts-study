import { API_BASE_URL } from './config';
import type { LoginResponse } from '../types/models';

let token: string | null = null;
let currentUsername: string | null = null;

export function getToken(): string | null {
  return token;
}

export function getAuthHeader(): Record<string, string> {
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export function isAuthenticated(): boolean {
  return token !== null;
}

export function getCurrentUser(): { username: string } | null {
  return currentUsername ? { username: currentUsername } : null;
}

export function clearAuth(): void {
  token = null;
  currentUsername = null;
}

export async function login(username: string, password: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    // C# Unauthorized("...") возвращает text/plain — пробуем и JSON, и текст
    let message = 'Ошибка входа';
    try {
      const text = await response.text();
      if (text) {
        try {
          const parsed = JSON.parse(text) as { message?: string; Message?: string };
          message = parsed.message ?? parsed.Message ?? text;
        } catch {
          message = text;
        }
      }
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  const data = (await response.json()) as LoginResponse;
  token = data.token;
  currentUsername = username;
}

export async function logout(): Promise<void> {
  clearAuth();
}