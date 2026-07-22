<template>
  <nav class="navbar">
    <div class="container navbar-content">
      <router-link to="/dashboard" class="navbar-brand">任务管理系统</router-link>
      <div class="navbar-menu">
        <router-link to="/dashboard" :class="{ active: activeMenu === 'dashboard' }">任务列表</router-link>
        <router-link to="/create-order" :class="{ active: activeMenu === 'create-order' }">发布任务</router-link>
        <router-link to="/profile" :class="{ active: activeMenu === 'profile' }">个人中心</router-link>
      </div>
      <div class="user-actions">
        <div class="user-avatar">{{ avatarLetter }}</div>
        <span>{{ username }}</span>
        <button class="btn btn-outline" style="padding: 8px 16px;" @click="handleLogout">登出</button>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const props = defineProps<{
  activeMenu?: string;
}>();

const router = useRouter();
const authStore = useAuthStore();

const username = computed(() => authStore.user?.username || '用户');
const avatarLetter = computed(() => username.value.charAt(0).toUpperCase());

const handleLogout = () => {
  if (confirm('确定要登出吗？')) {
    authStore.logout();
    router.push('/login');
  }
};
</script>
