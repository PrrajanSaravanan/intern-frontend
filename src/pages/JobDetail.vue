<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { MapPin, Briefcase, DollarSign, Calendar, CheckCircle, Link } from 'lucide-vue-next'
import { useJobsStore } from '../stores/jobs'
import { useAuthStore } from '../stores/auth'
import { useFlash } from '../composables/useFlash'
import { formatSalary, formatDate, getCompanyColor } from '../utils/helpers'
import SkillTag from '../components/SkillTag.vue'
import ApplyModal from '../components/ApplyModal.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import EmptyState from '../components/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const jobs = useJobsStore()
const auth = useAuthStore()
const flash = useFlash()

const showModal = ref(false)
const hasApplied = ref(false)
const showConfirm = ref(false)
const copyLabel = ref('Copy link')
const deleteLoading = ref(false)

// Watch route params so navigating between job IDs always fetches fresh data
watch(
  () => route.params.id,
  (id) => { if (id) { hasApplied.value = false; jobs.fetchJob(id) } },
  { immediate: true }
)

const job = computed(() => jobs.currentJob)

const isOwner = computed(() => {
  if (!job.value || !auth.user) return false
  const createdBy = job.value.createdBy
  const uid = auth.user.id || auth.user._id
  if (typeof createdBy === 'string') return createdBy === uid
  return createdBy?._id === uid || createdBy?.id === uid
})

function onApplied() {
  hasApplied.value = true
  showModal.value = false
  flash.success('Application submitted! Good luck.')
}

async function confirmDelete() {
  deleteLoading.value = true
  try {
    await jobs.deleteJob(job.value._id)
    flash.success('Job listing deleted.')
    router.push('/dashboard')
  } catch (e) {
    flash.error(e.response?.data?.message || 'Failed to delete listing.')
  } finally {
    deleteLoading.value = false
    showConfirm.value = false
  }
}

function copyLink() {
  navigator.clipboard.writeText(window.location.href)
  copyLabel.value = 'Copied!'
  setTimeout(() => { copyLabel.value = 'Copy link' }, 2000)
}

function initials(name) {
  if (!name) return '?'
  const words = name.trim().split(/\s+/)
  return words.length === 1
    ? words[0][0].toUpperCase()
    : (words[0][0] + words[words.length - 1][0]).toUpperCase()
}
</script>

<template>
  <div>
    <div v-if="jobs.loading" class="loading-wrap">
      <LoadingSpinner :size="40" />
    </div>

    <EmptyState
      v-else-if="jobs.error || !job"
      title="Job not found"
      message="This listing may have been removed."
      actionLabel="Browse Jobs"
      actionTo="/jobs"
    />

    <div v-else class="page-container">
      <nav class="breadcrumb">
        <RouterLink to="/jobs">Jobs</RouterLink>
        <span class="sep">/</span>
        <span class="crumb">{{ job.title }}</span>
      </nav>

      <div class="layout">
        <!-- Left -->
        <div class="left-col">
          <div class="company-row">
            <div
              class="company-avatar"
              :style="{ background: getCompanyColor(job.company).bg, color: getCompanyColor(job.company).text }"
            >
              {{ initials(job.company) }}
            </div>
            <div>
              <span class="company-name">{{ job.company }}</span>
              <span class="location-text">{{ job.location }}</span>
            </div>
          </div>

          <h1>{{ job.title }}</h1>

          <div class="meta-row">
            <span class="meta-item">
              <MapPin :size="16" />{{ job.location }}
            </span>
            <span class="meta-item">
              <Briefcase :size="16" />{{ job.type }}
            </span>
            <span class="meta-item">
              <DollarSign :size="16" />{{ formatSalary(job.salaryMin, job.salaryMax) }}
            </span>
            <span class="meta-item">
              <Calendar :size="16" />Posted {{ formatDate(job.createdAt) }}
            </span>
          </div>

          <div class="section-card">
            <h3>About this role</h3>
            <p class="description">{{ job.description }}</p>
          </div>

          <div v-if="job.skills && job.skills.length" class="section-card">
            <h3>Skills Required</h3>
            <div class="skills-wrap">
              <SkillTag v-for="skill in job.skills" :key="skill" :skill="skill" />
            </div>
          </div>
        </div>

        <!-- Right sidebar -->
        <aside class="sidebar">
          <div class="sidebar-card">
            <div class="sidebar-company">
              <div
                class="company-avatar sm"
                :style="{ background: getCompanyColor(job.company).bg, color: getCompanyColor(job.company).text }"
              >
                {{ initials(job.company) }}
              </div>
              <div>
                <span class="company-name-sm">{{ job.company }}</span>
                <span class="location-sm">{{ job.location }}</span>
              </div>
            </div>
            <hr class="divider" />

            <!-- Seeker: not applied -->
            <template v-if="auth.isSeeker && !hasApplied">
              <button class="btn-primary apply-btn" @click="showModal = true">Apply Now</button>
            </template>

            <!-- Seeker: already applied -->
            <template v-else-if="auth.isSeeker && hasApplied">
              <div class="applied-banner">
                <CheckCircle :size="18" />
                <span>You've applied for this role</span>
              </div>
              <RouterLink to="/dashboard" class="applied-link">View your applications →</RouterLink>
            </template>

            <!-- Employer: owner -->
            <template v-else-if="auth.isEmployer && isOwner">
              <RouterLink :to="`/jobs/${job._id}/edit`" class="btn-outlined edit-btn">Edit Listing</RouterLink>
              <button class="btn-danger delete-btn" @click="showConfirm = true">Delete Listing</button>
            </template>

            <!-- Employer: not owner -->
            <template v-else-if="auth.isEmployer && !isOwner">
              <p class="muted-note">This listing is posted by another employer.</p>
            </template>

            <!-- Guest -->
            <template v-else>
              <RouterLink :to="`/login?redirect=/jobs/${job._id}`" class="btn-primary apply-btn">
                Login to Apply
              </RouterLink>
              <p class="footer-note">
                New here? <RouterLink :to="`/register`">Create an account →</RouterLink>
              </p>
            </template>
          </div>

          <div class="share-section">
            <span class="share-label">Share this job</span>
            <button class="copy-btn" @click="copyLink">
              <Link :size="14" />{{ copyLabel }}
            </button>
          </div>
        </aside>
      </div>
    </div>

    <ApplyModal
      v-if="job"
      :job="job"
      v-model="showModal"
      @applied="onApplied"
    />

    <ConfirmDialog
      :open="showConfirm"
      title="Delete Listing"
      message="Are you sure you want to delete this job listing? This action cannot be undone."
      confirmLabel="Delete"
      :danger="true"
      @confirm="confirmDelete"
      @cancel="showConfirm = false"
    />
  </div>
</template>

<style scoped>
.loading-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 120px 24px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  margin-bottom: 24px;
  color: var(--color-text-muted);
}

.sep { color: var(--color-text-muted); }
.crumb { color: var(--color-text-muted); }

.layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 40px;
  align-items: start;
}

.company-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.company-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  flex-shrink: 0;
}

.company-avatar.sm { width: 40px; height: 40px; font-size: 14px; }

.company-name { display: block; font-size: 16px; font-weight: 500; }
.location-text { display: block; font-size: 14px; color: var(--color-text-muted); }

h1 { font-size: 32px; font-weight: 700; margin: 12px 0 16px; }

.meta-row {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.section-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 24px;
  margin-bottom: 24px;
}

.section-card h3 { font-size: 16px; font-weight: 600; margin: 0 0 16px; }

.description {
  white-space: pre-wrap;
  font-size: 15px;
  line-height: 1.7;
  color: var(--color-text-primary);
  margin: 0;
}

.skills-wrap { display: flex; flex-wrap: wrap; gap: 8px; }

.sidebar { position: sticky; top: 88px; }

.sidebar-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 24px;
}

.sidebar-company {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.company-name-sm { display: block; font-size: 15px; font-weight: 600; }
.location-sm { display: block; font-size: 13px; color: var(--color-text-muted); }

.divider { border: none; border-top: 1px solid var(--color-border); margin: 0 0 20px; }

.apply-btn {
  display: block;
  width: 100%;
  text-align: center;
  font-size: 15px;
  padding: 12px;
  text-decoration: none;
}

.edit-btn {
  display: block;
  width: 100%;
  text-align: center;
  text-decoration: none;
  margin-bottom: 8px;
}

.delete-btn { width: 100%; }

.applied-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--color-primary-light);
  color: var(--color-primary);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 10px;
}

.applied-link {
  display: block;
  text-align: center;
  font-size: 13px;
  margin-top: 8px;
}

.muted-note { font-size: 13px; color: var(--color-text-muted); text-align: center; margin: 0; }

.footer-note { font-size: 13px; text-align: center; color: var(--color-text-secondary); margin: 12px 0 0; }

.share-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding: 0 4px;
}

.share-label { font-size: 13px; color: var(--color-text-muted); }

.copy-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-btn);
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  font-family: var(--font-family);
  color: var(--color-text-secondary);
  transition: all var(--transition);
}

.copy-btn:hover { border-color: var(--color-primary); color: var(--color-primary); }

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: static; }
}
</style>
