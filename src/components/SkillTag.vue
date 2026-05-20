<script setup>
defineProps({
  skill: { type: String, required: true },
  removable: { type: Boolean, default: false },
})
const emit = defineEmits(['remove'])
</script>

<template>
  <span class="skill-tag">
    {{ skill }}
    <span v-if="removable" class="remove" @click.stop="emit('remove')">✕</span>
  </span>
</template>

<style scoped>
.skill-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: var(--color-primary-light);
  color: var(--color-primary);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
}

.remove {
  cursor: pointer;
  font-size: 11px;
  opacity: 0.7;
  line-height: 1;
}

.remove:hover { opacity: 1; }
</style>
