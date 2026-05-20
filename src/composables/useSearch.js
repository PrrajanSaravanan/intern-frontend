import { ref, watch } from 'vue'
import { useJobsStore } from '../stores/jobs'

export function useSearch() {
  const store = useJobsStore()
  const query = ref('')
  let timer = null

  watch(query, (val) => {
    clearTimeout(timer)
    timer = setTimeout(() => store.setFilter('q', val), 350)
  })

  return { query }
}
