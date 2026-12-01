
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message || `Request failed with status ${response.status}`,
    );
  }

  return result as T;
}

export const api = {
  get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(endpoint);
  },

  post<T>(endpoint: string, body: unknown): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  patch<T>(endpoint: string, body: unknown): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return request<ApiResponse<T>>(endpoint, {
      method: 'DELETE',
    });
  },
};
