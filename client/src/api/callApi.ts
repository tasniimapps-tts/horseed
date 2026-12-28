import type { ApiResponse } from './client';

export async function callApi<T>(
  promise: Promise<{ data: ApiResponse<T> }>,
): Promise<{ data: T; message: string | null }> {
  const { data } = await promise;
  if (data.error) throw new Error(data.message ?? data.error);
  return { data: data.data, message: data.message };
}

export function successMessage(
  serverMessage: string | null | undefined,
  fallback: string,
): string {
  return serverMessage?.trim() ? serverMessage : fallback;
}