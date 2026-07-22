import { defineStore } from 'pinia';
import { useApi } from '@/api';
import type { User, LoginRequest } from '@/types';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('auth_token') || '',
    user: null as User | null,
    isAuthenticated: false
  }),
  actions: {
    async login(credentials: LoginRequest) {
      try {
        const { data } = await useApi().post('/api/auth/login', credentials);
        this.token = data.token;
        this.user = data.user;
        this.isAuthenticated = true;

        // 保存token到localStorage
        localStorage.setItem('auth_token', data.token);
      } catch (error: any) {
        throw new Error('登录失败: ' + (error.message || '未知错误'));
      }
    },

    async register(credentials: LoginRequest) {
      try {
        const { data } = await useApi().post('/api/auth/register', credentials);
        this.token = data.token;
        this.user = data.user;
        this.isAuthenticated = true;
        localStorage.setItem('auth_token', data.token);
      } catch (error: any) {
        throw new Error('注册失败: ' + (error.message || '未知错误'));
      }
    },

    logout() {
      this.token = '';
      this.user = null;
      this.isAuthenticated = false;
      localStorage.removeItem('auth_token');
    },

    async init() {
      const token = localStorage.getItem('auth_token');
      if (token) {
        try {
          const { data } = await useApi().get('/api/auth/me');
          this.token = token;
          this.user = data;
          this.isAuthenticated = true;
        } catch (error) {
          this.logout();
        }
      }
    },

    async checkAuth() {
      if (!this.isAuthenticated) {
        try {
          const { data } = await useApi().get('/api/auth/me');
          this.user = data;
          this.isAuthenticated = true;
        } catch (error) {
          this.logout();
        }
      }
    }
  },
  getters: {
    currentUserId: (state) => state.user?.id || 0,
    currentUser: (state) => state.user
  }
});