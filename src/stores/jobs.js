import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import api from '../services/api'

export const useJobsStore = defineStore('jobs', () => {
  const jobs = ref([])
  const currentJob = ref(null)
  const myJobs = ref([])
  const loading = ref(false)
  const error = ref(null)
  const filters = reactive({ q: '', type: '', location: '', page: 1, limit: 10 })
  const totalPages = ref(1)
  const totalJobs = ref(0)

  async function fetchJobs() {
    loading.value = true
    error.value = null
    try {
      const params = {}
      if (filters.q) params.q = filters.q
      if (filters.type) params.type = filters.type
      if (filters.location) params.location = filters.location
      params.page = filters.page
      params.limit = filters.limit

      const { data } = await api.get('/jobs', { params })
      jobs.value = data.jobs
      totalJobs.value = data.total
      totalPages.value = data.pages
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to load jobs.'
    } finally {
      loading.value = false
    }
  }

  async function fetchJob(id) {
    loading.value = true
    error.value = null
    currentJob.value = null
    try {
      const { data } = await api.get(`/jobs/${id}`)
      currentJob.value = data.job
    } catch (err) {
      error.value = err.response?.data?.message || 'Job not found.'
    } finally {
      loading.value = false
    }
  }

  async function fetchMyJobs() {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.get('/jobs/employer/me')
      myJobs.value = data.jobs
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to load your listings.'
    } finally {
      loading.value = false
    }
  }

  async function createJob(jobData) {
    const { data } = await api.post('/jobs', jobData)
    return data.job
  }

  async function updateJob(id, jobData) {
    const { data } = await api.put(`/jobs/${id}`, jobData)
    return data.job
  }

  async function deleteJob(id) {
    await api.delete(`/jobs/${id}`)
    myJobs.value = myJobs.value.filter((j) => j._id !== id)
  }

  function setFilter(key, val) {
    filters[key] = val
    filters.page = 1
    fetchJobs()
  }

  function setPage(page) {
    filters.page = page
    fetchJobs()
  }

  function resetFilters() {
    filters.q = ''
    filters.type = ''
    filters.location = ''
    filters.page = 1
    fetchJobs()
  }

  return {
    jobs, currentJob, myJobs, loading, error, filters, totalPages, totalJobs,
    fetchJobs, fetchJob, fetchMyJobs, createJob, updateJob, deleteJob,
    setFilter, setPage, resetFilters,
  }
})
