<template>
  <div class="syl-page">
    <AppBreadcrumb :breadcrumbs="[{ label: 'Home', path: '/' }, { label: 'Syllabus', path: '' }]" />

    <div class="syl-container">

      <!-- ── Hero ──────────────────────────────────────────── -->
      <div class="syl-hero">
        <div class="syl-hero-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
        </div>
        <div class="syl-hero-text">
          <h1 class="syl-title">Syllabus Index</h1>
          <p class="syl-sub">Year-wise official curriculum documents</p>
        </div>
        <span v-if="!loading && currentDocs.length" class="syl-count-badge">
          {{ currentDocs.length }} document{{ currentDocs.length !== 1 ? 's' : '' }}
        </span>
      </div>

      <div v-if="loading" class="syl-skeletons">
        <div v-for="i in 3" :key="i" class="syl-skeleton"></div>
      </div>

      <template v-else>
        <!-- ── Course Selector (if multiple courses) ────────── -->
        <div v-if="courses.length > 1" class="syl-course-row">
          <button
            v-for="c in courses"
            :key="c.id"
            class="syl-course-btn"
            :class="{ active: selectedCourseId === c.id }"
            @click="selectCourse(c.id)"
          >
            {{ c.name }}
          </button>
        </div>

        <!-- ── Year Tabs ─────────────────────────────────────── -->
        <div v-if="activeCourse" class="syl-year-nav">
          <button
            class="syl-year-btn"
            :class="{ active: selectedYear === null }"
            @click="selectedYear = null"
          >
            All Years
          </button>
          <button
            v-for="y in activeCourse.duration_years"
            :key="y"
            class="syl-year-btn"
            :class="{ active: selectedYear === y }"
            @click="selectedYear = y"
          >
            Year {{ y }}
          </button>
        </div>

        <!-- ── Cards ─────────────────────────────────────────── -->
        <div v-if="currentDocs.length" class="syl-list">
          <a
            v-for="(item, idx) in currentDocs"
            :key="item.id"
            :href="item.url"
            target="_blank"
            rel="noopener"
            class="syl-card"
            :class="`accent-${(item.year_num || idx + 1) % 4}`"
          >
            <div class="syl-card-left">
              <!-- Year pill -->
              <div class="syl-year-pill">
                {{ item.year_label || 'General' }}
              </div>
              <!-- Icon -->
              <div class="syl-file-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
              </div>
            </div>

            <div class="syl-card-body">
              <div class="syl-card-title">{{ item.display_title }}</div>
              <div class="syl-card-meta">
                <span v-if="item.course_name">{{ item.course_name }}</span>
                <template v-if="item.university_name">
                  <span class="syl-dot">·</span>
                  <span>{{ item.university_name }}</span>
                </template>
              </div>
            </div>

            <div class="syl-card-link">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                <polyline points="15 3 21 3 21 9"/>
                <line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
            </div>
          </a>
        </div>

        <!-- ── Empty ──────────────────────────────────────────── -->
        <div v-else class="syl-empty">
          <div class="syl-empty-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          <p class="syl-empty-title">No syllabus for {{ selectedYear ? `Year ${selectedYear}` : 'this course' }} yet</p>
          <button v-if="selectedYear" @click="selectedYear = null" class="syl-empty-reset">Show all years</button>
        </div>
      </template>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'

/* ── state ─────────────────────────────────────────── */
const syllabus   = ref([])   // all syllabus docs from API
const courses    = ref([])   // distinct courses with syllabus docs
const loading    = ref(true)
const selectedCourseId = ref(null)
const selectedYear     = ref(null)   // null = all years

/* ── derived ───────────────────────────────────────── */
const activeCourse = computed(() =>
  courses.value.find(c => c.id === selectedCourseId.value) || null
)

/** Docs scoped to the selected course + year */
const currentDocs = computed(() => {
  let docs = syllabus.value

  if (selectedCourseId.value) {
    docs = docs.filter(d => d.course_id === selectedCourseId.value)
  }

  if (selectedYear.value !== null) {
    docs = docs.filter(d => d.year_num === selectedYear.value)
  }

  // Sort by year ascending
  return [...docs].sort((a, b) => (a.year_num || 99) - (b.year_num || 99))
})

/* ── actions ───────────────────────────────────────── */
function selectCourse(id) {
  selectedCourseId.value = id
  selectedYear.value = null  // reset year filter when switching course
}

/* ── boot ──────────────────────────────────────────── */
onMounted(async () => {
  try {
    const [sylRes, crsRes] = await Promise.all([
      axios.get('/api/syllabus'),
      axios.get('/api/syllabus/courses'),
    ])
    syllabus.value = sylRes.data.syllabus
    courses.value  = crsRes.data.courses

    // Auto-select the first course
    if (courses.value.length) {
      selectedCourseId.value = courses.value[0].id
    }
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.syl-page {
  min-height: 100vh;
  background: var(--md-background);
}
.syl-container {
  max-width: 860px;
  margin: 0 auto;
  padding: 40px 24px 80px;
}

/* ── Hero ── */
.syl-hero {
  display: flex; align-items: center; gap: 16px;
  margin-bottom: 32px; flex-wrap: wrap;
}
.syl-hero-icon {
  width: 52px; height: 52px; border-radius: 14px; flex-shrink: 0;
  background: linear-gradient(135deg, rgba(var(--md-primary-rgb),.15), rgba(var(--md-primary-rgb),.05));
  border: 1px solid rgba(var(--md-primary-rgb),.2);
  display: flex; align-items: center; justify-content: center;
  color: var(--md-primary);
}
.syl-hero-text { flex: 1; }
.syl-title { font-size: 26px; font-weight: 800; color: var(--md-on-surface); letter-spacing: -.02em; margin: 0 0 4px; }
.syl-sub   { font-size: 13px; color: var(--md-on-surface-variant); margin: 0; }
.syl-count-badge {
  background: rgba(var(--md-primary-rgb),.1);
  color: var(--md-primary);
  border: 1px solid rgba(var(--md-primary-rgb),.2);
  border-radius: 9999px; padding: 4px 14px;
  font-size: 12px; font-weight: 700; white-space: nowrap;
}

/* ── Course row ── */
.syl-course-row {
  display: flex; flex-wrap: wrap; gap: 8px;
  margin-bottom: 20px;
}
.syl-course-btn {
  padding: 8px 18px; border-radius: 9999px;
  font-size: 13px; font-weight: 600;
  border: 1.5px solid var(--md-outline-variant);
  background: var(--md-surface-container);
  color: var(--md-on-surface-variant);
  cursor: pointer; transition: all 180ms ease;
}
.syl-course-btn:hover { border-color: var(--md-primary); color: var(--md-primary); }
.syl-course-btn.active {
  background: var(--md-primary);
  border-color: var(--md-primary);
  color: var(--md-on-primary);
}

/* ── Year nav tabs ── */
.syl-year-nav {
  display: flex; gap: 8px; margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--md-outline-variant);
  flex-wrap: wrap;
}
.syl-year-btn {
  padding: 7px 20px; border-radius: 9999px;
  font-size: 13px; font-weight: 700;
  border: 1.5px solid var(--md-outline-variant);
  background: transparent;
  color: var(--md-on-surface-variant);
  cursor: pointer; transition: all 200ms cubic-bezier(.2,0,0,1);
}
.syl-year-btn:hover { border-color: var(--md-primary); color: var(--md-primary); background: rgba(var(--md-primary-rgb),.06); }
.syl-year-btn.active {
  background: linear-gradient(135deg, rgba(var(--md-primary-rgb),1), rgba(var(--md-primary-rgb),.8));
  border-color: var(--md-primary);
  color: var(--md-on-primary);
  box-shadow: 0 4px 12px rgba(var(--md-primary-rgb),.3);
}

/* ── Cards ── */
.syl-list { display: flex; flex-direction: column; gap: 10px; }

.syl-card {
  display: flex; align-items: center; gap: 16px;
  padding: 18px 20px;
  background: var(--md-surface-container);
  border: 1px solid var(--md-outline-variant);
  border-radius: 14px;
  text-decoration: none;
  transition: all 220ms cubic-bezier(.2,0,0,1);
  position: relative; overflow: hidden;
}
.syl-card::before {
  content: '';
  position: absolute; left: 0; top: 0; bottom: 0; width: 4px;
  border-radius: 4px 0 0 4px;
  transition: width 220ms ease;
}
.syl-card.accent-1::before { background: #6366F1; }
.syl-card.accent-2::before { background: #10B981; }
.syl-card.accent-3::before { background: #F59E0B; }
.syl-card.accent-0::before { background: #EC4899; }

.syl-card:hover {
  transform: translateX(3px);
  border-color: var(--md-primary);
  box-shadow: 0 6px 20px rgba(0,0,0,.08);
}
.syl-card:hover::before { width: 6px; }

.syl-card-left { display: flex; flex-direction: column; align-items: center; gap: 8px; flex-shrink: 0; }
.syl-year-pill {
  background: rgba(var(--md-primary-rgb),.1);
  color: var(--md-primary);
  border: 1px solid rgba(var(--md-primary-rgb),.2);
  border-radius: 9999px; padding: 2px 10px;
  font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: .04em;
  white-space: nowrap;
}
.syl-file-icon {
  width: 40px; height: 40px; border-radius: 10px;
  background: rgba(var(--md-primary-rgb),.08);
  border: 1px solid rgba(var(--md-primary-rgb),.12);
  display: flex; align-items: center; justify-content: center;
  color: var(--md-primary);
}

.syl-card-body { flex: 1; min-width: 0; }
.syl-card-title {
  font-size: 15px; font-weight: 700; color: var(--md-on-surface);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  margin-bottom: 4px;
}
.syl-card-meta {
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; color: var(--md-on-surface-variant);
}
.syl-dot { opacity: 0.4; }

.syl-card-link {
  color: var(--md-on-surface-variant); opacity: .4; flex-shrink: 0;
  transition: all 200ms;
}
.syl-card:hover .syl-card-link { opacity: .8; transform: translate(2px,-2px); }

/* ── Skeleton ── */
.syl-skeletons { display: flex; flex-direction: column; gap: 10px; }
.syl-skeleton {
  height: 84px; border-radius: 14px;
  background: var(--md-surface-container);
  animation: skel-pulse 1.5s ease-in-out infinite;
}
@keyframes skel-pulse { 0%,100% { opacity:1 } 50% { opacity:.45 } }

/* ── Empty ── */
.syl-empty { text-align: center; padding: 72px 0; color: var(--md-on-surface-variant); }
.syl-empty-icon { margin-bottom: 18px; opacity: .25; }
.syl-empty-title { font-size: 16px; margin: 0 0 16px; }
.syl-empty-reset {
  background: rgba(var(--md-primary-rgb),.1); color: var(--md-primary);
  border: none; border-radius: 8px; padding: 8px 20px;
  font-size: 13px; font-weight: 600; cursor: pointer; transition: background 150ms;
}
.syl-empty-reset:hover { background: rgba(var(--md-primary-rgb),.18); }

@media (max-width: 640px) {
  .syl-container { padding: 24px 16px 64px; }
  .syl-title { font-size: 22px; }
}
</style>
