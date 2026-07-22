<template>
  <div class="container">
    <div class="card" style="max-width: 400px; margin: 100px auto;">
      <div class="card-header">
        <h2>{{ isRegister ? '注册账号' : '任务管理系统' }}</h2>
      </div>
      <div class="card-body">
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label for="username" class="form-label">用户名</label>
            <input
              id="username"
              v-model="form.username"
              type="text"
              class="form-control"
              placeholder="请输入用户名"
              required
            >
          </div>

          <div class="form-group">
            <label for="password" class="form-label">密码</label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              class="form-control"
              placeholder="请输入密码"
              required
            >
          </div>

          <div v-if="isRegister" class="form-group">
            <label for="confirmPassword" class="form-label">确认密码</label>
            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              type="password"
              class="form-control"
              placeholder="请再次输入密码"
              required
            >
          </div>

          <div class="form-group">
            <button type="submit" class="btn btn-primary" style="width: 100%;" :disabled="isLoading">
              {{ isLoading ? '处理中...' : (isRegister ? '注册' : '登录') }}
            </button>
          </div>

          <div style="text-align: center; margin-top: 20px;">
            <a href="#" style="color: var(--primary); text-decoration: none;" @click.prevent="toggleMode">
              {{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}
            </a>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const isRegister = ref(false);
const isLoading = ref(false);

const form = reactive({
  username: '',
  password: '',
  confirmPassword: ''
});

const toggleMode = () => {
  isRegister.value = !isRegister.value;
  form.username = '';
  form.password = '';
  form.confirmPassword = '';
};

const handleSubmit = async () => {
  if (isRegister.value) {
    if (form.password !== form.confirmPassword) {
      ElMessage.error('两次输入的密码不一致');
      return;
    }
    if (form.password.length < 6) {
      ElMessage.error('密码长度至少6位');
      return;
    }
    try {
      isLoading.value = true;
      await authStore.register({ username: form.username, password: form.password });
      ElMessage.success('注册成功');
      router.push('/dashboard');
    } catch (error: any) {
      ElMessage.error('注册失败: ' + (error.message || '未知错误'));
    } finally {
      isLoading.value = false;
    }
  } else {
    try {
      isLoading.value = true;
      await authStore.login({ username: form.username, password: form.password });
      router.push('/dashboard');
    } catch (error: any) {
      ElMessage.error('登录失败: ' + (error.message || '未知错误'));
    } finally {
      isLoading.value = false;
    }
  }
};
</script>
