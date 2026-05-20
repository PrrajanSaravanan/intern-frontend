<script setup>
import { Inbox } from 'lucide-vue-next'
defineProps({
  title: { type: String, required: true },
  message: { type: String, required: true },
  actionLabel: { type: String, default: '' },
  actionTo: { type: String, default: '' },
})
const emit = defineEmits(['action'])
</script>

<template>
  <div class="empty-state">
    <Inbox :size="48" class="icon" />
    <h3>{{ title }}</h3>
    <p>{{ message }}</p>
    <RouterLink v-if="actionTo" :to="actionTo" class="btn-primary action-btn">
      {{ actionLabel }}
    </RouterLink>
    <button v-else-if="actionLabel" class="btn-primary action-btn" @click="emit('action')">
      {{ actionLabel }}
    </button>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 24px;
  text-align: center;
}

.icon { color: var(--color-text-muted); margin-bottom: 16px; }

h3 { font-size: 18px; font-weight: 500; margin: 0 0 8px; }

p { font-size: 14px; color: var(--color-text-secondary); margin: 0 0 24px; }

.action-btn { display: inline-block; text-decoration: none; }
</style>
