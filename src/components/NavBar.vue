<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Code, ChevronDown, Menu, X } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const dropdownOpen = ref(false)
const mobileOpen = ref(false)
const dropdownRef = ref(null)

function toggleDropdown() { dropdownOpen.value = !dropdownOpen.value }

function closeDropdown(e) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    dropdownOpen.value = false
  }
}

function logout() {
  dropdownOpen.value = false
  mobileOpen.value = false
  auth.logout()
}

function closeMobile() { mobileOpen.value = false }

onMounted(() => document.addEventListener('click', closeDropdown))
onUnmounted(() => document.removeEventListener('click', closeDropdown))

router.afterEach(() => {
  dropdownOpen.value = false
  mobileOpen.value = false
})
</script>

<template>
  <header class="navbar">
    <div class="inner">
      <RouterLink to="/" class="brand">
        <Code :size="22" />
        <span>DevHire</span>
      </RouterLink>

      <nav class="desktop-nav">
        <RouterLink to="/jobs" active-class="active">Jobs</RouterLink>
        <template v-if="auth.isEmployer">
          <RouterLink to="/jobs/new" active-class="active">Post a Job</RouterLink>
          <RouterLink to="/dashboard" active-class="active">Dashboard</RouterLink>
        </template>
        <template v-else-if="auth.isSeeker">
          <RouterLink to="/dashboard" active-class="active">Dashboard</RouterLink>
        </template>
      </nav>

      <div class="right-section">
        <!-- Guest -->
        <template v-if="!auth.isAuthenticated">
          <RouterLink to="/login" class="btn-outlined btn-sm">Login</RouterLink>
          <RouterLink to="/register" class="btn-primary btn-sm">Register</RouterLink>
        </template>

        <!-- Authenticated -->
        <template v-else>
          <div class="user-menu" ref="dropdownRef">
            <button class="user-trigger" @click.stop="toggleDropdown">
              <div class="avatar">{{ auth.userInitials }}</div>
              <span class="user-name">{{ auth.user?.name }}</span>
              <ChevronDown :size="16" class="chevron" :class="{ rotated: dropdownOpen }" />
            </button>

            <div v-if="dropdownOpen" class="dropdown">
              <span class="role-badge">{{ auth.user?.role }}</span>
              <RouterLink to="/dashboard" class="dropdown-link">Dashboard</RouterLink>
              <button class="dropdown-logout" @click="logout">Logout</button>
            </div>
          </div>
        </template>

        <!-- Mobile hamburger -->
        <button class="hamburger" @click.stop="mobileOpen = !mobileOpen">
          <X v-if="mobileOpen" :size="22" />
          <Menu v-else :size="22" />
        </button>
      </div>
    </div>

    <!-- Mobile menu -->
    <div v-if="mobileOpen" class="mobile-menu">
      <RouterLink to="/jobs" @click="closeMobile">Jobs</RouterLink>
      <template v-if="auth.isEmployer">
        <RouterLink to="/jobs/new" @click="closeMobile">Post a Job</RouterLink>
        <RouterLink to="/dashboard" @click="closeMobile">Dashboard</RouterLink>
      </template>
      <template v-else-if="auth.isSeeker">
        <RouterLink to="/dashboard" @click="closeMobile">Dashboard</RouterLink>
      </template>

      <div class="mobile-divider" />

      <template v-if="!auth.isAuthenticated">
        <RouterLink to="/login" class="btn-outlined" @click="closeMobile">Login</RouterLink>
        <RouterLink to="/register" class="btn-primary" @click="closeMobile">Register</RouterLink>
      </template>
      <template v-else>
        <span class="mobile-user">{{ auth.user?.name }} <em>({{ auth.user?.role }})</em></span>
        <button class="btn-danger" @click="logout">Logout</button>
      </template>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--color-bg-card);
  border-bottom: 1px solid var(--color-border);
}

.inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 700;
  color: var(--color-primary);
  text-decoration: none;
  flex-shrink: 0;
}

.brand:hover { text-decoration: none; }

.desktop-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.desktop-nav a {
  font-size: 14px;
  color: var(--color-text-secondary);
  padding: 8px 12px;
  border-radius: 6px;
  text-decoration: none;
  transition: color var(--transition), background var(--transition);
}

.desktop-nav a:hover {
  color: var(--color-primary);
  background: var(--color-primary-light);
}

.desktop-nav a.active {
  color: var(--color-primary);
  background: var(--color-primary-light);
}

.right-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-sm { padding: 8px 16px !important; font-size: 14px; }

.btn-primary, .btn-outlined {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
}

.user-menu { position: relative; }

.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  font-family: var(--font-family);
  transition: background var(--transition);
}

.user-trigger:hover { background: var(--color-primary-light); }

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-name { font-size: 14px; font-weight: 500; color: var(--color-text-primary); }

.chevron {
  color: var(--color-text-secondary);
  transition: transform var(--transition);
}

.chevron.rotated { transform: rotate(180deg); }

.dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 8px;
  min-width: 180px;
  box-shadow: var(--shadow-card-hover);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.role-badge {
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  text-transform: capitalize;
  align-self: flex-start;
  margin-bottom: 4px;
}

.dropdown-link {
  font-size: 14px;
  color: var(--color-text-primary);
  padding: 8px 10px;
  border-radius: 6px;
  text-decoration: none;
  display: block;
  transition: background var(--transition);
}

.dropdown-link:hover { background: #F3F4F6; text-decoration: none; }

.dropdown-logout {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: var(--color-rejected-text);
  padding: 8px 10px;
  border-radius: 6px;
  text-align: left;
  width: 100%;
  font-family: var(--font-family);
  transition: background var(--transition);
}

.dropdown-logout:hover { background: var(--color-rejected-bg); }

.hamburger {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: var(--color-text-primary);
}

.mobile-menu {
  display: none;
  flex-direction: column;
  gap: 4px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-border);
  background: var(--color-bg-card);
}

.mobile-menu a {
  font-size: 15px;
  color: var(--color-text-primary);
  padding: 10px 0;
  text-decoration: none;
  border-bottom: 1px solid var(--color-border);
}

.mobile-divider { height: 8px; }

.mobile-user {
  font-size: 14px;
  color: var(--color-text-secondary);
  padding: 8px 0;
}

.mobile-user em { font-style: normal; font-weight: 400; }

@media (max-width: 768px) {
  .desktop-nav { display: none; }
  .right-section .btn-outlined,
  .right-section .btn-primary,
  .user-menu { display: none; }
  .hamburger { display: flex; }
  .mobile-menu { display: flex; }
}
</style>
