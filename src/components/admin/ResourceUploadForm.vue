<template>
  <div class="rf">
    <!-- ── Header ──────────────────────────────────────────── -->
    <div class="rf-header">
      <div class="rf-header-left">
        <div class="rf-icon"><FileText :size="18" /></div>
        <div>
          <h3 class="rf-title">{{ form.id ? 'Edit Resource' : 'Add Resource' }}</h3>
          <p class="rf-sub">{{ tabMeta[activeTab].desc }}</p>
        </div>
      </div>
      <!-- Close / Cancel -->
      <button class="rf-close" @click="emit('cancel')">
        <X :size="18" />
      </button>
    </div>

    <!-- ── 3 Tabs ───────────────────────────────────────────── -->
    <div class="rf-tabs" v-if="!form.id">
      <button
        v-for="(meta, key) in tabMeta" :key="key"
        class="rf-tab"
        :class="{ active: activeTab === key }"
        @click="switchTab(key)"
      >
        <component :is="meta.icon" :size="15" />
        {{ meta.label }}
      </button>
    </div>

    <!-- ── Body ─────────────────────────────────────────────── -->
    <div class="rf-body">

      <!-- ═══════════════════════════════════════════════════
           TAB 1 · URL / LINKS  (videos, notes URL, books URL)
      ═══════════════════════════════════════════════════ -->
      <template v-if="activeTab === 'url'">
        <div class="rf-row">
          <div class="rf-field">
            <label>Content Type <span class="req">*</span></label>
            <div class="rf-chip-row">
              <button v-for="t in urlTypes" :key="t.value"
                class="type-chip" :class="{ active: form.resource_type === t.value }"
                @click="form.resource_type = t.value">
                <component :is="t.icon" :size="13" />
                {{ t.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="rf-row two">
          <div class="rf-field">
            <label>Course <span class="req">*</span></label>
            <select class="rf-select" v-model="selectedCourse" @change="onCourseChange">
              <option value="" disabled>Select course…</option>
              <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="rf-field">
            <label>Semester <span class="req">*</span></label>
            <select class="rf-select" v-model="selectedSemester" @change="onSemesterChange" :disabled="!selectedCourse">
              <option value="" disabled>Select semester…</option>
              <option v-for="s in semesters" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </div>
        </div>

        <div class="rf-row">
          <div class="rf-field">
            <label>Subject <span class="req">*</span></label>
            <select class="rf-select" v-model="form.subject_id" :disabled="!selectedSemester">
              <option value="" disabled>Select subject…</option>
              <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
        </div>

        <div class="rf-row">
          <div class="rf-field">
            <label>URL <span class="req">*</span></label>
            <input class="rf-input" v-model="form.url" placeholder="https://youtube.com/… or https://scribd.com/…" />
          </div>
        </div>

        <div class="rf-row two">
          <div class="rf-field">
            <label>Title <span class="req">*</span></label>
            <input class="rf-input" v-model="form.title" placeholder="Resource title" />
          </div>
          <div class="rf-field">
            <label>Source / Provider</label>
            <input class="rf-input" v-model="form.source" placeholder="YouTube, Scribd, Author…" />
          </div>
        </div>
      </template>

      <!-- ═══════════════════════════════════════════════════
           TAB 2 · PYQ & PDF  (pyq + notes pdf + book pdf)
           Year is only required for PYQ
      ═══════════════════════════════════════════════════ -->
      <template v-else-if="activeTab === 'pyq'">
        <div class="rf-row">
          <div class="rf-field">
            <label>Content Type <span class="req">*</span></label>
            <div class="rf-chip-row">
              <button v-for="t in pyqTypes" :key="t.value"
                class="type-chip" :class="{ active: form.resource_type === t.value }"
                @click="form.resource_type = t.value">
                <component :is="t.icon" :size="13" />
                {{ t.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="rf-row two">
          <div class="rf-field">
            <label>Course <span class="req">*</span></label>
            <select class="rf-select" v-model="selectedCourse" @change="onCourseChange">
              <option value="" disabled>Select course…</option>
              <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="rf-field">
            <label>Semester <span class="req">*</span></label>
            <select class="rf-select" v-model="selectedSemester" @change="onSemesterChange" :disabled="!selectedCourse">
              <option value="" disabled>Select semester…</option>
              <option v-for="s in semesters" :key="s.id" :value="s.id">{{ s.label }}</option>
            </select>
          </div>
        </div>

        <div class="rf-row two">
          <div class="rf-field">
            <label>Subject <span class="req">*</span></label>
            <select class="rf-select" v-model="form.subject_id" :disabled="!selectedSemester">
              <option value="" disabled>Select subject…</option>
              <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
          <!-- Year only for PYQ -->
          <div class="rf-field" v-if="form.resource_type === 'pyq'">
            <label>Exam Year <span class="req">*</span></label>
            <input class="rf-input" type="number" v-model.number="form.year" placeholder="e.g. 2024" min="2000" max="2099" />
          </div>
        </div>

        <!-- Source mode toggle for pyq tab -->
        <div class="rf-toggle-row">
          <button class="rf-toggle" :class="{ active: mode === 'url' }" @click="mode = 'url'">
            <Link2 :size="13" /> Paste URL
          </button>
          <button class="rf-toggle" :class="{ active: mode === 'upload' }" @click="mode = 'upload'">
            <UploadCloud :size="13" /> Upload PDF
          </button>
        </div>

        <div class="rf-row" v-if="mode === 'url'">
          <div class="rf-field">
            <label>Document URL <span class="req">*</span></label>
            <input class="rf-input" v-model="form.url" placeholder="https://…" />
          </div>
        </div>

        <div class="rf-row" v-else>
          <div class="rf-field">
            <div
              class="drop-zone"
              :class="{ over: dragOver, has: !!selectedFile }"
              @dragover.prevent="dragOver = true"
              @dragleave="dragOver = false"
              @drop.prevent="handleDrop"
              @click="fileInputRef?.click()"
            >
              <input ref="fileInputRef" type="file" accept=".pdf,.doc,.docx" style="display:none" @change="handleFile" />
              <template v-if="selectedFile">
                <FileCheck :size="24" class="drop-icon ok" />
                <span class="drop-name">{{ selectedFile.name }}</span>
                <button class="drop-clear" @click.stop="selectedFile = null">Remove</button>
              </template>
              <template v-else>
                <UploadCloud :size="28" class="drop-icon" />
                <span class="drop-label">Drop PDF here or <u>browse</u></span>
                <span class="drop-hint">PDF, DOC, DOCX</span>
              </template>
            </div>
            <div v-if="uploadProgress > 0 && uploadProgress < 100" class="progress-bar">
              <div class="progress-fill" :style="`width:${uploadProgress}%`"></div>
            </div>
            <div v-if="extractionLoading" class="extract-notice">
              <Loader2 :size="14" class="spin" style="vertical-align: middle; margin-right: 4px;" /> Analysing document…
            </div>
          </div>
        </div>

        <div class="rf-row two">
          <div class="rf-field">
            <label>Title <span class="req">*</span></label>
            <input class="rf-input" v-model="form.title" placeholder="Resource title" />
          </div>
          <div class="rf-field">
            <label>Source</label>
            <input class="rf-input" v-model="form.source" placeholder="Source or author" />
          </div>
        </div>
      </template>

      <!-- ═══════════════════════════════════════════════════
           TAB 3 · SYLLABUS  (year-wise course document)
           Minimal fields — no subject, no semester
      ═══════════════════════════════════════════════════ -->
      <template v-else-if="activeTab === 'syllabus'">
        <div class="syl-hint">
          <BookOpen :size="14" />
          Syllabus documents cover an <strong>entire academic year</strong>, not a single subject.
          Pick the course and year — that's all that's needed.
        </div>

        <div class="rf-row two">
          <div class="rf-field">
            <label>Course <span class="req">*</span></label>
            <select class="rf-select" v-model="selectedCourse" @change="onCourseChange">
              <option value="" disabled>Select course…</option>
              <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="rf-field">
            <label>Academic Year <span class="req">*</span></label>
            <select class="rf-select" v-model.number="form.year" :disabled="!selectedCourse">
              <option value="" disabled>Select year…</option>
              <option v-for="y in syllabusYears" :key="y" :value="y">Year {{ y }}</option>
            </select>
          </div>
        </div>

        <!-- Source toggle -->
        <div class="rf-toggle-row">
          <button class="rf-toggle" :class="{ active: mode === 'url' }" @click="mode = 'url'">
            <Link2 :size="13" /> Paste URL
          </button>
          <button class="rf-toggle" :class="{ active: mode === 'upload' }" @click="mode = 'upload'">
            <UploadCloud :size="13" /> Upload PDF
          </button>
        </div>

        <div class="rf-row" v-if="mode === 'url'">
          <div class="rf-field">
            <label>Syllabus URL <span class="req">*</span></label>
            <input class="rf-input" v-model="form.url" placeholder="https://…" />
          </div>
        </div>

        <div class="rf-row" v-else>
          <div class="rf-field">
            <div
              class="drop-zone"
              :class="{ over: dragOver, has: !!selectedFile }"
              @dragover.prevent="dragOver = true"
              @dragleave="dragOver = false"
              @drop.prevent="handleDrop"
              @click="fileInputRef?.click()"
            >
              <input ref="fileInputRef" type="file" accept=".pdf" style="display:none" @change="handleFile" />
              <template v-if="selectedFile">
                <FileCheck :size="24" class="drop-icon ok" />
                <span class="drop-name">{{ selectedFile.name }}</span>
                <button class="drop-clear" @click.stop="selectedFile = null">Remove</button>
              </template>
              <template v-else>
                <UploadCloud :size="28" class="drop-icon" />
                <span class="drop-label">Drop syllabus PDF or <u>browse</u></span>
                <span class="drop-hint">PDF only</span>
              </template>
            </div>
          </div>
        </div>

        <!-- Auto-title preview -->
        <div v-if="syllabusTitlePreview" class="syl-title-preview">
          <span class="syl-title-label">Auto Title:</span>
          <span class="syl-title-val">{{ syllabusTitlePreview }}</span>
        </div>
      </template>

      <!-- ── Error & Submit ──────────────────────────────── -->
      <div v-if="error" class="rf-error">{{ error }}</div>

      <div class="rf-footer">
        <button class="rf-btn-cancel" @click="emit('cancel')">Cancel</button>
        <button class="rf-btn-submit" @click="submit" :disabled="!canSubmit || loading">
          <Loader2 v-if="loading" :size="16" class="spin" />
          <template v-else>
            <Check :size="15" />
            {{ form.id ? 'Save Changes' : 'Add Resource' }}
          </template>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject, watch, markRaw } from 'vue'
import axios from 'axios'
import { useAdminStore } from '@/stores/admin'
import {
  FileText, Link2, UploadCloud, FileCheck,
  Youtube, BookOpen, FileQuestion, StickyNote,
  Check, X, Loader2
} from 'lucide-vue-next'

const props = defineProps({ initialData: { type: Object, default: null } })
const emit  = defineEmits(['saved', 'cancel'])

const admin     = useAdminStore()
const showToast = inject('showToast', () => {})

/* ── Tab config ──────────────────────────────────────────── */
const tabMeta = {
  url: {
    label: 'URL / Link',
    icon: markRaw(Link2),
    desc: 'YouTube videos, online notes, reference books via URL',
  },
  pyq: {
    label: 'PYQ & PDF',
    icon: markRaw(FileQuestion),
    desc: 'Previous year papers, PDF notes, PDF books — upload or link',
  },
  syllabus: {
    label: 'Syllabus',
    icon: markRaw(BookOpen),
    desc: 'Year-wise official curriculum document for a course',
  },
}

const urlTypes = [
  { value: 'video',  label: 'YouTube Video', icon: markRaw(Youtube) },
  { value: 'notes',  label: 'Notes',          icon: markRaw(StickyNote) },
  { value: 'book',   label: 'Book / PDF Link', icon: markRaw(BookOpen) },
]
const pyqTypes = [
  { value: 'pyq',   label: 'PYQ',        icon: markRaw(FileQuestion) },
  { value: 'notes', label: 'Notes PDF',  icon: markRaw(StickyNote) },
  { value: 'book',  label: 'Book PDF',   icon: markRaw(BookOpen) },
]

/* ── State ───────────────────────────────────────────────── */
const activeTab      = ref('url')
const mode           = ref('url')   // 'url' | 'upload' for tabs 2 & 3
const selectedCourse   = ref('')
const selectedSemester = ref('')
const semesters   = ref([])
const subjects    = ref([])
const selectedFile = ref(null)
const fileInputRef = ref(null)
const dragOver     = ref(false)
const uploadProgress = ref(0)
const extractionLoading = ref(false)
const loading = ref(false)
const error   = ref('')

const form = ref({
  id:            props.initialData?.id            || null,
  resource_type: props.initialData?.resource_type || '',
  title:         props.initialData?.title         || '',
  url:           props.initialData?.url           || '',
  year:          props.initialData?.year          || null,
  source:        props.initialData?.source        || '',
  description:   props.initialData?.description   || '',
  subject_id:    props.initialData?.subject_id    || null,
})

/* ── Computed ────────────────────────────────────────────── */
const courses = computed(() => admin.courses)

const syllabusYears = computed(() => {
  const c = courses.value.find(c => c.id === selectedCourse.value)
  const n = c?.duration_years || 3
  return Array.from({ length: n }, (_, i) => i + 1)
})

const syllabusTitlePreview = computed(() => {
  if (selectedCourse.value && form.value.year) {
    const c = courses.value.find(c => c.id === selectedCourse.value)
    return c ? `${c.name} Syllabus — Year ${form.value.year}` : ''
  }
  return ''
})

const canSubmit = computed(() => {
  const t = activeTab.value
  const f = form.value
  const hasUrl = mode.value === 'url' ? !!f.url.trim() : !!selectedFile.value

  if (t === 'url') return !!f.resource_type && !!selectedCourse.value && !!selectedSemester.value && !!f.subject_id && !!f.url.trim() && !!f.title.trim()
  if (t === 'pyq') return !!f.resource_type && !!selectedCourse.value && !!selectedSemester.value && !!f.subject_id && hasUrl && !!f.title.trim() && (f.resource_type !== 'pyq' || !!f.year)
  if (t === 'syllabus') return !!selectedCourse.value && !!f.year && hasUrl
  return false
})

/* ── Tab switch ──────────────────────────────────────────── */
function switchTab(key) {
  activeTab.value = key
  form.value.resource_type = key === 'url' ? 'video' : key === 'pyq' ? 'pyq' : 'syllabus'
  form.value.year = null
  form.value.subject_id = null
  selectedSemester.value = ''
  error.value = ''
}

/* ── Course / Semester cascade ───────────────────────────── */
async function onCourseChange() {
  selectedSemester.value = ''
  subjects.value = []
  if (!selectedCourse.value) return
  const c = courses.value.find(c => c.id === selectedCourse.value)
  const res = await axios.get(`/api/courses/${c.slug}`)
  semesters.value = res.data.course.semesters
}

async function onSemesterChange() {
  subjects.value = []
  if (!selectedSemester.value) return
  const c = courses.value.find(c => c.id === selectedCourse.value)
  const res = await axios.get(`/api/courses/${c.slug}/${selectedSemester.value}`)
  subjects.value = res.data.semester.subjects
}

/* ── File handling ───────────────────────────────────────── */
function handleFile(e) {
  selectedFile.value = e.target.files[0] || null
  if (selectedFile.value && activeTab.value === 'pyq') autoExtract(selectedFile.value)
}
function handleDrop(e) {
  dragOver.value = false
  selectedFile.value = e.dataTransfer.files[0] || null
  if (selectedFile.value && activeTab.value === 'pyq') autoExtract(selectedFile.value)
}

async function autoExtract(file) {
  if (!file?.name.toLowerCase().endsWith('.pdf')) return
  extractionLoading.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await axios.post('/api/admin/extract-pdf', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    const d = res.data
    if (d.course_id) {
      const c = courses.value.find(c => c.id === d.course_id)
      if (c) { selectedCourse.value = d.course_id; await onCourseChange() }
      if (d.semester_id) { selectedSemester.value = d.semester_id; await onSemesterChange() }
    }
    if (d.subject_id) form.value.subject_id = d.subject_id
    if (d.year) form.value.year = d.year
    if (d.title) form.value.title = d.title
    showToast('Document auto-analysed!', 'success')
  } catch { /* silent */ } finally {
    extractionLoading.value = false
  }
}

async function uploadToCloudinary(file) {
  const fd = new FormData()
  fd.append('file', file)
  const res = await axios.post('/api/admin/upload-file', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => { uploadProgress.value = Math.round((e.loaded * 100) / e.total) },
  })
  return res.data.secure_url
}

/* ── Submit ──────────────────────────────────────────────── */
async function submit() {
  loading.value = true
  error.value = ''
  try {
    let url = form.value.url
    if (mode.value === 'upload' && selectedFile.value) {
      url = await uploadToCloudinary(selectedFile.value)
    }

    const isSyllabus = activeTab.value === 'syllabus'
    const payload = {
      resource_type: isSyllabus ? 'syllabus' : form.value.resource_type,
      title:         isSyllabus ? (syllabusTitlePreview.value || form.value.title) : form.value.title,
      url,
      source:     form.value.source  || null,
      description: form.value.description || null,
      subject_id: isSyllabus ? null : (form.value.subject_id || null),
      course_id:  selectedCourse.value || null,
      year:       form.value.year ? parseInt(form.value.year) : null,
    }

    let resource
    if (form.value.id) {
      resource = await admin.updateResource(form.value.id, payload)
    } else {
      resource = await admin.createResource(payload)
    }
    emit('saved', resource)
  } catch (e) {
    error.value = e?.response?.data?.error || e.message || 'Operation failed'
  } finally {
    loading.value = false
    uploadProgress.value = 0
  }
}

onMounted(async () => {
  await admin.fetchCourses()
  // If editing, determine which tab to activate
  if (props.initialData?.resource_type === 'syllabus') activeTab.value = 'syllabus'
  else if (props.initialData?.resource_type === 'pyq') activeTab.value = 'pyq'
  else if (props.initialData?.resource_type) activeTab.value = 'url'
})
</script>

<style scoped>
/* ── Shell ── */
.rf {
  background: var(--admin-card-bg);
  border: 1px solid var(--admin-border);
  border-radius: 14px;
  overflow: hidden;
}

/* ── Header ── */
.rf-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--admin-border);
  background: var(--admin-bg);
}
.rf-header-left { display: flex; align-items: center; gap: 14px; }
.rf-icon {
  width: 38px; height: 38px; border-radius: 9px;
  background: var(--admin-primary-soft); color: var(--admin-primary);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.rf-title { font-size: 15px; font-weight: 700; color: var(--admin-text); margin: 0; }
.rf-sub   { font-size: 12px; color: var(--admin-text-muted); margin: 2px 0 0; }
.rf-close {
  width: 34px; height: 34px; border-radius: 8px; border: 1px solid var(--admin-border);
  background: var(--admin-card-bg); color: var(--admin-text-muted);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 150ms;
}
.rf-close:hover { border-color: #EF4444; color: #EF4444; }

/* ── Tabs ── */
.rf-tabs {
  display: flex; gap: 0;
  border-bottom: 1px solid var(--admin-border);
}
.rf-tab {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px;
  padding: 13px 0;
  font-size: 13px; font-weight: 600;
  color: var(--admin-text-muted);
  background: var(--admin-bg); border: none; cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 180ms ease;
}
.rf-tab:not(:last-child) { border-right: 1px solid var(--admin-border); }
.rf-tab:hover { color: var(--admin-text); background: var(--admin-card-bg); }
.rf-tab.active {
  color: var(--admin-primary);
  background: var(--admin-card-bg);
  border-bottom-color: var(--admin-primary);
}

/* ── Body ── */
.rf-body { padding: 24px; display: flex; flex-direction: column; gap: 18px; }

/* ── Row / Field ── */
.rf-row { display: flex; flex-direction: column; gap: 18px; }
.rf-row.two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

.rf-field { display: flex; flex-direction: column; gap: 6px; }
.rf-field label { font-size: 11px; font-weight: 700; color: var(--admin-text-muted); text-transform: uppercase; letter-spacing: .04em; }
.req { color: var(--admin-primary); }

.rf-input, .rf-select {
  height: 40px; border: 1px solid var(--admin-border);
  border-radius: 8px; padding: 0 12px;
  background: var(--admin-input-bg); color: var(--admin-text); font-size: 13px;
  transition: border-color 150ms;
}
.rf-input:focus, .rf-select:focus { outline: none; border-color: var(--admin-primary); box-shadow: 0 0 0 3px var(--admin-primary-soft); }
.rf-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 10px center; padding-right: 36px; }
.rf-select:disabled { opacity: 0.45; cursor: not-allowed; }

/* ── Type chips ── */
.rf-chip-row { display: flex; gap: 8px; flex-wrap: wrap; }
.type-chip {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: 8px; border: 1.5px solid var(--admin-border);
  background: var(--admin-input-bg); color: var(--admin-text-muted);
  font-size: 12px; font-weight: 600; cursor: pointer; transition: all 160ms;
}
.type-chip:hover { border-color: var(--admin-primary); color: var(--admin-primary); }
.type-chip.active {
  border-color: var(--admin-primary); color: var(--admin-primary);
  background: var(--admin-primary-soft);
}

/* ── Source toggle ── */
.rf-toggle-row {
  display: flex; gap: 8px;
  padding: 12px 0 4px;
  border-top: 1px solid var(--admin-border-light);
}
.rf-toggle {
  display: flex; align-items: center; gap: 6px;
  padding: 7px 16px; border-radius: 8px;
  border: 1.5px solid var(--admin-border);
  background: var(--admin-input-bg); color: var(--admin-text-muted);
  font-size: 12px; font-weight: 600; cursor: pointer; transition: all 160ms;
}
.rf-toggle:hover { border-color: var(--admin-primary); color: var(--admin-primary); }
.rf-toggle.active { border-color: var(--admin-primary); color: var(--admin-primary); background: var(--admin-primary-soft); }

/* ── Drop zone ── */
.drop-zone {
  border: 2px dashed var(--admin-border);
  border-radius: 10px; padding: 28px 16px;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  cursor: pointer; transition: all 200ms;
  background: var(--admin-input-bg);
}
.drop-zone:hover, .drop-zone.over { border-color: var(--admin-primary); background: var(--admin-primary-soft); }
.drop-zone.has { border-color: #10B981; border-style: solid; background: rgba(16,185,129,.06); }
.drop-icon { color: var(--admin-text-muted); }
.drop-icon.ok { color: #10B981; }
.drop-label { font-size: 13px; font-weight: 500; color: var(--admin-text-muted); }
.drop-name  { font-size: 13px; font-weight: 700; color: var(--admin-text); }
.drop-hint  { font-size: 11px; color: var(--admin-text-muted); opacity: .7; }
.drop-clear { font-size: 11px; color: #EF4444; background: none; border: none; cursor: pointer; text-decoration: underline; margin-top: 4px; }

.progress-bar { height: 4px; background: var(--admin-border); border-radius: 9999px; margin-top: 8px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--admin-primary); border-radius: 9999px; transition: width 200ms; }
.extract-notice { font-size: 12px; color: var(--admin-text-muted); text-align: center; margin-top: 6px; }

/* ── Syllabus hint ── */
.syl-hint {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 12px 16px; border-radius: 10px;
  background: rgba(99,102,241,.08); border: 1px solid rgba(99,102,241,.2);
  font-size: 12px; color: var(--admin-text-muted); line-height: 1.5;
}
.syl-hint strong { color: var(--admin-primary); }

.syl-title-preview {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px; border-radius: 8px;
  background: var(--admin-bg); border: 1px solid var(--admin-border-light);
  font-size: 12px;
}
.syl-title-label { color: var(--admin-text-muted); font-weight: 600; white-space: nowrap; }
.syl-title-val   { color: var(--admin-primary); font-weight: 700; }

/* ── Error ── */
.rf-error {
  padding: 10px 14px; border-radius: 8px; font-size: 12px;
  background: rgba(239,68,68,.1); border: 1px solid rgba(239,68,68,.25); color: #EF4444;
}

/* ── Footer ── */
.rf-footer {
  display: flex; justify-content: flex-end; gap: 10px;
  padding-top: 8px; border-top: 1px solid var(--admin-border-light);
}
.rf-btn-cancel {
  height: 38px; padding: 0 18px; border-radius: 8px;
  border: 1px solid var(--admin-border); background: var(--admin-input-bg);
  color: var(--admin-text-muted); font-size: 13px; font-weight: 600; cursor: pointer; transition: all 150ms;
}
.rf-btn-cancel:hover { border-color: var(--admin-primary); color: var(--admin-primary); }
.rf-btn-submit {
  height: 38px; padding: 0 20px; border-radius: 8px;
  border: none; background: var(--admin-primary); color: #fff;
  font-size: 13px; font-weight: 700; cursor: pointer;
  display: flex; align-items: center; gap: 7px; transition: all 150ms;
}
.rf-btn-submit:hover:not(:disabled) { filter: brightness(1.1); }
.rf-btn-submit:disabled { opacity: .45; cursor: not-allowed; }

.spin { animation: spin 1s linear infinite; display: inline-block; }
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .rf-row.two { grid-template-columns: 1fr; }
  .rf-body { padding: 16px; }
}
</style>
