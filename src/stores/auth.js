import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // Rehydrate from localStorage
  try {
    const storedUser = localStorage.getItem('devhire_user')
    const storedToken = localStorage.getItem('devhire_token')
    if (storedUser) user.value = JSON.parse(storedUser)
    if (storedToken) token.value = storedToken
  } catch {
    // ignore parse errors
  }

  const isAuthenticated = computed(() => !!token.value)
  const isEmployer = computed(() => user.value?.role === 'employer')
  const isSeeker = computed(() => user.value?.role === 'seeker')
  const userInitials = computed(() => {
    if (!user.value?.name) return '?'
    const words = user.value.name.trim().split(/\s+/)
    if (words.length === 1) return words[0][0].toUpperCase()
    return (words[0][0] + words[words.length - 1][0]).toUpperCase()
  })

  function persist(u, t) {
    user.value = u
    token.value = t
    localStorage.setItem('devhire_token', t)
    localStorage.setItem('devhire_user', JSON.stringify(u))
  }

  async function register(payload) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.post('/auth/register', payload)
      persist(data.user, data.token)
    } catch (err) {
      error.value = err.response?.data?.message || 'Registration failed. Please try again.'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function login(payload) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.post('/auth/login', payload)
      persist(data.user, data.token)
    } catch (err) {
      error.value = err.response?.data?.message || 'Login failed. Please check your credentials.'
      throw err
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('devhire_token')
    localStorage.removeItem('devhire_user')
    window.location.href = '/login'
  }

  async function fetchMe() {
    try {
      const { data } = await api.get('/auth/me')
      user.value = data.user
      localStorage.setItem('devhire_user', JSON.stringify(data.user))
    } catch {
      // token may be expired
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    user, token, loading, error,
    isAuthenticated, isEmployer, isSeeker, userInitials,
    register, login, logout, fetchMe, clearError,
  }
})
