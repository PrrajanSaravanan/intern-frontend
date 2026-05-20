<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Briefcase, Inbox, PenLine, Trash2, Users, Download, CheckCircle, XCircle, Circle } from 'lucide-vue-next'
import { useJobsStore } from '../stores/jobs'
import { useAuthStore } from '../stores/auth'
import { useFlash } from '../composables/useFlash'
import { formatRelativeTime, formatDate, getCompanyColor } from '../utils/helpers'
import StatusBadge from '../components/StatusBadge.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import EmptyState from '../components/EmptyState.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import api from '../services/api'

const jobs = useJobsStore()
const auth = useAuthStore()
const flash = useFlash()

const applications = ref([])
const appLoading = ref(false)

const deleteTarget = ref(null)
const openAccordion = ref({})
const accordionData = ref({})
const accordionLoading = ref({})

onMounted(async () => {
  if (auth.isEmployer) {
    await jobs.fetchMyJobs()
  } else if (auth.isSeeker) {
    await fetchMyApplications()
  }
})

async function fetchMyApplications() {
  appLoading.value = true
  try {
    const { data } = await api.get('/applications/me')
    applications.value = data.applications
  } catch (e) {
    flash.error(e.response?.data?.message || 'Failed to load applications.')
  } finally {
    appLoading.value = false
  }
}

async function toggleAccordion(jobId) {
  if (openAccordion.value[jobId]) {
    openAccordion.value[jobId] = false
    return
  }
  openAccordion.value[jobId] = true
  if (!accordionData.value[jobId]) {
    accordionLoading.value[jobId] = true
    try {
      const { data } = await api.get(`/applications/jobs/${jobId}/applicants`)
      accordionData.value[jobId] = data.applications
    } catch (e) {
      flash.error(e.response?.data?.message || 'Failed to load applicants.')
      openAccordion.value[jobId] = false
    } finally {
      accordionLoading.value[jobId] = false
    }
  }
}

async function updateStatus(applicationId, jobId, newStatus) {
  try {
    await api.patch(`/applications/${applicationId}/status`, { status: newStatus })
    const list = accordionData.value[jobId]
    if (list) {
      const app = list.find((a) => a._id === applicationId)
      if (app) app.status = newStatus
    }
    flash.success('Status updated.')
  } catch (e) {
    flash.error(e.response?.data?.message || 'Failed to update status.')
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await jobs.deleteJob(deleteTarget.value)
    flash.success('Job listing deleted.')
  } catch (e) {
    flash.error(e.response?.data?.message || 'Failed to delete listing.')
  } finally {
    deleteTarget.value = null
  }
}

const totalApplicants = computed(() =>
  jobs.myJobs.reduce((sum, j) => sum + (j.applicationCount || 0), 0)
)

const activeListings = computed(() => jobs.myJobs.filter((j) => j.isActive).length)

const sortedApplications = computed(() => {
  const order = { shortlisted: 0, pending: 1, rejected: 2 }
  return [...applications.value].sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3))
})

const totalApplied = computed(() => applications.value.length)
const totalShortlisted = computed(() => applications.value.filter((a) => a.status === 'shortlisted').length)
const totalPending = computed(() => applications.value.filter((a) => a.status === 'pending').length)

function initials(name) {
  if (!name) return '?'
  const words = name.trim().split(/\s+/)
  return words.length === 1 ? words[0][0].toUpperCase() : (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

function resumeUrl(resumePath) {
  if (!resumePath) return null
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'
  const base = apiUrl.replace(/\/api\/?$/, '')
  return `${base}/${resumePath}`
}

function stepState(application, step) {
  if (step === 0) return 'done'
  if (step === 1) return application.status !== 'pending' ? 'done' : 'pending'
  if (step === 2) {
    if (application.status === 'shortlisted') return 'shortlisted'
    if (application.status === 'rejected') return 'rejected'
    return 'pending'
  }
  return 'pending'
}

function lineActive(application, afterStep) {
  if (afterStep === 0) return application.status !== 'pending'
  if (afterStep === 1) return application.status === 'shortlisted' || application.status === 'rejected'
  return false
}
</script>

<template>
  <div class="page-container">
    <!-- EMPLOYER -->
    <template v-if="auth.isEmployer">
      <div class="page-header">
        <h1>My Listings</h1>
        <RouterLink to="/jobs/new" class="btn-primary new-btn">Post New Job</RouterLink>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Total Listings</span>
          <span class="stat-value">{{ jobs.myJobs.length }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Active Listings</span>
          <span class="stat-value">{{ activeListings }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Total Applicants</span>
          <span class="stat-value">{{ totalApplicants > 0 ? totalApplicants : '—' }}</span>
        </div>
      </div>

      <div v-if="jobs.loading" class="loading-wrap">
        <LoadingSpinner :size="36" />
      </div>

      <EmptyState
        v-else-if="!jobs.myJobs.length"
        title="No listings yet"
        message="Post your first job to start finding candidates."
        actionLabel="Post a Job"
        actionTo="/jobs/new"
      />

      <div v-else class="table-card">
        <table>
          <thead>
            <tr>
              <th>Job Title</th>
              <th>Type</th>
              <th>Location</th>
              <th>Applicants</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="job in jobs.myJobs" :key="job._id">
              <tr class="job-row">
                <td>
                  <span class="job-title-cell">{{ job.title }}</span>
                  <span class="job-posted">Posted {{ formatRelativeTime(job.createdAt) }}</span>
                </td>
                <td>
                  <span class="type-pill">{{ job.type }}</span>
                </td>
                <td class="text-muted">{{ job.location }}</td>
                <td>
                  <span v-if="job.applicationCount" class="count-badge">{{ job.applicationCount }}</span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td>
                  <span class="status-pill" :class="job.isActive ? 'active' : 'inactive'">
                    {{ job.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <div class="action-btns">
                    <RouterLink :to="`/jobs/${job._id}/edit`" class="icon-btn" title="Edit">
                      <PenLine :size="16" />
                    </RouterLink>
                    <button class="icon-btn danger" title="Delete" @click="deleteTarget = job._id">
                      <Trash2 :size="16" />
                    </button>
                    <button class="icon-btn" title="View applicants" @click="toggleAccordion(job._id)">
                      <Users :size="16" />
                    </button>
                  </div>
                </td>
              </tr>

              <!-- Applicants accordion -->
              <tr v-if="openAccordion[job._id]" class="accordion-row">
                <td colspan="6">
                  <div class="accordion-panel">
                    <div v-if="accordionLoading[job._id]" class="accordion-loading">
                      <LoadingSpinner :size="24" />
                    </div>

                    <div v-else-if="!accordionData[job._id]?.length" class="accordion-empty">
                      No applicants yet.
                    </div>

                    <template v-else>
                      <div
                        v-for="(app, i) in accordionData[job._id]"
                        :key="app._id"
                        class="applicant-row"
                        :class="{ last: i === accordionData[job._id].length - 1 }"
                      >
                        <div class="applicant-left">
                          <div
                            class="app-avatar"
                            :style="{
                              background: getCompanyColor(app.applicant?.name).bg,
                              color: getCompanyColor(app.applicant?.name).text,
                            }"
                          >
                            {{ initials(app.applicant?.name) }}
                          </div>
                          <div>
                            <span class="app-name">{{ app.applicant?.name }}</span>
                            <span class="app-date">Applied {{ formatRelativeTime(app.createdAt) }}</span>
                          </div>
                        </div>
                        <div class="applicant-right">
                          <StatusBadge :status="app.status" />
                          <a
                            v-if="app.resume"
                            :href="resumeUrl(app.resume)"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="resume-link"
                          >
                            <Download :size="14" /> View Resume
                          </a>
                          <select
                            :value="app.status"
                            class="status-select"
                            @change="updateStatus(app._id, job._id, $event.target.value)"
                          >
                            <option value="pending">Pending</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                      </div>
                    </template>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </template>

    <!-- SEEKER -->
    <template v-else-if="auth.isSeeker">
      <div class="page-header">
        <h1>My Applications</h1>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Total Applied</span>
          <span class="stat-value">{{ totalApplied }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Shortlisted</span>
          <span class="stat-value" style="color: var(--color-primary)">{{ totalShortlisted }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Pending</span>
          <span class="stat-value" style="color: #92400E">{{ totalPending }}</span>
        </div>
      </div>

      <div v-if="appLoading" class="loading-wrap">
        <LoadingSpinner :size="36" />
      </div>

      <EmptyState
        v-else-if="!applications.length"
        title="No applications yet"
        message="Start applying to jobs to track your progress here."
        actionLabel="Browse Jobs"
        actionTo="/jobs"
      />

      <div v-else class="app-list">
        <div
          v-for="app in sortedApplications"
          :key="app._id"
          class="app-card"
          :class="{ dimmed: app.status === 'rejected' }"
        >
          <div class="app-top">
            <div class="app-company-row">
              <div
                class="app-avatar lg"
                :style="{
                  background: getCompanyColor(app.job?.company).bg,
                  color: getCompanyColor(app.job?.company).text,
                }"
              >
                {{ initials(app.job?.company) }}
              </div>
              <div class="app-info">
                <span class="app-job-title">{{ app.job?.title }}</span>
                <span class="app-company-loc">{{ app.job?.company }} · {{ app.job?.location }}</span>
              </div>
            </div>
            <div class="app-meta">
              <StatusBadge :status="app.status" />
              <span class="app-date-text">Applied {{ formatDate(app.createdAt) }}</span>
            </div>
          </div>

          <!-- Progress tracker -->
          <div class="progress-tracker">
            <div
              v-for="(step, idx) in ['Applied', 'Under Review', 'Decision']"
              :key="step"
              class="progress-step-group"
            >
              <div class="step-circle-row">
                <div class="step-item">
                  <div class="step-circle" :class="stepState(app, idx)">
                    <CheckCircle v-if="stepState(app, idx) === 'done' || stepState(app, idx) === 'shortlisted'" :size="14" />
                    <XCircle v-else-if="stepState(app, idx) === 'rejected'" :size="14" />
                    <Circle v-else :size="14" />
                  </div>
                  <span class="step-label">{{ step }}</span>
                </div>
                <div
                  v-if="idx < 2"
                  class="step-line"
                  :class="{ active: lineActive(app, idx) }"
                />
              </div>
            </div>
          </div>

          <div class="app-bottom">
            <RouterLink :to="`/jobs/${app.job?._id}`" class="view-job-link">View Job →</RouterLink>
          </div>
        </div>
      </div>
    </template>

    <ConfirmDialog
      :open="!!deleteTarget"
      title="Delete Listing"
      message="Are you sure you want to delete this job listing? This cannot be undone."
      confirmLabel="Delete"
      :danger="true"
      @confirm="confirmDelete"
      @cancel="deleteTarget = null"
    />
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.page-header h1 { font-size: 28px; font-weight: 700; margin: 0; }

.new-btn { text-decoration: none; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 28px;
}

.stat-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-label { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-text-muted); font-weight: 500; }

.stat-value { font-size: 28px; font-weight: 700; color: var(--color-primary); }

.loading-wrap { display: flex; justify-content: center; padding: 60px; }

.table-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  overflow: hidden;
}

table { width: 100%; border-collapse: collapse; }

thead tr { background: #F9FAFB; }

th {
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
  font-weight: 500;
}

.job-row td { padding: 16px; border-top: 1px solid var(--color-border); vertical-align: top; }

.job-title-cell { display: block; font-size: 15px; font-weight: 500; }
.job-posted { display: block; font-size: 12px; color: var(--color-text-muted); margin-top: 2px; }

.type-pill {
  background: #F3F4F6;
  color: var(--color-text-secondary);
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
}

.text-muted { font-size: 14px; color: var(--color-text-muted); }

.count-badge {
  background: var(--color-primary-light);
  color: var(--color-primary);
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
}

.status-pill {
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
}

.status-pill.active { background: var(--color-shortlisted-bg); color: var(--color-shortlisted-text); }
.status-pill.inactive { background: #F3F4F6; color: var(--color-text-secondary); }

.action-btns { display: flex; gap: 4px; }

.icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-secondary);
  transition: background var(--transition);
  text-decoration: none;
}

.icon-btn:hover { background: #F3F4F6; }
.icon-btn.danger:hover { background: var(--color-rejected-bg); color: var(--color-rejected-text); }

.accordion-row td { padding: 0; }

.accordion-panel {
  background: #F9FAFB;
  padding: 16px;
  border-top: 1px dashed var(--color-border);
}

.accordion-loading { display: flex; justify-content: center; padding: 20px; }
.accordion-empty { font-size: 14px; color: var(--color-text-muted); text-align: center; padding: 16px; }

.applicant-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
  gap: 12px;
  flex-wrap: wrap;
}

.applicant-row.last { border-bottom: none; }

.applicant-left { display: flex; align-items: center; gap: 10px; }
.applicant-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.app-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.app-name { display: block; font-size: 14px; font-weight: 600; }
.app-date { display: block; font-size: 12px; color: var(--color-text-muted); }

.resume-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--color-primary);
  text-decoration: none;
}

.resume-link:hover { text-decoration: underline; }

.status-select {
  width: auto;
  font-size: 13px;
  padding: 6px 10px;
  accent-color: var(--color-primary);
}

/* Seeker section */
.app-list { display: flex; flex-direction: column; gap: 12px; }

.app-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 20px;
  transition: opacity var(--transition);
}

.app-card.dimmed { opacity: 0.65; }

.app-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.app-company-row { display: flex; align-items: center; gap: 12px; }

.app-avatar.lg { width: 40px; height: 40px; font-size: 14px; }

.app-job-title { display: block; font-size: 16px; font-weight: 600; }
.app-company-loc { display: block; font-size: 14px; color: var(--color-text-muted); }

.app-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.app-date-text { font-size: 13px; color: var(--color-text-muted); }

/* Progress tracker */
.progress-tracker {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16px;
}

.progress-step-group { display: flex; align-items: flex-start; flex: 1; }

.step-circle-row {
  display: flex;
  align-items: center;
  flex: 1;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.step-circle {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-border);
  color: var(--color-text-muted);
  background: white;
  transition: all var(--transition);
}

.step-circle.done {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.step-circle.shortlisted {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.step-circle.rejected {
  background: #991B1B;
  border-color: #991B1B;
  color: white;
}

.step-label { font-size: 11px; color: var(--color-text-muted); white-space: nowrap; }

.step-line {
  flex: 1;
  height: 2px;
  background: var(--color-border);
  margin-bottom: 16px;
  transition: background var(--transition);
}

.step-line.active { background: var(--color-primary); }

.app-bottom { display: flex; justify-content: flex-end; }

.view-job-link { font-size: 13px; font-weight: 500; color: var(--color-primary); text-decoration: none; }
.view-job-link:hover { text-decoration: underline; }

@media (max-width: 768px) {
  .stats-grid { grid-template-columns: 1fr; }
  .app-top { flex-direction: column; }
  .app-meta { align-items: flex-start; }
  table { font-size: 13px; }
}
</style>
