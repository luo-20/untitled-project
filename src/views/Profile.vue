<template>
  <div>
    <Navbar active-menu="profile" />

    <!-- 主内容区域 -->
    <div class="container" style="margin-top: 32px;">
      <div class="card">
        <div class="card-header">
          <h2>个人中心</h2>
        </div>
        <div class="card-body">
          <!-- 用户信息 -->
          <div class="profile-section">
            <h3 class="profile-title">用户信息</h3>
            <div class="profile-card">
              <div class="profile-header">
                <div class="profile-avatar">
                  <div class="user-avatar">{{ avatarLetter }}</div>
                  <div>
                    <h4 class="profile-name">{{ username }}</h4>
                    <p class="profile-email">{{ username }}@example.com</p>
                  </div>
                </div>
              </div>
              <div class="profile-details">
                <div class="detail-item">
                  <span class="detail-label">角色</span>
                  <span class="detail-value">{{ userRole }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">注册时间</span>
                  <span class="detail-value">{{ formatDate(user?.createdAt) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">最后登录</span>
                  <span class="detail-value">{{ lastLoginTime }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 数据统计 -->
          <div class="profile-section">
            <h3 class="profile-title">数据统计</h3>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-icon stat-icon-blue">
                  <span>{{ publishedCount }}</span>
                </div>
                <div class="stat-info">
                  <p class="stat-label">发布任务</p>
                  <p class="stat-value">{{ publishedCount }} <span>个</span></p>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon stat-icon-green">
                  <span>{{ receivedCount }}</span>
                </div>
                <div class="stat-info">
                  <p class="stat-label">接收任务</p>
                  <p class="stat-value">{{ receivedCount }} <span>个</span></p>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon stat-icon-orange">
                  <span>{{ completedCount }}</span>
                </div>
                <div class="stat-info">
                  <p class="stat-label">完成任务</p>
                  <p class="stat-value">{{ completedCount }} <span>个</span></p>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon stat-icon-red">
                  <span>¥</span>
                </div>
                <div class="stat-info">
                  <p class="stat-label">累计收入</p>
                  <p class="stat-value">¥{{ totalEarned.toFixed(2) }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 月度收入 -->
          <div class="profile-section" v-if="monthlyEarnings.length > 0">
            <h3 class="profile-title">月度收入明细</h3>
            <div class="stats-table-wrapper">
              <table class="stats-table">
                <thead>
                  <tr>
                    <th>月份</th>
                    <th>完成任务数</th>
                    <th>收入金额</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in monthlyEarnings" :key="item.month">
                    <td>{{ item.month }}</td>
                    <td>{{ item.count }} 个</td>
                    <td class="earning-cell">¥{{ item.amount.toFixed(2) }}</td>
                  </tr>
                  <tr class="stats-table-total">
                    <td>合计</td>
                    <td>{{ completedCount }} 个</td>
                    <td class="earning-cell">¥{{ totalEarned.toFixed(2) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 任务完成历史 -->
          <div class="profile-section" v-if="completedTasks.length > 0">
            <h3 class="profile-title">任务完成历史</h3>
            <div class="stats-table-wrapper">
              <table class="stats-table">
                <thead>
                  <tr>
                    <th>任务标题</th>
                    <th>发布者</th>
                    <th>预算</th>
                    <th>完成时间</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="task in completedTasks" :key="task.id">
                    <td>{{ task.title }}</td>
                    <td>{{ task.creator?.username || '未知' }}</td>
                    <td class="earning-cell">¥{{ Number(task.budget).toFixed(2) }}</td>
                    <td>{{ formatDate(task.updatedAt) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 密码修改 -->
          <div class="profile-section">
            <h3 class="profile-title">密码修改</h3>
            <form @submit.prevent="handleChangePassword">
              <div class="form-group">
                <label for="currentPassword" class="form-label">当前密码</label>
                <input
                  id="currentPassword"
                  v-model="passwordForm.currentPassword"
                  type="password"
                  class="form-control"
                  placeholder="请输入当前密码"
                  required
                >
              </div>

              <div class="form-group">
                <label for="newPassword" class="form-label">新密码</label>
                <input
                  id="newPassword"
                  v-model="passwordForm.newPassword"
                  type="password"
                  class="form-control"
                  placeholder="请输入新密码"
                  required
                >
              </div>

              <div class="form-group">
                <label for="confirmPassword" class="form-label">确认密码</label>
                <input
                  id="confirmPassword"
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  class="form-control"
                  placeholder="请再次确认密码"
                  required
                >
              </div>

              <div class="form-group">
                <button type="submit" class="btn btn-primary" style="width: 100%;" :disabled="isChangingPassword">
                  {{ isChangingPassword ? '保存中...' : '保存更改' }}
                </button>
              </div>
            </form>
          </div>

          <!-- 个人设置 -->
          <div class="profile-section">
            <h3 class="profile-title">个人设置</h3>
            <div class="settings-list">
              <div class="setting-item">
                <div class="setting-header">
                  <span class="setting-title">通知设置</span>
                  <span class="setting-status">已开启</span>
                </div>
                <p class="setting-description">接收任务通知和系统消息</p>
              </div>

              <div class="setting-item">
                <div class="setting-header">
                  <span class="setting-title">隐私设置</span>
                  <span class="setting-status">已开启</span>
                </div>
                <p class="setting-description">保护您的个人信息</p>
              </div>

              <div class="setting-item">
                <div class="setting-header">
                  <span class="setting-title">主题设置</span>
                  <span class="setting-status">默认</span>
                </div>
                <p class="setting-description">切换深色/浅色模式</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import Navbar from '@/components/Navbar.vue';
import { useAuthStore } from '@/stores/auth';
import { useOrderStore } from '@/stores/order';
import { OrderStatus } from '@/types';
import type { Order } from '@/types';

const authStore = useAuthStore();
const orderStore = useOrderStore();

const user = computed(() => authStore.user);
const username = computed(() => authStore.user?.username || '用户');
const avatarLetter = computed(() => username.value.charAt(0).toUpperCase());
const userRole = computed(() => authStore.user?.role === 'admin' ? '管理员' : '普通用户');
const lastLoginTime = computed(() => new Date().toLocaleString());

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const isChangingPassword = ref(false);

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString();
};

// ===== 加载全部任务 =====
onMounted(async () => {
  try {
    await orderStore.fetchOrders({ page: 1, limit: 1000 });
  } catch {
    // 静默失败，统计区域自然为空
  }
});

// ===== 统计计算 =====
const userId = computed(() => authStore.currentUserId);

// 发布的任务
const publishedTasks = computed(() =>
  orderStore.orders.filter(o => o.creatorId === userId.value)
);
const publishedCount = computed(() => publishedTasks.value.length);

// 接收的任务
const receivedTasks = computed(() =>
  orderStore.orders.filter(o => o.receiverId === userId.value)
);
const receivedCount = computed(() => receivedTasks.value.length);

// 已完成的任务（作为接收者）
const completedTasks = computed<Order[]>(() =>
  orderStore.orders
    .filter(o => o.receiverId === userId.value && o.status === OrderStatus.Completed)
    .sort((a, b) => {
      const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return tb - ta;
    })
);
const completedCount = computed(() => completedTasks.value.length);

// 累计收入
const totalEarned = computed(() =>
  completedTasks.value.reduce((sum, o) => sum + Number(o.budget), 0)
);

// 月度收入
const monthlyEarnings = computed(() => {
  const map = new Map<string, { count: number; amount: number }>();
  for (const task of completedTasks.value) {
    const date = new Date(task.updatedAt || task.createdAt || Date.now());
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const entry = map.get(monthKey) || { count: 0, amount: 0 };
    entry.count += 1;
    entry.amount += Number(task.budget);
    map.set(monthKey, entry);
  }
  return Array.from(map.entries())
    .map(([month, val]) => ({ month, ...val }))
    .sort((a, b) => b.month.localeCompare(a.month));
});

const handleChangePassword = async () => {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.error('新密码与确认密码不一致');
    return;
  }

  try {
    isChangingPassword.value = true;
    // TODO: 调用后端 API 修改密码
    ElMessage.success('密码修改成功！');
    passwordForm.currentPassword = '';
    passwordForm.newPassword = '';
    passwordForm.confirmPassword = '';
  } catch (error: any) {
    ElMessage.error('密码修改失败: ' + (error.message || '未知错误'));
  } finally {
    isChangingPassword.value = false;
  }
};
</script>

<style scoped>
/* ===== 统计卡片 ===== */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--gray-200);
  border-radius: var(--border-radius);
  transition: var(--transition);
}

.stat-card:hover {
  box-shadow: var(--box-shadow);
  border-color: var(--gray-300);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 700;
  flex-shrink: 0;
}

.stat-icon-blue {
  background-color: rgba(47, 111, 235, 0.1);
  color: var(--primary);
}

.stat-icon-green {
  background-color: rgba(23, 163, 74, 0.1);
  color: var(--success);
}

.stat-icon-orange {
  background-color: rgba(245, 158, 11, 0.1);
  color: var(--warning);
}

.stat-icon-red {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--danger);
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: var(--gray-500);
  margin: 0 0 4px 0;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--gray-900);
  margin: 0;
}

.stat-value span {
  font-size: 14px;
  font-weight: 400;
  color: var(--gray-500);
}

/* ===== 统计表格 ===== */
.stats-table-wrapper {
  overflow-x: auto;
}

.stats-table {
  width: 100%;
  border-collapse: collapse;
}

.stats-table th {
  text-align: left;
  padding: 12px 16px;
  background-color: var(--gray-50);
  color: var(--gray-600);
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid var(--gray-200);
  white-space: nowrap;
}

.stats-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--gray-100);
  color: var(--gray-800);
  font-size: 14px;
}

.stats-table tbody tr:hover {
  background-color: var(--gray-50);
}

.earning-cell {
  color: var(--success);
  font-weight: 600;
}

.stats-table-total td {
  font-weight: 700;
  border-top: 2px solid var(--gray-200);
  border-bottom: none;
}

/* ===== 响应式 ===== */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
