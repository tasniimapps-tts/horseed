import axios from 'axios';
import { getApiBaseUrl } from './config';

/** Turn axios/network failures into text the login UI can show. */
export function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as { message?: string } | undefined;
    if (body?.message?.trim()) return body.message;
    if (err.response?.status === 401) return 'Invalid email or password.';
    if (err.response?.status === 502 || err.response?.status === 503) {
      return 'Server is still starting. Wait a minute and try again.';
    }
  }
  if (err instanceof Error && !err.message.startsWith('Request failed with status code')) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

const api = axios.create({
  baseURL: getApiBaseUrl(),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('horseed_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export type ApiResponse<T> = {
  data: T;
  error: string | null;
  message: string | null;
};

export async function unwrap<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const { data } = await promise;
  if (data.error) throw new Error(data.message ?? data.error);
  return data.data;
}

export default api;