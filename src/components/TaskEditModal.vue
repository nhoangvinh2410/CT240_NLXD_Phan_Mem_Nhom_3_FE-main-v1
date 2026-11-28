<template>
  <v-dialog v-model="dialogVisible" max-width="600px" persistent>
    <v-card>
      <v-card-title class="text-h6 font-weight-bold bg-primary text-white py-3 px-4">
        Chỉnh sửa công việc (CR-06)
      </v-card-title>

      <v-card-text class="pt-4">
        <!-- TC03: Thông báo cảnh báo khi phát sinh lỗi HTTP 409 Conflict (Ghi đè đồng thời) -->
        <v-alert
          v-if="conflictError"
          type="warning"
          variant="tonal"
          class="mb-4"
          closable
          @click:close="conflictError = ''"
        >
          <div class="font-weight-bold">Cảnh báo xung đột dữ liệu (HTTP 409):</div>
          {{ conflictError }}
        </v-alert>

        <v-form ref="formRef" @submit.prevent="handleSave">
          <!-- TC04: Ô nhập Tiêu đề với kiểm tra lỗi Validation (HTTP 400 Bad Request) -->
          <v-text-field
            v-model="form.title"
            label="Tiêu đề công việc *"
            variant="outlined"
            density="comfortable"
            :error-messages="validationErrors.title"
            class="mb-2"
          ></v-text-field>

          <!-- Ô nhập Mô tả -->
          <v-textarea
            v-model="form.description"
            label="Mô tả công việc"
            variant="outlined"
            density="comfortable"
            rows="3"
            :error-messages="validationErrors.description"
            class="mb-2"
          ></v-textarea>

          <!-- Ô chọn Trạng thái -->
          <v-select
            v-model="form.status"
            :items="[
              { title: 'Cần làm (TODO)', value: 'TODO' },
              { title: 'Đang thực hiện (IN_PROGRESS)', value: 'IN_PROGRESS' },
              { title: 'Hoàn thành (DONE)', value: 'DONE' },
              { title: 'Hủy bỏ (CANCELLED)', value: 'CANCELLED' }
            ]"
            item-title="title"
            item-value="value"
            label="Trạng thái *"
            variant="outlined"
            density="comfortable"
            :error-messages="validationErrors.status"
            class="mb-2"
          ></v-select>

          <!-- Hiển thị thông tin phiên bản version hiện tại để kiểm tra đối chứng -->
          <div class="text-caption text-grey mt-2">
            Mã phiên bản dữ liệu hiện tại (Version): <strong>{{ form.version }}</strong>
          </div>
        </v-form>
      </v-card-text>

      <v-card-actions class="px-4 pb-4">
        <v-spacer></v-spacer>
        <v-btn color="grey-darken-1" variant="text" @click="closeModal">Hủy</v-btn>
        <v-btn
          color="primary"
          variant="elevated"
          :loading="isSubmitting"
          @click="handleSave"
        >
          Lưu thay đổi
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue';
import { taskApi } from '@/api/taskApi';
import { useTaskStore } from '@/stores/task';

const taskStore = useTaskStore();

const props = defineProps({
  taskId: { type: String, default: '' },
  task: { type: Object, default: null },
  modelValue: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'updated']);

const dialogVisible = ref(false);
const isSubmitting = ref(false);
const conflictError = ref('');
const validationErrors = ref({});

const form = ref({
  title: '',
  description: '',
  status: 'TO_DO',
  version: 0
});

watch(() => props.modelValue, (newVal) => {
  dialogVisible.value = newVal;
  if (newVal) {
    if (props.task) {
      form.value = {
        title: props.task.title || '',
        description: props.task.description || '',
        status: props.task.status || 'TO_DO',
        version: props.task.version !== undefined && props.task.version !== null ? props.task.version : 0
      };
      conflictError.value = '';
      validationErrors.value = {};
    } else if (props.taskId) {
      loadTaskDetail();
    }
  }
});

const loadTaskDetail = async () => {
  try {
    // Lấy lại dữ liệu mới nhất từ store sau khi fetchAll() để tránh lỗi 403 của endpoint GET /tasks/{id}
    await taskStore.fetchAll();
    const latestTask = taskStore.tasks.find(t => t.id === props.taskId);
    if (latestTask) {
      form.value = {
        title: latestTask.title || '',
        description: latestTask.description || '',
        status: latestTask.status || 'TO_DO',
        version: latestTask.version !== undefined && latestTask.version !== null ? latestTask.version : 0
      };
    }
  } catch (error) {
    console.error('Lỗi khi tải chi tiết công việc:', error);
  }
};

const handleSave = async () => {
  isSubmitting.value = true;
  conflictError.value = '';
  validationErrors.value = {};

  try {
    const payload = {
      ...(props.task || {}),
      title: form.value.title,
      description: form.value.description || null,
      status: form.value.status,
      version: form.value.version
    };

    // Gọi đúng taskApi.update giống TaskManagement.vue để đính kèm đúng JWT Token
    await taskApi.update(props.taskId, payload);

    emit('updated');
    closeModal();
  } catch (error) {
    if (error.response) {
      const status = error.response.status;

      // TC03: Bắt mã lỗi HTTP 409 Conflict (Ghi đè đồng thời do lệch Version)
      if (status === 409) {
        conflictError.value = error.response.data?.message || 'Dữ liệu đã bị thay đổi bởi thành viên khác!';
        await loadTaskDetail();
      } 
      // TC04: Bắt mã lỗi HTTP 400 Bad Request (Lỗi Validate dữ liệu đầu vào)
      else if (status === 400) {
        validationErrors.value = error.response.data?.errors || {
          title: error.response.data?.message || 'Dữ liệu đầu vào không hợp lệ'
        };
      }
    } else {
      console.error('Lỗi hệ thống khi cập nhật công việc:', error);
    }
  } finally {
    isSubmitting.value = false;
  }
};

  const closeModal = () => {
    dialogVisible.value = false;
    emit('update:modelValue', false);
  };
</script>