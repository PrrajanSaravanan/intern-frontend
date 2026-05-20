import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/', component: () => import('../pages/Home.vue') },
  { path: '/login', component: () => import('../pages/Login.vue'), meta: { guestOnly: true } },
  { path: '/register', component: () => import('../pages/Register.vue'), meta: { guestOnly: true } },
  { path: '/jobs', component: () => import('../pages/Jobs.vue') },
  {
    path: '/jobs/new',
    component: () => import('../pages/PostJob.vue'),
    meta: { requiresAuth: true, requiresEmployer: true },
  },
  {
    path: '/jobs/:id/edit',
    component: () => import('../pages/EditJob.vue'),
    meta: { requiresAuth: true, requiresEmployer: true },
  },
  { path: '/jobs/:id', component: () => import('../pages/JobDetail.vue') },
  { path: '/dashboard', component: () => import('../pages/Dashboard.vue'), meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  if (to.meta.requiresEmployer && auth.isAuthenticated && !auth.isEmployer) {
    return next('/dashboard')
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return next('/dashboard')
  }

  next()
})

export default router
