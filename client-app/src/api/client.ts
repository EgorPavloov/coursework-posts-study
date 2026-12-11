import { API_BASE_URL } from './config';
import { clearAuth, getAuthHeader } from './auth';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
  };

  if (options.headers) {
    new Headers(options.headers).forEach((value, key) => {
      headers[key] = value;
    });
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  let response: Response;

  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      0,
      'Сетевая ошибка. Проверьте, запущен ли API-сервер.'
    );
  }

  if (response.status === 401) {
    clearAuth();
    window.location.hash = '#/login';
    throw new ApiError(401, 'Сессия истекла. Войдите заново.');
  }

  if (!response.ok) {
    let message = `Ошибка ${response.status}`;

    try {
      const body = (await response.json()) as { message?: string };
      message = body.message ?? message;
    } catch {
      /* ответ не JSON */
    }

    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}