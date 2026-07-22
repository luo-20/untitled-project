<template>
  <div>
    <Navbar active-menu="dashboard" />

    <!-- 主内容区域 -->
    <div class="container" style="margin-top: 32px;">
      <div class="card">
        <div class="card-header">
          <h2>任务管理</h2>
          <div style="display: flex; gap: 12px;">
            <button class="btn btn-primary" @click="goToCreateOrder">+ 新建任务</button>
            <div style="display: flex; gap: 8px;">
              <input
                v-model="searchKeyword"
                type="text"
                class="form-control"
                placeholder="搜索任务..."
                style="width: 200px;"
                @keyup.enter="loadOrders"
              >
              <button class="btn btn-outline" @click="loadOrders">搜索</button>
            </div>
          </div>
        </div>

        <!-- 状态标签页 -->
        <div class="card-body" style="padding: 0;">
          <div class="tab-bar">
            <button
              v-for="tab in tabs"
              :key="tab.name"
              class="tab-btn"
              :class="{ active: activeTab === tab.name }"
              @click="handleTabChange(tab.name)"
            >
              {{ tab.label }}
            </button>
          </div>

          <!-- 任务列表 -->
          <div style="padding: 20px;">
            <div v-if="orders.length === 0" style="text-align: center; padding: 40px; color: var(--gray-500);">
              暂无任务数据
            </div>

            <div
              v-for="order in orders"
              :key="order.id"
              class="order-card"
              style="margin-bottom: 16px;"
            >
              <div class="order-header">
                <div>
                  <h3 class="order-title">{{ order.title }}</h3>
                  <p class="order-meta">
                    <span>发布者: {{ order.creator?.username || '未知' }}</span>
                    <span>预算: ¥{{ order.budget }}</span>
                    <span>截止: {{ formatDate(order.deadline) }}</span>
                  </p>
                </div>
                <span class="status-badge" :class="getStatusClass(order.status)">
                  {{ getStatusText(order.status) }}
                </span>
              </div>
              <p>{{ order.description }}</p>
              <img
                v-if="order.imageUrl"
                :src="order.imageUrl"
                alt="任务图片"
                style="max-width: 100%; max-height: 180px; border-radius: 8px; margin: 12px 0; object-fit: cover;"
              >
              <div class="order-actions">
                <button class="btn btn-outline" @click="viewDetail(order.id)">查看详情</button>
                <button
                  v-if="canReceive(order)"
                  class="btn btn-primary"
                  @click="receiveOrder(order.id)"
                >
                  接收
                </button>
                <button
                  v-if="canSubmit(order)"
                  class="btn btn-primary"
                  @click="submitOrder(order.id)"
                >
                  提交完成
                </button>
                <button
                  v-if="canComplete(order)"
                  class="btn btn-success"
                  @click="completeOrder(order.id)"
                >
                  确认完成
                </button>
              </div>
            </div>
          </div>

          <!-- 分页 -->
          <div class="pagination" style="padding-bottom: 20px;">
            <button class="pagination-btn" @click="handlePageChange(pagination.page - 1)" :disabled="pagination.page <= 1">上一页</button>
            <button
              v-for="p in totalPages"
              :key="p"
              class="pagination-btn"
              :class="{ active: p === pagination.page }"
              @click="handlePageChange(p)"
            >
              {{ p }}
            </button>
            <button class="pagination-btn" @click="handlePageChange(pagination.page + 1)" :disabled="pagination.page >= totalPages">下一页</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import Navbar from '@/components/Navbar.vue';
import { useOrderStore } from '@/stores/order';
import { OrderStatus } from '@/types';

const router = useRouter();
const orderStore = useOrderStore();

const tabs = [
  { name: 'all', label: '全部' },
  { name: 'pending', label: '待处理' },
  { name: 'received', label: '进行中' },
  { name: 'submitted', label: '待确认' },
  { name: 'completed', label: '已完成' }
];

const activeTab = ref('all');
const searchKeyword = ref('');

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0
});

const orders = computed(() => orderStore.orders);

const totalPages = computed(() => Math.ceil(pagination.value.total / pagination.value.limit) || 1);

const statusTextMap: Record<string, string> = {
  [OrderStatus.Pending]: '待处理',
  [OrderStatus.Received]: '进行中',
  [OrderStatus.Submitted]: '待确认',
  [OrderStatus.Completed]: '已完成'
};

const statusClassMap: Record<string, string> = {
  [OrderStatus.Pending]: 'status-pending',
  [OrderStatus.Received]: 'status-received',
  [OrderStatus.Submitted]: 'status-submitted',
  [OrderStatus.Completed]: 'status-completed'
};

const getStatusText = (status: OrderStatus) => statusTextMap[status] || '未知状态';
const getStatusClass = (status: OrderStatus) => statusClassMap[status] || 'status-pending';

const canReceive = (order: any) => {
  return order.status === OrderStatus.Pending &&
         order.creatorId !== orderStore.currentUserId;
};

const canSubmit = (order: any) => {
  return order.status === OrderStatus.Received &&
         order.receiverId === orderStore.currentUserId;
};

const canComplete = (order: any) => {
  return order.status === OrderStatus.Submitted &&
         order.creatorId === orderStore.currentUserId;
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString();
};

// 业务逻辑
const loadOrders = async () => {
  try {
    const { page, limit } = pagination.value;
    const status = activeTab.value === 'all' ? '' : activeTab.value;

    await orderStore.fetchOrders({
      page,
      limit,
      status,
      keyword: searchKeyword.value
    });

    pagination.value.total = orderStore.totalCount;
  } catch (error: any) {
    ElMessage.error('获取任务列表失败: ' + (error.message || '未知错误'));
  }
};

const handleTabChange = (name: string) => {
  activeTab.value = name;
  pagination.value.page = 1;
  loadOrders();
};

const handlePageChange = (page: number) => {
  if (page < 1 || page > totalPages.value) return;
  pagination.value.page = page;
  loadOrders();
};

const goToCreateOrder = () => {
  router.push('/create-order');
};

const viewDetail = (id: number) => {
  router.push(`/order/${id}`);
};

const receiveOrder = async (id: number) => {
  try {
    await orderStore.receiveOrder(id);
    ElMessage.success('已成功接收任务');
    loadOrders();
  } catch (error: any) {
    ElMessage.error('接收任务失败: ' + (error.message || '未知错误'));
  }
};

const submitOrder = async (id: number) => {
  try {
    await orderStore.submitOrder(id);
    ElMessage.success('已提交完成，等待发布人确认');
    loadOrders();
  } catch (error: any) {
    ElMessage.error('提交完成失败: ' + (error.message || '未知错误'));
  }
};

const completeOrder = async (id: number) => {
  try {
    await orderStore.completeOrder(id);
    ElMessage.success('已成功确认任务完成');
    loadOrders();
  } catch (error: any) {
    ElMessage.error('确认任务完成失败: ' + (error.message || '未知错误'));
  }
};

onMounted(() => {
  loadOrders();
});
</script>
