import axios from 'axios';

export const http = axios.create({ withCredentials: true, timeout: 5000 });

export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return 'Проверьте введённые данные.';
  }
  return 'Не удалось выполнить запрос. Проверьте подключение и повторите.';
}

export function mediaSource(url: string | null | undefined) {
  if (!url) return null;
  if (url.startsWith('/')) return url;
  try {
    const remote = new URL(url);
    return '/s3' + remote.pathname + remote.search;
  } catch {
    return null;
  }
}
