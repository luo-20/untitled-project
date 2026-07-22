<template>
  <div>
    <Navbar />

    <!-- 主内容区域 -->
    <div class="container" style="margin-top: 32px;">
      <div class="card" v-if="order">
        <div class="card-header">
          <h2>任务详情</h2>
          <div style="display: flex; gap: 12px;">
            <button class="btn btn-outline" @click="goBack">返回列表</button>
          </div>
        </div>

        <div class="card-body">
          <!-- 标题与状态 -->
          <div style="display: flex; justify-content: space-between; margin-bottom: 24px;">
            <div>
              <h3 class="order-title">{{ order.title }}</h3>
              <span class="status-badge" :class="getStatusClass(order.status)">
                {{ getStatusText(order.status) }}
              </span>
            </div>
            <div class="order-meta">
              <span>任务ID: #{{ order.id }}</span>
              <span>创建时间: {{ formatDate(order.createdAt) }}</span>
            </div>
          </div>

          <!-- 基本信息 -->
          <div style="margin-bottom: 24px;">
            <h4 style="margin-bottom: 12px;">基本信息</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div>
                <p><strong>发布者:</strong> {{ order.creator?.username || '未知' }}</p>
                <p><strong>预算:</strong> ¥{{ order.budget }}</p>
                <p><strong>截止时间:</strong> {{ formatDate(order.deadline) }}</p>
              </div>
              <div>
                <p><strong>接收者:</strong> {{ order.receiver?.username || '尚未被接收' }}</p>
                <p><strong>状态:</strong> {{ getStatusText(order.status) }}</p>
              </div>
            </div>
          </div>

          <!-- 需求描述 -->
          <div style="margin-bottom: 24px;">
            <h4 style="margin-bottom: 12px;">需求描述</h4>
            <p style="line-height: 1.6;">{{ order.description }}</p>
            <img
              v-if="order.imageUrl"
              :src="order.imageUrl"
              alt="任务图片"
              style="max-width: 100%; max-height: 400px; border-radius: 8px; margin-top: 16px; object-fit: cover;"
            >
          </div>

          <!-- 操作 -->
          <div style="margin-bottom: 24px;" v-if="showActions">
            <h4 style="margin-bottom: 12px;">操作</h4>
            <div style="display: flex; gap: 12px;">
              <button
                v-if="canReceive"
                class="btn btn-primary"
                :disabled="isLoading"
                @click="receiveOrder"
              >
                {{ isLoading ? '处理中...' : '接收任务' }}
              </button>
              <button
                v-if="canSubmit"
                class="btn btn-primary"
                :disabled="isLoading"
                @click="submitOrder"
              >
                {{ isLoading ? '处理中...' : '提交完成' }}
              </button>
              <button
                v-if="canComplete"
                class="btn btn-success"
                :disabled="isLoading"
                @click="completeOrder"
              >
                {{ isLoading ? '处理中...' : '确认完成' }}
              </button>
              <button
                v-if="isCreator"
                class="btn btn-danger"
                :disabled="isLoading"
                @click="deleteOrder"
              >
                删除任务
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 加载中 -->
      <div v-else-if="isLoading" style="text-align: center; padding: 60px; color: var(--gray-500);">
        加载中...
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import Navbar from '@/components/Navbar.vue';
import { useOrderStore } from '@/stores/order';
import { OrderStatus } from '@/types';

const route = useRoute();
const router = useRouter();
const orderStore = useOrderStore();

const orderId = ref<number>(0);
const order = ref<any>(null);
const isLoading = ref(false);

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

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString();
};

const showActions = computed(() => {
  return order.value && order.value.status !== OrderStatus.Completed;
});

const canReceive = computed(() => {
  return order.value &&
         order.value.status === OrderStatus.Pending &&
         order.value.creatorId !== orderStore.currentUserId;
});

const canSubmit = computed(() => {
  return order.value &&
         order.value.status === OrderStatus.Received &&
         order.value.receiverId === orderStore.currentUserId;
});

const canComplete = computed(() => {
  return order.value &&
         order.value.status === OrderStatus.Submitted &&
         order.value.creatorId === orderStore.currentUserId;
});

const isCreator = computed(() => {
  return order.value &&
         order.value.creatorId === orderStore.currentUserId;
});

const loadOrder = async () => {
  try {
    isLoading.value = true;
    const id = Number(route.params.id);
    orderId.value = id;
    order.value = await orderStore.getOrder(id);
  } catch (error: any) {
    ElMessage.error('加载任务详情失败: ' + (error.message || '未知错误'));
  } finally {
    isLoading.value = false;
  }
};

const receiveOrder = async () => {
  try {
    isLoading.value = true;
    await orderStore.receiveOrder(orderId.value);
    ElMessage.success('已成功接收任务');
    loadOrder();
  } catch (error: any) {
    ElMessage.error('接收任务失败: ' + (error.message || '未知错误'));
  } finally {
    isLoading.value = false;
  }
};

const submitOrder = async () => {
  try {
    isLoading.value = true;
    await orderStore.submitOrder(orderId.value);
    ElMessage.success('已提交完成，等待发布人确认');
    loadOrder();
  } catch (error: any) {
    ElMessage.error('提交完成失败: ' + (error.message || '未知错误'));
  } finally {
    isLoading.value = false;
  }
};

const completeOrder = async () => {
  try {
    isLoading.value = true;
    await orderStore.completeOrder(orderId.value);
    ElMessage.success('已成功确认任务完成');
    loadOrder();
  } catch (error: any) {
    ElMessage.error('确认任务完成失败: ' + (error.message || '未知错误'));
  } finally {
    isLoading.value = false;
  }
};

const deleteOrder = async () => {
  if (!confirm('确定要删除此任务吗？')) return;
  try {
    isLoading.value = true;
    await orderStore.deleteOrder(orderId.value);
    ElMessage.success('任务已删除');
    router.push('/dashboard');
  } catch (error: any) {
    ElMessage.error('删除任务失败: ' + (error.message || '未知错误'));
  } finally {
    isLoading.value = false;
  }
};

const goBack = () => {
  router.push('/dashboard');
};

onMounted(() => {
  loadOrder();
});
</script>
