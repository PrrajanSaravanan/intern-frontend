<script setup>
import { useFlashStore } from '../stores/flash'
const flash = useFlashStore()
</script>

<template>
  <Transition name="flash">
    <div v-if="flash.visible" class="flash" :class="flash.type">
      <span>{{ flash.message }}</span>
      <button class="close-btn" @click="flash.hide()">✕</button>
    </div>
  </Transition>
</template>

<style scoped>
.flash {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  border-radius: var(--radius-pill);
  font-size: 14px;
  font-weight: 500;
  width: fit-content;
  max-width: 480px;
  white-space: nowrap;
}

.flash.success {
  background: var(--color-shortlisted-bg);
  color: var(--color-shortlisted-text);
}

.flash.error {
  background: var(--color-rejected-bg);
  color: var(--color-rejected-text);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  padding: 0;
  color: inherit;
  opacity: 0.7;
  line-height: 1;
  font-family: var(--font-family);
}

.close-btn:hover { opacity: 1; }

.flash-enter-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.flash-leave-active { transition: opacity 0.3s ease; }
.flash-enter-from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
.flash-leave-to { opacity: 0; }
</style>
