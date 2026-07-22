import { defineStore } from 'pinia';
import { useApi } from '@/api';
import type { Order } from '@/types';
import { OrderStatus } from '@/types';
import { useAuthStore } from './auth';

export const useOrderStore = defineStore('order', {
  state: () => ({
    orders: [] as Order[],
    currentPage: 1,
    totalCount: 0,
    loading: false,
    currentOrder: null as Order | null
  }),
  actions: {
    async fetchOrders(params: {
      page?: number;
      limit?: number;
      status?: string;
      keyword?: string;
    } = {}) {
      try {
        this.loading = true;
        const { data } = await useApi().get('/api/orders', {
          params: {
            page: params.page || this.currentPage,
            limit: params.limit || 10,
            status: params.status,
            keyword: params.keyword
          }
        });
        this.orders = data.items;
        this.totalCount = data.total;
      } catch (error: any) {
        throw new Error('获取任务列表失败: ' + (error.message || '未知错误'));
      } finally {
        this.loading = false;
      }
    },

    async createOrder(orderData: {
      title: string;
      description: string;
      budget: number;
      deadline: string;
      imageUrl?: string;
    }) {
      try {
        const { data } = await useApi().post('/api/orders', orderData);
        this.orders.unshift(data);
        return data;
      } catch (error: any) {
        throw new Error('创建任务失败: ' + (error.message || '未知错误'));
      }
    },

    async receiveOrder(orderId: number) {
      try {
        const { data } = await useApi().put(`/api/orders/${orderId}/receive`);
        const index = this.orders.findIndex(o => o.id === orderId);
        if (index !== -1) {
          this.orders[index] = data;
        }
        return data;
      } catch (error: any) {
        throw new Error('接收任务失败: ' + (error.message || '未知错误'));
      }
    },

    async submitOrder(orderId: number) {
      try {
        const { data } = await useApi().put(`/api/orders/${orderId}/submit`);
        const index = this.orders.findIndex(o => o.id === orderId);
        if (index !== -1) {
          this.orders[index] = data;
        }
        return data;
      } catch (error: any) {
        throw new Error('提交任务失败: ' + (error.message || '未知错误'));
      }
    },

    async completeOrder(orderId: number) {
      try {
        const { data } = await useApi().put(`/api/orders/${orderId}/complete`);
        const index = this.orders.findIndex(o => o.id === orderId);
        if (index !== -1) {
          this.orders[index] = data;
        }
        return data;
      } catch (error: any) {
        throw new Error('确认任务完成失败: ' + (error.message || '未知错误'));
      }
    },

    async deleteOrder(orderId: number) {
      try {
        await useApi().delete(`/api/orders/${orderId}`);
        this.orders = this.orders.filter(o => o.id !== orderId);
      } catch (error: any) {
        throw new Error('删除任务失败: ' + (error.message || '未知错误'));
      }
    },

    async getOrder(orderId: number) {
      try {
        const { data } = await useApi().get(`/api/orders/${orderId}`);
        this.currentOrder = data;
        return data;
      } catch (error: any) {
        throw new Error('获取任务详情失败: ' + (error.message || '未知错误'));
      }
    }
  },
  getters: {
    currentUserId: () => {
      const authStore = useAuthStore();
      return authStore.currentUserId;
    },

    // 计算当前用户的任务
    userOrders(state) {
      const authStore = useAuthStore();
      const userId = authStore.currentUserId;
      return state.orders.filter(order =>
        order.creatorId === userId ||
        order.receiverId === userId
      );
    }
  }
});