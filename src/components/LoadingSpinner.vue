<script setup>
defineProps({
  size: { type: Number, default: 32 },
  color: { type: String, default: 'var(--color-primary)' },
})
</script>

<template>
  <div class="spinner-wrap">
    <div
      class="spinner"
      :style="{
        width: size + 'px',
        height: size + 'px',
        borderTopColor: color,
        borderRightColor: color,
      }"
    />
  </div>
</template>

<style scoped>
.spinner-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  border: 3px solid transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
