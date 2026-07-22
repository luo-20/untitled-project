<template>
  <div>
    <Navbar active-menu="create-order" />

    <!-- 主内容区域 -->
    <div class="container" style="margin-top: 32px;">
      <div class="card">
        <div class="card-header">
          <h2>发布新任务</h2>
        </div>
        <div class="card-body">
          <form @submit.prevent="handleCreate">
            <div class="form-group">
              <label for="title" class="form-label">任务标题 *</label>
              <input
                id="title"
                v-model="order.title"
                type="text"
                class="form-control"
                placeholder="请输入任务标题"
                required
              >
            </div>

            <div class="form-group">
              <label for="description" class="form-label">任务描述 *</label>
              <textarea
                id="description"
                v-model="order.description"
                class="form-control"
                rows="4"
                placeholder="请详细描述您的需求"
                required
              ></textarea>
            </div>

            <div class="form-group">
              <label for="budget" class="form-label">预算金额 *</label>
              <input
                id="budget"
                v-model.number="order.budget"
                type="number"
                class="form-control"
                placeholder="请输入预算金额（元）"
                step="0.01"
                min="0"
                required
              >
            </div>

            <div class="form-group">
              <label for="deadline" class="form-label">截止时间 *</label>
              <input
                id="deadline"
                v-model="order.deadline"
                type="datetime-local"
                class="form-control"
                required
              >
            </div>

            <div class="form-group">
              <label class="form-label">任务图片（可选）</label>
              <input
                type="file"
                accept="image/*"
                class="form-control"
                @change="handleImageChange"
              >
              <div v-if="imagePreview" style="margin-top: 12px;">
                <img
                  :src="imagePreview"
                  alt="预览"
                  style="max-width: 300px; max-height: 200px; border-radius: 8px; object-fit: cover;"
                >
                <button type="button" class="btn btn-outline" style="margin-left: 12px;" @click="removeImage">
                  移除图片
                </button>
              </div>
            </div>

            <div class="form-group">
              <button type="submit" class="btn btn-primary" :disabled="isLoading">
                {{ isLoading ? '发布中...' : '发布任务' }}
              </button>
              <button type="button" class="btn btn-outline" style="margin-left: 12px;" @click="goBack">
                取消
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import Navbar from '@/components/Navbar.vue';
import { useOrderStore } from '@/stores/order';

const router = useRouter();
const orderStore = useOrderStore();

const order = reactive({
  title: '',
  description: '',
  budget: undefined as number | undefined,
  deadline: '',
  imageUrl: ''
});

const isLoading = ref(false);
const imagePreview = ref('');

const handleImageChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 2MB');
    target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    order.imageUrl = reader.result as string;
    imagePreview.value = reader.result as string;
  };
  reader.readAsDataURL(file);
};

const removeImage = () => {
  order.imageUrl = '';
  imagePreview.value = '';
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  if (input) input.value = '';
};

// 设置默认截止时间为当前时间+7天
const setDefaultDeadline = () => {
  const now = new Date();
  now.setDate(now.getDate() + 7);
  order.deadline = now.toISOString().slice(0, 16);
};

setDefaultDeadline();

const handleCreate = async () => {
  try {
    isLoading.value = true;

    const { title, description, budget, deadline } = order;
    if (!budget || budget < 0) {
      ElMessage.error('请输入有效的预算金额');
      return;
    }

    await orderStore.createOrder({
      title,
      description,
      budget,
      deadline: new Date(deadline).toISOString(),
      imageUrl: order.imageUrl || undefined
    });

    ElMessage.success('任务发布成功！');
    router.push('/dashboard');
  } catch (error: any) {
    ElMessage.error('任务发布失败: ' + (error.message || '未知错误'));
  } finally {
    isLoading.value = false;
  }
};

const goBack = () => {
  if (confirm('确定要取消发布任务吗？')) {
    router.push('/dashboard');
  }
};
</script>
