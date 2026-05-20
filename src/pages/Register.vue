<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Eye, EyeOff, User, Building } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import LoadingSpinner from '../components/LoadingSpinner.vue'

const auth = useAuthStore()
const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const role = ref('seeker')
const company = ref('')
const showPassword = ref(false)
const confirmError = ref('')

onMounted(() => auth.clearError())

const passwordStrength = computed(() => {
  const p = password.value
  if (!p) return 0
  let score = 0
  if (p.length >= 8) score++
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++
  if (/[0-9]/.test(p) || /[^a-zA-Z0-9]/.test(p)) score++
  return score
})

const strengthLabel = computed(() => ['', 'Weak', 'Fair', 'Strong'][passwordStrength.value])
const strengthClass = computed(() => ['', 'weak', 'fair', 'strong'][passwordStrength.value])

function onInput() { auth.clearError(); confirmError.value = '' }

async function submit() {
  if (password.value !== confirmPassword.value) {
    confirmError.value = 'Passwords do not match.'
    return
  }

  const payload = { name: name.value, email: email.value, password: password.value, role: role.value }
  if (role.value === 'employer') payload.company = company.value

  try {
    await auth.register(payload)
    router.push('/dashboard')
  } catch {
    // error set in store
  }
}
</script>

<template>
  <div class="page">
    <div class="card">
      <h1>Create your account</h1>
      <p class="sub">Join DevHire today</p>

      <div v-if="auth.error" class="error-banner">{{ auth.error }}</div>

      <form @submit.prevent="submit">
        <div class="field">
          <label>Full Name</label>
          <input v-model="name" type="text" required placeholder="Jane Smith" @input="onInput" />
        </div>

        <div class="field">
          <label>Email</label>
          <input v-model="email" type="email" required placeholder="you@company.com" @input="onInput" />
        </div>

        <div class="field">
          <label>Password</label>
          <div class="password-wrap">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              minlength="6"
              placeholder="Min. 6 characters"
              @input="onInput"
            />
            <button type="button" class="eye-btn" @click="showPassword = !showPassword">
              <EyeOff v-if="showPassword" :size="16" />
              <Eye v-else :size="16" />
            </button>
          </div>
          <div v-if="password" class="strength-meter">
            <div class="bars">
              <div class="bar" :class="{ filled: passwordStrength >= 1, [strengthClass]: passwordStrength >= 1 }" />
              <div class="bar" :class="{ filled: passwordStrength >= 2, [strengthClass]: passwordStrength >= 2 }" />
              <div class="bar" :class="{ filled: passwordStrength >= 3, [strengthClass]: passwordStrength >= 3 }" />
            </div>
            <span class="strength-label" :class="strengthClass">{{ strengthLabel }}</span>
          </div>
        </div>

        <div class="field">
          <label>Confirm Password</label>
          <input
            v-model="confirmPassword"
            type="password"
            required
            placeholder="Repeat your password"
            @input="onInput"
          />
          <p v-if="confirmError" class="field-error">{{ confirmError }}</p>
        </div>

        <div class="field">
          <label>I am a...</label>
          <div class="role-btns">
            <button
              type="button"
              class="role-btn"
              :class="{ selected: role === 'seeker' }"
              @click="role = 'seeker'"
            >
              <User :size="16" />
              Job Seeker
            </button>
            <button
              type="button"
              class="role-btn"
              :class="{ selected: role === 'employer' }"
              @click="role = 'employer'"
            >
              <Building :size="16" />
              Employer
            </button>
          </div>
        </div>

        <div class="company-field" :class="{ visible: role === 'employer' }">
          <div class="field">
            <label>Company Name</label>
            <input
              v-model="company"
              type="text"
              :required="role === 'employer'"
              placeholder="Acme Corp"
            />
          </div>
        </div>

        <button type="submit" class="btn-primary submit-btn" :disabled="auth.loading">
          <LoadingSpinner v-if="auth.loading" :size="16" color="white" />
          <span v-else>Create Account</span>
        </button>
      </form>

      <p class="footer-text">
        Already have an account?
        <RouterLink to="/login">Sign in →</RouterLink>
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

.strength-meter { display: flex; align-items: center; gap: 8px; margin-top: 6px; }

.bars { display: flex; gap: 4px; flex: 1; }

.bar { height: 4px; flex: 1; border-radius: 2px; background: var(--color-border); transition: background var(--transition); }

.bar.filled.weak { background: #EF4444; }
.bar.filled.fair { background: #F59E0B; }
.bar.filled.strong { background: var(--color-primary); }

.strength-label { font-size: 12px; font-weight: 500; }
.strength-label.weak { color: #EF4444; }
.strength-label.fair { color: #F59E0B; }
.strength-label.strong { color: var(--color-primary); }

.field-error { font-size: 13px; color: var(--color-rejected-text); margin: 2px 0 0; }

.role-btns { display: flex; gap: 10px; }

.role-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-btn);
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-secondary);
  font-family: var(--font-family);
  transition: all var(--transition);
}

.role-btn.selected {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}

.role-btn:not(.selected):hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.company-field {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.company-field.visible { max-height: 80px; }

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
