import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD
    ? '/api'
    : `http://${window.location.hostname}:8701/api`),
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let refreshRequest: Promise<unknown> | null = null;
axiosClient.interceptors.response.use((response) => response, async (error: AxiosError) => {
  const config = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
  const noRefresh = ['/auth/login', '/auth/refresh', '/auth/logout'].includes(config?.url ?? '');
  if (error.response?.status === 401 && config && !config._retried && !noRefresh) {
    config._retried = true;
    try {
      refreshRequest ??= axiosClient.post('/auth/refresh');
      await refreshRequest;
      return axiosClient(config);
    } catch {
      window.dispatchEvent(new Event('admin:unauthorized'));
    } finally {
      refreshRequest = null;
    }
  }
  return Promise.reject(error);
});

export const getApiError = (error: unknown): string =>
  axios.isAxiosError(error) ? error.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại.' : 'Có lỗi xảy ra. Vui lòng thử lại.';
