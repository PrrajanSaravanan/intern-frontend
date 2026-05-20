<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Eye, EyeOff } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import LoadingSpinner from '../components/LoadingSpinner.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberMe = ref(false)

onMounted(() => auth.clearError())

function onInput() { auth.clearError() }

async function submit() {
  try {
    await auth.login({ email: email.value, password: password.value })
    const redirect = route.query.redirect || '/dashboard'
    router.push(redirect)
  } catch {
    // error set in store
  }
}
</script>

<template>
  <div class="page">
    <div class="card">
      <h1>Welcome back</h1>
      <p class="sub">Sign in to your account</p>

      <div v-if="auth.error" class="error-banner">{{ auth.error }}</div>

      <form @submit.prevent="submit">
        <div class="field">
          <label>Email</label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="you@company.com"
            @input="onInput"
          />
        </div>

        <div class="field">
          <label>Password</label>
          <div class="password-wrap">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              placeholder="••••••••"
              @input="onInput"
            />
            <button type="button" class="eye-btn" @click="showPassword = !showPassword">
              <EyeOff v-if="showPassword" :size="16" />
              <Eye v-else :size="16" />
            </button>
          </div>
        </div>

        <label class="remember">
          <input v-model="rememberMe" type="checkbox" />
          Remember me
        </label>

        <button type="submit" class="btn-primary submit-btn" :disabled="auth.loading">
          <LoadingSpinner v-if="auth.loading" :size="16" color="white" />
          <span v-else>Sign In</span>
        </button>
      </form>

      <p class="footer-text">
        Don't have an account?
        <RouterLink to="/register">Register →</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 80px 24px;
}

.card {
  max-width: 420px;
  width: 100%;
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 40px;
}

h1 { font-size: 28px; font-weight: 700; margin: 0 0 4px; }

.sub { font-size: 14px; color: var(--color-text-secondary); margin: 0 0 28px; }

.error-banner {
  background: var(--color-rejected-bg);
  color: var(--color-rejected-text);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 20px;
}

form { display: flex; flex-direction: column; gap: 16px; }

.field { display: flex; flex-direction: column; gap: 6px; }

.field label { font-size: 14px; font-weight: 500; }

.password-wrap { position: relative; }

.password-wrap input { padding-right: 40px; }

.eye-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  padding: 0;
}

.eye-btn:hover { color: var(--color-text-primary); }

.remember {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
}

.remember input { width: auto; accent-color: var(--color-primary); }

.submit-btn {
  width: 100%;
  padding: 12px;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}

.footer-text {
  text-align: center;
  font-size: 14px;
  color: var(--color-text-secondary);
  margin: 20px 0 0;
}
</style>
