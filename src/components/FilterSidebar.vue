<script setup>
import { ref, defineExpose } from 'vue'
import { Search } from 'lucide-vue-next'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['update:modelValue'])

const searchInput = ref(null)

function update(key, val) {
  emit('update:modelValue', { ...props.modelValue, [key]: val })
}

function clearAll() {
  emit('update:modelValue', { q: '', type: '', location: '', page: 1, limit: 10 })
}

defineExpose({ focusSearch: () => searchInput.value?.focus() })

const jobTypes = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
]
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <span class="title">Filters</span>
      <button class="clear-btn" @click="clearAll">Clear all</button>
    </div>

    <div class="section">
      <label class="label">Search</label>
      <div class="search-wrap">
        <Search :size="16" class="search-icon" />
        <input
          ref="searchInput"
          type="text"
          :value="modelValue.q"
          placeholder="Job title, company, skills..."
          @input="update('q', $event.target.value)"
        />
      </div>
    </div>

    <div class="section">
      <div class="section-heading">Job Type</div>
      <label
        v-for="t in jobTypes"
        :key="t.value"
        class="checkbox-label"
      >
        <input
          type="checkbox"
          :checked="modelValue.type === t.value"
          @change="update('type', modelValue.type === t.value ? '' : t.value)"
        />
        {{ t.label }}
      </label>
    </div>

    <div class="section">
      <div class="section-heading">Location</div>
      <input
        type="text"
        :value="modelValue.location"
        placeholder="e.g. Remote, London"
        @input="update('location', $event.target.value)"
      />
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 280px;
  position: sticky;
  top: 88px;
  align-self: start;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.title { font-size: 16px; font-weight: 600; }

.clear-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: var(--color-primary);
  padding: 0;
  font-family: var(--font-family);
}

.clear-btn:hover { text-decoration: underline; }

.section { margin-bottom: 24px; }

.label { display: block; font-size: 14px; font-weight: 500; margin-bottom: 8px; }

.search-wrap { position: relative; }

.search-wrap input { padding-left: 36px; }

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  pointer-events: none;
}

.section-heading {
  font-size: 13px;
  text-transform: uppercase;
  color: var(--color-text-muted);
  letter-spacing: 0.05em;
  margin-bottom: 10px;
  font-weight: 500;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  padding: 6px 0;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--color-primary);
  cursor: pointer;
  flex-shrink: 0;
}
</style>
