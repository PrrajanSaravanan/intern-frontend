<script setup>
defineProps({
  open: { type: Boolean, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'Confirm' },
  danger: { type: Boolean, default: false },
})
const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="overlay" @click="emit('cancel')">
      <div class="card" @click.stop>
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <div class="actions">
          <button class="btn-outlined" @click="emit('cancel')">Cancel</button>
          <button
            :class="danger ? 'btn-danger' : 'btn-primary'"
            @click="emit('confirm')"
          >
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.card {
  background: var(--color-bg-card);
  border-radius: var(--radius-card);
  padding: 28px;
  max-width: 400px;
  width: calc(100vw - 48px);
}

h3 { font-size: 18px; font-weight: 600; margin: 0 0 10px; }

p { font-size: 14px; color: var(--color-text-secondary); margin: 0 0 24px; }

.actions { display: flex; gap: 10px; justify-content: flex-end; }
</style>
