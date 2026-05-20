<script setup>
import { useRouter } from 'vue-router'
import { MapPin, Briefcase } from 'lucide-vue-next'
import SkillTag from './SkillTag.vue'
import { formatRelativeTime, formatSalary, getCompanyColor } from '../utils/helpers'

const props = defineProps({
  job: { type: Object, required: true },
  showApplicantCount: { type: Boolean, default: false },
})

const router = useRouter()

function navigate() {
  router.push(`/jobs/${props.job._id}`)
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
  <div class="job-card" @click="navigate">
    <div
      v-if="showApplicantCount && job.applicationCount > 0"
      class="applicant-badge"
    >
      {{ job.applicationCount }} applicant{{ job.applicationCount !== 1 ? 's' : '' }}
    </div>

    <div class="top-row">
      <div
        class="company-avatar"
        :style="{ background: getCompanyColor(job.company).bg, color: getCompanyColor(job.company).text }"
      >
        {{ initials(job.company) }}
      </div>
      <div class="meta">
        <span class="company-name">{{ job.company }}</span>
        <span class="time-ago">{{ formatRelativeTime(job.createdAt) }}</span>
      </div>
    </div>

    <h3 class="job-title">{{ job.title }}</h3>

    <div class="pills-row">
      <span class="pill gray">
        <MapPin :size="12" />{{ job.location }}
      </span>
      <span class="pill green">
        <Briefcase :size="12" />{{ job.type }}
      </span>
    </div>

    <p class="description">{{ job.description }}</p>

    <div v-if="job.skills && job.skills.length" class="skills-row">
      <SkillTag
        v-for="skill in job.skills.slice(0, 3)"
        :key="skill"
        :skill="skill"
      />
      <span v-if="job.skills.length > 3" class="more-skills">
        +{{ job.skills.length - 3 }} more
      </span>
    </div>

    <div class="bottom-row">
      <span class="salary">{{ formatSalary(job.salaryMin, job.salaryMax) }}</span>
      <span class="view-link">View Details →</span>
    </div>
  </div>
</template>

<style scoped>
.job-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 20px;
  cursor: pointer;
  position: relative;
  transition: transform var(--transition), box-shadow var(--transition);
  box-shadow: var(--shadow-card);
}

.job-card:hover {
  transform: scale(1.01);
  box-shadow: var(--shadow-card-hover);
}

.applicant-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 500;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
}

.top-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.company-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.meta {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
}

.company-name { font-size: 14px; color: var(--color-text-secondary); }

.time-ago { font-size: 13px; color: var(--color-text-muted); }

.job-title {
  font-size: 18px;
  font-weight: 600;
  margin: 10px 0 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pills-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }

.pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
}

.pill.gray { background: #F3F4F6; color: var(--color-text-secondary); }
.pill.green { background: var(--color-primary-light); color: var(--color-primary); }

.description {
  font-size: 14px;
  color: var(--color-text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0 0 10px;
  line-height: 1.5;
}

.skills-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; align-items: center; }

.more-skills { font-size: 12px; color: var(--color-text-muted); }

.bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}

.salary { font-size: 14px; font-weight: 500; color: var(--color-primary); }

.view-link { font-size: 14px; font-weight: 500; color: var(--color-primary); }
</style>
