import { API_BASE_URL } from './config';
import { clearAuth, getAuthHeader } from './auth';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers: Record<string, string> = { ...getAuthHeader() };

  // FormData нельзя отправлять с Content-Type: application/json —
  // браузер должен сам выставить multipart/form-data с boundary.
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.headers) {
    new Headers(options.headers).forEach((value, key) => {
      headers[key] = value;
    });
  }

  let response: Response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new ApiError(0, 'Сетевая ошибка. Проверьте, запущен ли C#-сервер.');
  }

  if (response.status === 401) {
    clearAuth();
    window.location.hash = '#/login';
    throw new ApiError(401, 'Сессия истекла. Войдите заново.');
  }

  if (!response.ok) {
    let message = `Ошибка ${response.status}`;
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
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}