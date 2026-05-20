<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useJobsStore } from '../stores/jobs'
import FilterSidebar from '../components/FilterSidebar.vue'
import JobCard from '../components/JobCard.vue'
import SkeletonCard from '../components/SkeletonCard.vue'
import EmptyState from '../components/EmptyState.vue'

const store = useJobsStore()
const sidebarRef = ref(null)

// Sidebar v-model — changes call setFilter which triggers a fetch
const filtersProxy = {
  get q() { return store.filters.q },
  get type() { return store.filters.type },
  get location() { return store.filters.location },
  get page() { return store.filters.page },
  get limit() { return store.filters.limit },
}

function onFiltersUpdate(newVal) {
  if (newVal.q !== store.filters.q) store.setFilter('q', newVal.q)
  if (newVal.type !== store.filters.type) store.setFilter('type', newVal.type)
  if (newVal.location !== store.filters.location) store.setFilter('location', newVal.location)
}

// Computed object to pass as modelValue to FilterSidebar (reactive reads from store)
import { computed } from 'vue'
const sidebarFilters = computed(() => ({
  q: store.filters.q,
  type: store.filters.type,
  location: store.filters.location,
  page: store.filters.page,
  limit: store.filters.limit,
}))

onMounted(() => {
  store.filters.limit = 10
  store.fetchJobs()
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => document.removeEventListener('keydown', handleKeydown))

function handleKeydown(e) {
  if (e.key === '/' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
    e.preventDefault()
    sidebarRef.value?.focusSearch()
  }
}

function prev() { store.setPage(store.filters.page - 1) }
function next() { store.setPage(store.filters.page + 1) }

function clearFilters() { store.resetFilters() }
</script>

<template>
  <div class="layout page-container">
    <FilterSidebar ref="sidebarRef" :modelValue="sidebarFilters" @update:modelValue="onFiltersUpdate" />

    <main class="main">
      <div class="top-bar">
        <h2>{{ store.totalJobs }} job{{ store.totalJobs !== 1 ? 's' : '' }} found</h2>
      </div>

      <div v-if="store.loading" class="jobs-grid fade-grid">
        <SkeletonCard v-for="n in 6" :key="n" />
      </div>

      <EmptyState
        v-else-if="!store.jobs.length"
        title="No jobs found"
        message="Try adjusting your search or filters."
        actionLabel="Clear filters"
        @action="clearFilters"
      />

      <div v-else class="jobs-grid">
        <JobCard v-for="job in store.jobs" :key="job._id" :job="job" />
      </div>

      <div v-if="store.totalPages > 1" class="pagination">
        <button class="btn-outlined" :disabled="store.filters.page <= 1" @click="prev">← Previous</button>
        <span class="page-info">Page {{ store.filters.page }} of {{ store.totalPages }}</span>
        <button class="btn-outlined" :disabled="store.filters.page >= store.totalPages" @click="next">Next →</button>
      </div>
    </main>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
  align-items: start;
}

.main { min-width: 0; }

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.top-bar h2 { font-size: 18px; font-weight: 600; margin: 0; }

.jobs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.fade-grid { opacity: 0.7; }

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
}

.page-info { font-size: 14px; color: var(--color-text-muted); }

@media (max-width: 768px) {
  .layout { grid-template-columns: 1fr; }
}
</style>
