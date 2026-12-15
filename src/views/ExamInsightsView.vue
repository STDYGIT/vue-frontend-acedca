<template>
  <div class="insights-page">
    <!-- Hero / Feature Intro -->
    <section class="insights-hero">
      <div class="page-container">
        <div class="hero-top">
          <div>
            <div class="hero-pill">
              <Sparkles :size="13" />
              <span>New Feature · AI Exam Intelligence</span>
            </div>
            <h1 class="hero-title">Examination Insights</h1>
            <p class="hero-sub">
              Turn 5 years of past university question papers into actionable prep data.
              Explore syllabus unit weightage, discover the most repeated topics, and generate printable practice papers for every subject.
            </p>
          </div>
        </div>

        <!-- 3-pillar feature overview -->
        <div class="feature-pillars">
          <div class="pillar-card">
            <BarChart3 :size="18" class="pillar-icon" />
            <div>
              <div class="pillar-title">Unit Marks Weightage</div>
              <div class="pillar-desc">See which syllabus units carry the highest average marks per exam paper.</div>
            </div>
          </div>
          <div class="pillar-card">
            <Flame :size="18" class="pillar-icon" />
            <div>
              <div class="pillar-title">Most Repeated Topics</div>
              <div class="pillar-desc">Spot concepts asked across 3–5 consecutive years with links to exact PYQs.</div>
            </div>
          </div>
          <div class="pillar-card">
            <FileSpreadsheet :size="18" class="pillar-icon" />
            <div>
              <div class="pillar-title">Mock Paper Generator</div>
              <div class="pillar-desc">Assemble balanced 30–100 mark practice sets from real past questions &amp; save as PDF.</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Subject Explorer + Insights -->
    <div class="page-container main-content">
      <!-- Subject Picker Card -->
      <section class="selector-card">
        <div class="selector-head">
          <div>
            <h2 class="selector-title">Choose a Subject</h2>
            <p class="selector-sub">Pick any semester or search by subject name/code to inspect its exam trends.</p>
          </div>

          <div class="search-box">
            <Search :size="15" class="search-ico" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search subjects (e.g. DBMS, Python)..."
              class="search-input"
            />
          </div>
        </div>

        <!-- Course selector (when multiple courses exist) -->
        <div v-if="courses.length > 1" class="filter-row">
          <button
            v-for="c in courses"
            :key="c.id"
            @click="selectCourse(c.id)"
            class="pill-btn"
            :class="{ active: selectedCourseId === c.id }"
          >
            {{ c.name }}
          </button>
        </div>

        <!-- Semester filter tabs -->
        <div v-if="semestersForCourse.length" class="filter-row">
          <button
            @click="selectedSemesterId = 'all'"
            class="pill-btn"
            :class="{ active: selectedSemesterId === 'all' }"
          >
            All Semesters
          </button>
          <button
            v-for="sem in semestersForCourse"
            :key="sem.id"
            @click="selectedSemesterId = sem.id"
            class="pill-btn"
            :class="{ active: selectedSemesterId === sem.id }"
          >
            {{ sem.label || `Semester ${sem.semester_number}` }}
          </button>
        </div>

        <!-- Subject Grid -->
        <div v-if="loadingCourses" class="subjects-grid">
          <div v-for="i in 6" :key="i" class="md-skeleton" style="height: 68px; border-radius: 12px;" />
        </div>
        <div v-else-if="loadError" class="load-err">
          <span>{{ loadError }}</span>
          <button @click="fetchCatalog" class="md-btn md-btn-outlined btn-xs">Retry</button>
        </div>
        <div v-else-if="!filteredSubjects.length" class="empty-subjects">
          No subjects match "{{ searchQuery }}".
        </div>
        <div v-else class="subjects-grid">
          <button
            v-for="sub in filteredSubjects"
            :key="sub.id"
            @click="chooseSubject(sub)"
            class="subject-chip-card"
            :class="{ selected: selectedSubject?.id === sub.id }"
          >
            <div class="sub-card-top">
              <span class="sub-name">{{ sub.name }}</span>
              <span v-if="sub.code" class="sub-code">{{ sub.code }}</span>
            </div>
            <div class="sub-card-meta">
              <span>{{ sub.semesterLabel }}</span>
              <span v-if="selectedSubject?.id === sub.id" class="selected-dot">Selected</span>
            </div>
          </button>
        </div>
      </section>

      <!-- Active Subject Header + Insights Panel -->
      <section v-if="selectedSubject" class="active-subject-section">
        <div class="active-subject-bar">
          <div>
            <span class="active-sem-tag">{{ selectedSubject.courseName }} · {{ selectedSubject.semesterLabel }}</span>
            <h2 class="active-sub-title">
              {{ selectedSubject.name }}
              <span v-if="selectedSubject.code" class="active-sub-code">({{ selectedSubject.code }})</span>
            </h2>
          </div>

          <RouterLink
            :to="`/courses/${selectedSubject.courseSlug}/${selectedSubject.semesterId}/${selectedSubject.id}`"
            class="md-btn md-btn-outlined btn-xs"
          >
            <span>Open PYQs &amp; Notes</span>
            <ArrowUpRight :size="14" />
          </RouterLink>
        </div>

        <ExamInsightsPanel :subject-id="selectedSubject.id" />
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import {
  ArrowUpRight,
  BarChart3,
  FileSpreadsheet,
  Flame,
  Search,
  Sparkles,
} from 'lucide-vue-next'
import ExamInsightsPanel from '@/components/ExamInsightsPanel.vue'

const route = useRoute()
const router = useRouter()

const loadingCourses = ref(true)
const loadError = ref('')
const courses = ref([])
const selectedCourseId = ref('')
const selectedSemesterId = ref('all')
const searchQuery = ref('')
const selectedSubjectId = ref('')

async function fetchCatalog() {
  loadingCourses.value = true
  loadError.value = ''
  try {
    const res = await axios.get('/api/courses?include_details=true')
    courses.value = res.data.courses || []

    const paramId = route.params.subjectId || route.query.subjectId
    if (paramId) {
      const match = findSubjectById(paramId)
      if (match) {
        selectedCourseId.value = match.courseId
        selectedSemesterId.value = match.semesterId
        selectedSubjectId.value = match.id
        return
      }
    }

    if (courses.value.length) {
      selectedCourseId.value = courses.value[0].id
      const firstSub = allSubjectsFlat.value[0]
      if (firstSub) {
        selectedSubjectId.value = firstSub.id
      }
    }
  } catch (err) {
    loadError.value = err.response?.data?.error || 'Failed to load courses and subjects.'
  } finally {
    loadingCourses.value = false
  }
}

const allSubjectsFlat = computed(() => {
  const out = []
  for (const c of courses.value) {
    for (const sem of c.semesters || []) {
      for (const sub of sem.subjects || []) {
        out.push({
          id: sub.id,
          name: sub.name,
          code: sub.code,
          semesterId: sem.id,
          semesterNumber: sem.semester_number,
          semesterLabel: sem.label || `Semester ${sem.semester_number}`,
          courseId: c.id,
          courseName: c.name,
          courseSlug: c.slug,
        })
      }
    }
  }
  return out
})

function findSubjectById(id) {
  return allSubjectsFlat.value.find(s => s.id === id) || null
}

const activeCourse = computed(() =>
  courses.value.find(c => c.id === selectedCourseId.value) || courses.value[0] || null
)

const semestersForCourse = computed(() => activeCourse.value?.semesters || [])

const filteredSubjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return allSubjectsFlat.value.filter(sub => {
    if (selectedCourseId.value && sub.courseId !== selectedCourseId.value) return false
    if (selectedSemesterId.value !== 'all' && sub.semesterId !== selectedSemesterId.value) return false
    if (q) {
      return (
        sub.name.toLowerCase().includes(q) ||
        (sub.code && sub.code.toLowerCase().includes(q))
      )
    }
    return true
  })
})

const selectedSubject = computed(() => findSubjectById(selectedSubjectId.value))

function selectCourse(courseId) {
  selectedCourseId.value = courseId
  selectedSemesterId.value = 'all'
  const firstInCourse = allSubjectsFlat.value.find(s => s.courseId === courseId)
  if (firstInCourse) chooseSubject(firstInCourse)
}

function chooseSubject(sub) {
  selectedSubjectId.value = sub.id
  router.replace({ name: 'insights', params: { subjectId: sub.id } })
}

watch(
  () => route.params.subjectId,
  (newId) => {
    if (newId && newId !== selectedSubjectId.value) {
      const match = findSubjectById(newId)
      if (match) {
        selectedCourseId.value = match.courseId
        selectedSemesterId.value = match.semesterId
        selectedSubjectId.value = match.id
      }
    }
  }
)

onMounted(fetchCatalog)
</script>

<style scoped>
.insights-page {
  min-height: 100vh;
  background: var(--md-background);
}

.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.insights-hero {
  background: radial-gradient(circle at top left, rgba(var(--md-primary-rgb), 0.14), transparent 55%),
    var(--md-surface-container);
  border-bottom: 1px solid rgba(var(--md-outline-rgb), 0.12);
  padding: 34px 0 28px;
}

.hero-pill {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
  padding: 4px 12px; border-radius: 99px;
  background: rgba(var(--md-primary-rgb), 0.14); color: var(--md-primary);
  margin-bottom: 10px;
}

.hero-title {
  margin: 0; font-size: 30px; font-weight: 800; letter-spacing: -0.02em; color: var(--md-on-surface);
}
.hero-sub {
  margin: 8px 0 0; max-width: 720px; font-size: 14.5px; line-height: 1.6;
  color: var(--md-on-surface-variant);
}

.feature-pillars {
  display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 22px;
}
@media (min-width: 768px) {
  .feature-pillars { grid-template-columns: repeat(3, 1fr); }
}

.pillar-card {
  display: flex; align-items: flex-start; gap: 12px;
  padding: 14px 16px; border-radius: 14px;
  background: var(--md-surface-container-low);
  border: 1px solid rgba(var(--md-outline-rgb), 0.14);
}
.pillar-icon { color: var(--md-primary); flex-shrink: 0; margin-top: 2px; }
.pillar-title { font-size: 13.5px; font-weight: 700; color: var(--md-on-surface); }
.pillar-desc { font-size: 12px; color: var(--md-on-surface-variant); margin-top: 2px; line-height: 1.45; }

.main-content {
  padding-top: 24px;
  padding-bottom: 80px;
  display: flex; flex-direction: column; gap: 22px;
}

.selector-card {
  background: var(--md-surface-container);
  border: 1px solid rgba(var(--md-outline-rgb), 0.14);
  border-radius: 18px;
  padding: 20px;
  display: flex; flex-direction: column; gap: 14px;
}

.selector-head {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
}
.selector-title { margin: 0; font-size: 17px; font-weight: 700; color: var(--md-on-surface); }
.selector-sub { margin: 2px 0 0; font-size: 12.5px; color: var(--md-on-surface-variant); }

.search-box { position: relative; min-width: 240px; flex: 0 1 320px; }
.search-ico {
  position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
  color: var(--md-on-surface-variant); pointer-events: none;
}
.search-input {
  width: 100%; height: 38px; padding: 0 12px 0 36px; border-radius: 10px;
  background: var(--md-surface-container-low);
  border: 1px solid rgba(var(--md-outline-rgb), 0.22);
  color: var(--md-on-surface); font-size: 13px; outline: none;
}
.search-input:focus { border-color: var(--md-primary); }

.filter-row { display: flex; flex-wrap: wrap; gap: 6px; }
.pill-btn {
  border: 1px solid rgba(var(--md-outline-rgb), 0.2);
  background: var(--md-surface-container-low);
  color: var(--md-on-surface-variant);
  padding: 6px 12px; border-radius: 99px; font-size: 12px; font-weight: 600;
  cursor: pointer; transition: all 150ms ease;
}
.pill-btn:hover { color: var(--md-on-surface); border-color: rgba(var(--md-primary-rgb), 0.45); }
.pill-btn.active {
  background: var(--md-primary); color: var(--md-on-primary); border-color: var(--md-primary);
}

.subjects-grid {
  display: grid; grid-template-columns: 1fr; gap: 10px;
}
@media (min-width: 640px) { .subjects-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1000px) { .subjects-grid { grid-template-columns: repeat(3, 1fr); } }

.subject-chip-card {
  text-align: left; padding: 12px 14px; border-radius: 12px;
  background: var(--md-surface-container-low);
  border: 1px solid rgba(var(--md-outline-rgb), 0.14);
  cursor: pointer; transition: all 150ms ease;
  display: flex; flex-direction: column; gap: 6px;
}
.subject-chip-card:hover {
  border-color: rgba(var(--md-primary-rgb), 0.5);
  transform: translateY(-1px);
}
.subject-chip-card.selected {
  border-color: var(--md-primary);
  background: rgba(var(--md-primary-rgb), 0.12);
  box-shadow: 0 0 0 1px rgba(var(--md-primary-rgb), 0.35);
}

.sub-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.sub-name { font-size: 13.5px; font-weight: 700; color: var(--md-on-surface); line-height: 1.35; }
.sub-code {
  font-family: 'JetBrains Mono', monospace; font-size: 11px; flex-shrink: 0;
  padding: 2px 6px; border-radius: 6px;
  background: var(--md-surface-container-high); color: var(--md-on-surface-variant);
}
.sub-card-meta {
  display: flex; align-items: center; justify-content: space-between;
  font-size: 11.5px; color: var(--md-on-surface-variant);
}
.selected-dot { color: var(--md-primary); font-weight: 700; }

.active-subject-section { display: flex; flex-direction: column; gap: 14px; }
.active-subject-bar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
  padding: 16px 20px; border-radius: 16px;
  background: var(--md-surface-container);
  border: 1px solid rgba(var(--md-outline-rgb), 0.16);
}
.active-sem-tag { font-size: 11.5px; font-weight: 600; color: var(--md-primary); text-transform: uppercase; letter-spacing: 0.04em; }
.active-sub-title { margin: 2px 0 0; font-size: 20px; font-weight: 800; color: var(--md-on-surface); }
.active-sub-code { font-weight: 500; color: var(--md-on-surface-variant); font-size: 15px; }
.btn-xs { padding: 7px 13px; font-size: 12.5px; display: inline-flex; align-items: center; gap: 6px; }

.load-err, .empty-subjects {
  padding: 24px; text-align: center; font-size: 13px; color: var(--md-on-surface-variant);
  display: flex; align-items: center; justify-content: center; gap: 12px;
}

@media (max-width: 640px) {
  .hero-title { font-size: 24px; }
  .page-container { padding: 0 16px; }
}
</style>
