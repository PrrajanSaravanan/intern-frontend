<script setup>
import { ref, watch } from 'vue'
import { X, Upload, CheckCircle } from 'lucide-vue-next'
import LoadingSpinner from './LoadingSpinner.vue'
import api from '../services/api'

const props = defineProps({
  job: { type: Object, required: true },
  modelValue: { type: Boolean, required: true },
})

const emit = defineEmits(['update:modelValue', 'applied'])

const coverNote = ref('')
const resumeFile = ref(null)
const resumeError = ref('')
const apiError = ref('')
const loading = ref(false)
const success = ref(false)
const dragActive = ref(false)

watch(() => props.modelValue, (val) => {
  if (!val) {
    coverNote.value = ''
    resumeFile.value = null
    resumeError.value = ''
    apiError.value = ''
    loading.value = false
    success.value = false
    dragActive.value = false
  }
})

function close() {
  emit('update:modelValue', false)
}

function validateFile(file) {
  if (!file) return 'Please upload your resume.'
  if (file.type !== 'application/pdf') return 'Only PDF files are allowed.'
  if (file.size > 5 * 1024 * 1024) return 'File must be under 5MB.'
  return ''
}

function handleFileInput(e) {
  const file = e.target.files[0]
  resumeError.value = validateFile(file)
  if (!resumeError.value) resumeFile.value = file
}

function handleDrop(e) {
  dragActive.value = false
  const file = e.dataTransfer.files[0]
  resumeError.value = validateFile(file)
  if (!resumeError.value) resumeFile.value = file
}

function clickFileInput() {
  document.getElementById('resume-file-input').click()
}

function changeFile() {
  resumeFile.value = null
  document.getElementById('resume-file-input').value = ''
}

async function submit() {
  apiError.value = ''
  if (!resumeFile.value) {
    resumeError.value = 'Please upload your resume.'
    return
  }
  const err = validateFile(resumeFile.value)
  if (err) { resumeError.value = err; return }

  loading.value = true
  try {
    const formData = new FormData()
    formData.append('resume', resumeFile.value)
    formData.append('coverNote', coverNote.value)

    await api.post(`/applications/jobs/${props.job._id}/apply`, formData)

    success.value = true
    emit('applied')
    setTimeout(() => {
      emit('update:modelValue', false)
    }, 2500)
  } catch (e) {
    const msg = e.response?.data?.message || 'Failed to submit application.'
    if (msg.toLowerCase().includes('already applied') || e.response?.status === 400 && msg.toLowerCase().includes('already')) {
      apiError.value = "You've already applied for this job."
    } else {
      apiError.value = msg
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="overlay" @click="close">
      <div class="modal-card" @click.stop>
        <!-- Success state -->
        <div v-if="success" class="success-state">
          <CheckCircle :size="48" class="success-icon" />
          <h3>Application Submitted!</h3>
          <p>Good luck! Track your status in your dashboard.</p>
        </div>

        <!-- Form state -->
        <template v-else>
          <div class="modal-header">
            <h2>Apply for {{ job.title }}</h2>
            <button class="close-btn" @click="close"><X :size="20" /></button>
          </div>

          <div v-if="apiError" class="api-error">{{ apiError }}</div>

          <form @submit.prevent="submit">
            <div class="field">
              <label>Cover Note <span class="optional">(optional)</span></label>
              <textarea
                v-model="coverNote"
                rows="5"
                placeholder="Tell the employer why you're a great fit..."
              />
            </div>

            <div class="field">
              <label>Resume <span class="required">* PDF only, max 5MB</span></label>

              <div
                class="upload-zone"
                :class="{ active: dragActive, 'has-file': resumeFile }"
                @click="clickFileInput"
                @dragover.prevent="dragActive = true"
                @dragleave="dragActive = false"
                @drop.prevent="handleDrop"
              >
                <input
                  id="resume-file-input"
                  type="file"
                  accept=".pdf"
                  class="hidden-input"
                  @change="handleFileInput"
                />

                <template v-if="resumeFile">
                  <CheckCircle :size="32" class="file-icon success" />
                  <span class="filename">{{ resumeFile.name }}</span>
                  <button type="button" class="change-file" @click.stop="changeFile">Change file</button>
                </template>

                <template v-else>
                  <Upload :size="32" class="upload-icon" />
                  <span class="upload-text">Drag and drop your resume</span>
                  <span class="upload-sub">or click to browse</span>
                  <span class="upload-hint">PDF only · Max 5MB</span>
                </template>
              </div>

              <p v-if="resumeError" class="field-error">{{ resumeError }}</p>
            </div>

            <button type="submit" class="btn-primary submit-btn" :disabled="loading">
              <LoadingSpinner v-if="loading" :size="16" color="white" />
              <span v-else>Submit Application</span>
            </button>
          </form>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  background: var(--color-bg-card);
  border-radius: var(--radius-card);
  padding: 32px;
  width: 520px;
  max-width: calc(100vw - 48px);
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
}

.modal-header h2 { font-size: 20px; font-weight: 600; margin: 0; flex: 1; padding-right: 16px; }

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: var(--color-text-muted);
  border-radius: 4px;
  display: flex;
  align-items: center;
}

.close-btn:hover { color: var(--color-primary); }

.api-error {
  background: var(--color-rejected-bg);
  color: var(--color-rejected-text);
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 20px;
}

.field { margin-bottom: 20px; }

.field label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 6px;
}

.optional { font-weight: 400; color: var(--color-text-muted); }

.required { font-weight: 400; color: var(--color-text-muted); font-size: 12px; }

.upload-zone {
  border: 2px dashed var(--color-border);
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  cursor: pointer;
  transition: border-color var(--transition), background var(--transition);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.upload-zone:hover, .upload-zone.active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}

.upload-icon { color: var(--color-text-muted); }
.upload-text { font-size: 14px; color: var(--color-text-secondary); }
.upload-sub { font-size: 14px; color: var(--color-text-muted); }
.upload-hint { font-size: 12px; color: var(--color-text-muted); }

.file-icon.success { color: var(--color-primary); }
.filename { font-size: 14px; font-weight: 500; word-break: break-all; }
.change-file {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 13px;
  color: var(--color-text-muted);
  padding: 0;
  font-family: var(--font-family);
  text-decoration: underline;
}

.hidden-input { display: none; }

.field-error { font-size: 13px; color: var(--color-rejected-text); margin: 6px 0 0; }

.submit-btn {
  width: 100%;
  padding: 12px;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.success-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 0;
  text-align: center;
}

.success-icon { color: var(--color-primary); margin-bottom: 16px; }
.success-state h3 { font-size: 20px; font-weight: 600; margin: 0 0 8px; }
.success-state p { font-size: 14px; color: var(--color-text-secondary); margin: 0; }
</style>
