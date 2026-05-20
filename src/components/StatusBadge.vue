<script setup>
defineProps({ status: { type: String, required: true } })
</script>

<template>
  <span class="badge" :class="status">
    {{ status.charAt(0).toUpperCase() + status.slice(1) }}
  </span>
</template>

<style scoped>
.badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.pending {
  background: var(--color-pending-bg);
  color: var(--color-pending-text);
}

.shortlisted {
  background: var(--color-shortlisted-bg);
  color: var(--color-shortlisted-text);
}

.rejected {
  background: var(--color-rejected-bg);
  color: var(--color-rejected-text);
}

.badge:not(.pending):not(.shortlisted):not(.rejected) {
  background: #F3F4F6;
  color: var(--color-text-secondary);
}
</style>
