import api from '../lib/api';
import type { LoginResponse } from '@expense-tracker/types';

export const authApi = {
  register: async (data: { email: string; password: string; name: string; currency?: string }) => {
    const res = await api.post<{ success: boolean; data: LoginResponse }>('/auth/register', data);
    return res.data.data;
  },

  login: async (data: { email: string; password: string }) => {
    const res = await api.post<{ success: boolean; data: LoginResponse }>('/auth/login', data);
    return res.data.data;
  },

  logout: async () => {
    await api.post('/auth/logout');
  },

  refresh: async () => {
    const res = await api.post<{ success: boolean; data: { accessToken: string; expiresIn: number } }>('/auth/refresh');
    return res.data.data;
  },

  me: async () => {
    const res = await api.get<{ success: boolean; data: { user: import('@expense-tracker/types').User } }>('/auth/me');
    return res.data.data.user;
  },

  forgotPassword: async (email: string) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (token: string, password: string) => {
    const res = await api.post('/auth/reset-password', { token, password });
    return res.data;
  },
};
