import axios from 'axios';
import { getApiBaseUrl } from './config';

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