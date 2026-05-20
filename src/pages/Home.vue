<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Search, Upload, BarChart2 } from 'lucide-vue-next'
import { useJobsStore } from '../stores/jobs'
import { useAuthStore } from '../stores/auth'
import JobCard from '../components/JobCard.vue'
import SkeletonCard from '../components/SkeletonCard.vue'

const jobs = useJobsStore()
const auth = useAuthStore()

onMounted(() => {
  jobs.filters.limit = 6
  jobs.fetchJobs()
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="hero">
      <div class="hero-inner">
        <span class="hero-badge">Developer Job Board</span>
        <h1>Find your next dev role.</h1>
        <p class="subtitle">Browse developer jobs from top companies. Apply with your resume in minutes.</p>
        <div class="hero-btns">
          <RouterLink to="/jobs" class="btn-primary hero-btn">Browse Jobs</RouterLink>
          <RouterLink
            :to="auth.isAuthenticated ? '/jobs/new' : '/register'"
            class="btn-outlined hero-btn"
          >
            Post a Job
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Feature cards -->
    <section class="features">
      <div class="features-grid">
        <div class="feature-card">
          <Search :size="32" class="feature-icon" />
          <h3>Smart Search</h3>
          <p>Full-text search across titles, companies, and descriptions.</p>
        </div>
        <div class="feature-card">
          <Upload :size="32" class="feature-icon" />
          <h3>Instant Apply</h3>
          <p>Upload your resume and apply in under a minute.</p>
        </div>
        <div class="feature-card">
          <BarChart2 :size="32" class="feature-icon" />
          <h3>Track Status</h3>
          <p>See your application status update in real time.</p>
        </div>
      </div>
    </section>

    <!-- Latest Jobs -->
    <section class="latest-jobs">
      <div class="section-header">
        <h2>Latest Jobs</h2>
        <RouterLink to="/jobs">View all jobs →</RouterLink>
      </div>

      <div v-if="jobs.loading" class="jobs-grid">
        <SkeletonCard v-for="n in 6" :key="n" />
      </div>

      <div v-else-if="jobs.error" class="error-text">{{ jobs.error }}</div>

      <div v-else class="jobs-grid">
        <JobCard v-for="job in jobs.jobs" :key="job._id" :job="job" />
      </div>
    </section>

    <footer class="site-footer">
      <p>DevHire © 2025 — Built for developers.</p>
    </footer>
  </div>
</template>

<style scoped>
.hero {
  padding: 80px 24px;
  background: var(--color-bg-card);
  border-bottom: 1px solid var(--color-border);
}

.hero-inner {
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
}

.hero-badge {
  display: inline-block;
  background: var(--color-primary-light);
  color: var(--color-primary);
  padding: 6px 16px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 20px;
}

h1 {
  font-size: clamp(36px, 6vw, 56px);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
  margin: 0 0 16px;
  color: var(--color-text-primary);
}

.subtitle {
  font-size: 18px;
  color: var(--color-text-secondary);
  margin: 0 0 32px;
}

.hero-btns {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.hero-btn {
  padding: 12px 28px;
  font-size: 15px;
  text-decoration: none;
  display: inline-flex;
}

.features {
  max-width: 1200px;
  margin: 64px auto;
  padding: 0 24px;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.feature-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 24px;
}

.feature-icon { color: var(--color-primary); margin-bottom: 12px; }

.feature-card h3 { font-size: 16px; font-weight: 600; margin: 0 0 8px; }

.feature-card p { font-size: 14px; color: var(--color-text-secondary); margin: 0; }

.latest-jobs {
  max-width: 1200px;
  margin: 0 auto 80px;
  padding: 0 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-header h2 { font-size: 24px; font-weight: 600; margin: 0; }

.section-header a { font-size: 14px; }

.jobs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.error-text { font-size: 14px; color: var(--color-text-muted); text-align: center; padding: 40px; }

.site-footer {
  border-top: 1px solid var(--color-border);
  padding: 32px 24px;
  text-align: center;
}

.site-footer p { font-size: 14px; color: var(--color-text-muted); margin: 0; }

@media (max-width: 768px) {
  .features-grid { grid-template-columns: 1fr; }
}
</style>
