<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useJobsStore } from '../stores/jobs'
import { useAuthStore } from '../stores/auth'
import { useFlash } from '../composables/useFlash'
import SkillTag from '../components/SkillTag.vue'
import JobCard from '../components/JobCard.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'

const router = useRouter()
const jobs = useJobsStore()
const auth = useAuthStore()
const flash = useFlash()

onMounted(() => {
  if (!auth.isAuthenticated) { router.push('/login'); return }
  if (!auth.isEmployer) { router.push('/dashboard'); return }
})

const title = ref('')
const location = ref('')
const type = ref('')
const description = ref('')
const salaryMin = ref('')
const salaryMax = ref('')
const skills = ref([])
const skillInput = ref('')
const loading = ref(false)
const errors = ref({})

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship']

function addSkill() {
  const s = skillInput.value.trim().replace(/,$/, '').trim()
  if (s && !skills.value.includes(s) && skills.value.length < 10) {
    skills.value.push(s)
  }
  skillInput.value = ''
}

function onSkillKey(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault()
    addSkill()
  }
}

function removeSkill(s) {
  skills.value = skills.value.filter((x) => x !== s)
}

function validate() {
  const e = {}
  if (!title.value.trim()) e.title = 'Job title is required.'
  if (!location.value.trim()) e.location = 'Location is required.'
  if (!type.value) e.type = 'Job type is required.'
  if (!description.value.trim()) e.description = 'Description is required.'
  if (!skills.value.length) e.skills = 'At least one skill is required.'
  errors.value = e
  return !Object.keys(e).length
}

async function submit() {
  if (!validate()) return
  loading.value = true
  try {
    const payload = {
      title: title.value.trim(),
      company: auth.user.company || auth.user.name,
      location: location.value.trim(),
      type: type.value,
      description: description.value.trim(),
    }
    if (salaryMin.value) payload.salaryMin = Number(salaryMin.value)
    if (salaryMax.value) payload.salaryMax = Number(salaryMax.value)
    if (skills.value.length) payload.skills = skills.value

    await jobs.createJob(payload)
    flash.success('Your job has been posted!')
    router.push('/dashboard')
  } catch (e) {
    flash.error(e.response?.data?.message || 'Failed to post job.')
  } finally {
    loading.value = false
  }
}

const previewJob = computed(() => ({
  _id: 'preview',
  title: title.value || 'Job Title',
  company: auth.user?.company || auth.user?.name || 'Your Company',
  location: location.value || 'Location',
  type: type.value || 'full-time',
  description: description.value || 'Job description will appear here...',
  skills: skills.value,
  salaryMin: salaryMin.value ? Number(salaryMin.value) : null,
  salaryMax: salaryMax.value ? Number(salaryMax.value) : null,
  createdAt: new Date().toISOString(),
}))
</script>

<template>
  <div class="page-container">
    <div class="header">
      <h1>Post a New Job</h1>
      <p>Fill in the details below to reach thousands of developers.</p>
    </div>

    <div class="layout">
      <form class="form" @submit.prevent="submit">
        <div class="field">
          <label>Job Title *</label>
          <input v-model="title" type="text" placeholder="e.g. Senior Frontend Developer" required />
          <p v-if="errors.title" class="field-error">{{ errors.title }}</p>
        </div>

        <div class="field">
          <label>Location *</label>
          <input v-model="location" type="text" placeholder="e.g. Remote, New York, London" required />
          <p v-if="errors.location" class="field-error">{{ errors.location }}</p>
        </div>

        <div class="field">
          <label>Job Type *</label>
          <select v-model="type" required>
            <option value="" disabled>Select job type</option>
            <option v-for="t in JOB_TYPES" :key="t" :value="t">
              {{ t.charAt(0).toUpperCase() + t.slice(1) }}
            </option>
          </select>
          <p v-if="errors.type" class="field-error">{{ errors.type }}</p>
        </div>

        <div class="field">
          <label>Salary Range <span class="optional">(optional)</span></label>
          <div class="salary-row">
            <input v-model="salaryMin" type="number" placeholder="e.g. 80000" min="0" />
            <span class="salary-sep">–</span>
            <input v-model="salaryMax" type="number" placeholder="e.g. 120000" min="0" />
          </div>
        </div>

        <div class="field">
          <label>Description *</label>
          <textarea
            v-model="description"
            rows="8"
            placeholder="Describe the role, responsibilities, requirements..."
            style="min-height: 200px; resize: vertical"
            required
          />
          <p v-if="errors.description" class="field-error">{{ errors.description }}</p>
        </div>

        <div class="field">
          <label>Skills Required * <span class="skill-count">{{ skills.length }}/10</span></label>
          <input
            v-model="skillInput"
            type="text"
            placeholder="Type a skill and press Enter"
            @keydown="onSkillKey"
          />
          <div v-if="skills.length" class="skills-wrap">
            <SkillTag
              v-for="skill in skills"
              :key="skill"
              :skill="skill"
              :removable="true"
              @remove="removeSkill(skill)"
            />
          </div>
          <p v-if="errors.skills" class="field-error">{{ errors.skills }}</p>
        </div>

        <div class="submit-row">
          <button type="submit" class="btn-primary publish-btn" :disabled="loading">
            <LoadingSpinner v-if="loading" :size="16" color="white" />
            <span v-else>Publish Job</span>
          </button>
        </div>
      </form>

      <div class="preview">
        <span class="preview-label">Live Preview</span>
        <JobCard :job="previewJob" />
        <p class="preview-hint">Preview updates as you type</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header { margin-bottom: 32px; }
.header h1 { font-size: 28px; font-weight: 700; margin: 0 0 4px; }
.header p { font-size: 14px; color: var(--color-text-secondary); margin: 0; }

.layout {
  display: grid;
  grid-template-columns: 55% 1fr;
  gap: 40px;
  align-items: start;
}

.field { margin-bottom: 20px; }
.field label { display: block; font-size: 14px; font-weight: 500; margin-bottom: 6px; }
.optional, .skill-count { font-weight: 400; color: var(--color-text-muted); font-size: 12px; }

.salary-row { display: flex; gap: 10px; align-items: center; }
.salary-sep { font-size: 16px; color: var(--color-text-muted); flex-shrink: 0; }

.skills-wrap { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }

.field-error { font-size: 13px; color: var(--color-rejected-text); margin: 4px 0 0; }

.submit-row { display: flex; justify-content: flex-end; }

.publish-btn {
  padding: 12px 28px;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.preview-label {
  display: block;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
  margin-bottom: 12px;
}

.preview-hint {
  font-size: 12px;
  color: var(--color-text-muted);
  margin: 8px 0 0;
  text-align: center;
}

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .preview { order: -1; }
}
</style>
