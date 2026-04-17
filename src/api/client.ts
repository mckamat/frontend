import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:5028';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  /* FormData için multipart boundary otomatik; sabit application/json kabul etmez */
  if (config.data instanceof FormData && config.headers) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Content-Type');
    } else {
      delete (config.headers as Record<string, string>)['Content-Type'];
    }
  }
  return config;
});
