<template>
  <div class="insights-root">
    <!-- Login Gate -->
    <div v-if="!auth.isLoggedIn || requiresLogin" class="insight-card login-gate">
      <div class="lock-badge">
        <Lock :size="22" />
      </div>
      <h3 class="gate-title">Sign in to unlock Exam Insights</h3>
      <p class="gate-desc">
        View AI-extracted syllabus unit weightage, most repeated past-paper topics, and generate custom mock question papers from real university PYQs.
      </p>
      <div class="gate-features">
        <span class="gate-chip">Unit Marks Weightage</span>
        <span class="gate-chip">High-Yield Topic Frequency</span>
        <span class="gate-chip">Mock Paper Generator</span>
      </div>
      <button @click="goToLogin" class="md-btn md-btn-filled">
        Sign in to Continue
      </button>
    </div>

    <!-- Loading -->
    <div v-else-if="loading" class="insights-loading">
      <div class="kpi-grid">
        <div v-for="i in 4" :key="i" class="md-skeleton" style="height: 86px; border-radius: 16px;" />
      </div>
      <div class="md-skeleton" style="height: 280px; border-radius: 18px; margin-top: 16px;" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="insight-card empty-insights">
      <p class="md-title-md" style="margin: 0 0 6px;">Could not load exam insights</p>
      <p class="md-label" style="margin: 0 0 16px;">{{ error }}</p>
      <button @click="fetchInsights" class="md-btn md-btn-outlined">Retry</button>
    </div>

    <!-- Empty (no analyzed PYQs yet) -->
    <div v-else-if="!insights?.has_insights" class="insight-card empty-insights">
      <Sparkles :size="36" style="color: var(--md-primary); opacity: 0.7; margin-bottom: 10px;" />
      <p class="md-title-md" style="margin: 0 0 6px;">Exam insights not generated yet</p>
      <p class="md-label" style="margin: 0 0 16px; max-width: 460px;">
        {{ insights?.pending_pyqs_count || 0 }} past paper(s) for this subject haven't been parsed into topic &amp; unit weightage yet.
      </p>
      <button
        v-if="auth.isAdmin && insights?.pending_pyqs_count > 0"
        @click="triggerAdminAnalysis"
        :disabled="analyzing"
        class="md-btn md-btn-filled"
      >
        {{ analyzing ? 'Queueing analysis...' : 'Analyze PYQs Now' }}
      </button>
    </div>

    <!-- Main Insights Dashboard -->
    <template v-else>
      <!-- Top Action Banner + KPIs -->
      <div class="insights-header-bar">
        <div>
          <div class="eyebrow">
            <Sparkles :size="14" />
            <span>AI-Extracted Syllabus &amp; PYQ Analytics</span>
          </div>
          <h2 class="section-heading">High-Yield Exam Intelligence</h2>
        </div>

        <div class="header-actions">
          <button
            @click="showInfo = !showInfo"
            class="md-btn md-btn-outlined btn-sm"
            :aria-expanded="showInfo"
          >
            <Info :size="15" />
            <span>{{ showInfo ? 'Hide Info' : 'How it works' }}</span>
          </button>
          <button
            v-if="auth.isAdmin && insights.pending_pyqs_count > 0"
            @click="triggerAdminAnalysis"
            :disabled="analyzing"
            class="md-btn md-btn-outlined btn-sm"
          >
            {{ analyzing ? 'Queueing...' : `Analyze ${insights.pending_pyqs_count} pending` }}
          </button>
          <button @click="openMockModal" class="md-btn md-btn-filled btn-sm">
            <FileSpreadsheet :size="15" />
            <span>Generate Mock Paper</span>
          </button>
        </div>
      </div>

      <!-- Info Callout -->
      <div v-if="showInfo" class="info-callout">
        <Info :size="16" class="info-icon" />
        <div class="info-body">
          <strong>About Exam Insights:</strong>
          Past university question papers for this subject are parsed into individual questions with marks and mapped to syllabus units.
          <strong>Unit Weightage</strong> shows the percentage share of total marks per unit, <strong>Most Repeated Topics</strong> ranks concepts by how many exam years they appeared in, and <strong>Generate Mock Paper</strong> assembles deduplicated real PYQs into a printable practice sheet.
        </div>
      </div>

      <!-- KPI Strip -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">Papers Analyzed</span>
          <strong class="kpi-value">{{ insights.papers_analyzed }}</strong>
          <span class="kpi-sub">{{ yearsSpanLabel }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Questions Indexed</span>
          <strong class="kpi-value">{{ insights.total_questions }}</strong>
          <span class="kpi-sub">Across {{ insights.unit_weightage.length }} unit groups</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Highest-Weight Unit</span>
          <strong class="kpi-value">{{ topUnitLabel }}</strong>
          <span class="kpi-sub">{{ topUnitSub }}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Difficulty Mix</span>
          <strong class="kpi-value">{{ insights.difficulty_breakdown.medium }}M · {{ insights.difficulty_breakdown.hard }}H</strong>
          <span class="kpi-sub">{{ insights.difficulty_breakdown.easy }} easy conceptual</span>
        </div>
      </div>

      <!-- Chart + Unit Breakdown -->
      <div class="analytics-two-col">
        <div class="insight-card">
          <div class="card-head">
            <h3>Unit Marks Weightage</h3>
            <span class="card-pill">% of analyzed marks</span>
          </div>
          <div v-if="chartData" class="chart-wrap">
            <Bar :data="chartData" :options="chartOptions" />
          </div>
          <p v-else class="md-label">Not enough unit data to chart yet.</p>
        </div>

        <div class="insight-card">
          <div class="card-head">
            <h3>Syllabus Unit Breakdown</h3>
            <span class="card-pill">Avg marks / paper</span>
          </div>
          <div class="unit-list">
            <div v-for="u in insights.unit_weightage" :key="u.unit_number ?? 'unassigned'" class="unit-row">
              <div class="unit-row-top">
                <span class="unit-name">
                  <span class="unit-badge">{{ u.unit_number ? `U${u.unit_number}` : 'GEN' }}</span>
                  {{ u.title }}
                </span>
                <span class="unit-pct">{{ u.weightage_pct }}%</span>
              </div>
              <div class="unit-bar-track">
                <div class="unit-bar-fill" :style="{ width: Math.min(u.weightage_pct, 100) + '%' }" />
              </div>
              <div class="unit-row-meta">
                <span>{{ u.question_count }} questions</span>
                <span>Avg {{ u.avg_marks_per_paper }} marks / paper</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- High-Yield Topics -->
      <div class="insight-card" style="margin-top: 16px;">
        <div class="card-head">
          <div>
            <h3>Most Repeated Topics</h3>
            <p class="card-sub">Click any topic to inspect real past questions and open the source PDF.</p>
          </div>
          <span class="card-pill">{{ insights.high_yield_topics.length }} topics</span>
        </div>

        <div class="topics-list">
          <div
            v-for="t in visibleTopics"
            :key="t.topic"
            class="topic-item"
            :class="{ expanded: expandedTopic === t.topic }"
          >
            <button class="topic-trigger" @click="toggleTopic(t.topic)">
              <div class="topic-left">
                <span class="topic-title">{{ t.topic }}</span>
                <div class="topic-chips">
                  <span class="freq-badge" :class="freqClass(t.papers_ratio)">
                    {{ t.year_count }}/{{ t.papers_analyzed }} papers
                  </span>
                  <span v-if="t.avg_marks" class="meta-chip">Avg {{ t.avg_marks }}m</span>
                  <span v-for="un in t.unit_numbers" :key="un" class="meta-chip">Unit {{ un }}</span>
                </div>
              </div>
              <ChevronDown :size="16" class="chevron" />
            </button>

            <div v-if="expandedTopic === t.topic" class="topic-questions">
              <div v-for="q in t.questions" :key="q.id" class="q-row">
                <div class="q-meta">
                  <span class="q-year">{{ q.year || 'PYQ' }}</span>
                  <span v-if="q.question_number" class="q-num">Q{{ q.question_number }}</span>
                  <span v-if="q.marks" class="q-marks">{{ q.marks }} marks</span>
                  <span class="q-diff" :class="'diff-' + q.difficulty">{{ q.difficulty }}</span>
                  <a
                    v-if="q.resource_url"
                    :href="q.resource_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="q-pdf-link"
                  >
                    Open PDF <ExternalLink :size="12" />
                  </a>
                </div>
                <p class="q-text">{{ q.question_text }}</p>
              </div>
            </div>
          </div>
        </div>

        <button
          v-if="insights.high_yield_topics.length > 8"
          @click="showAllTopics = !showAllTopics"
          class="md-btn md-btn-outlined btn-sm"
          style="margin-top: 12px;"
        >
          {{ showAllTopics ? 'Show fewer topics' : `Show all ${insights.high_yield_topics.length} topics` }}
        </button>
      </div>
    </template>

    <!-- Mock / Practice Paper Generator Modal -->
    <Teleport to="body">
      <div v-if="mockModalOpen" class="modal-backdrop" @click.self="closeMockModal">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Generate Practice or Mock Paper">
          <div class="modal-header no-print">
            <div>
              <h3 style="margin: 0; font-size: 17px;">Generate Practice / Mock Paper</h3>
              <p class="card-sub" style="margin: 2px 0 0;">Built from real past university papers — generate a fresh set of questions anytime.</p>
            </div>
            <button @click="closeMockModal" class="icon-close-btn" aria-label="Close">
              <X :size="18" />
            </button>
          </div>

        <!-- Controls -->
        <div class="mock-controls no-print">
          <div class="control-group">
            <label>Mode</label>
            <div class="mode-pills">
              <button
                v-for="m in mockModes"
                :key="m.value"
                @click="mockMode = m.value"
                class="mode-pill"
                :class="{ active: mockMode === m.value }"
              >
                {{ m.label }}
              </button>
            </div>
          </div>

          <div v-if="mockMode === 'unit_practice' && availableUnits.length" class="control-group">
            <label>Filter Syllabus Units</label>
            <div class="mode-pills">
              <button
                v-for="u in availableUnits"
                :key="u.unit_number"
                @click="toggleUnitSelection(u.unit_number)"
                class="mode-pill"
                :class="{ active: selectedUnits.includes(u.unit_number) }"
              >
                Unit {{ u.unit_number }}
              </button>
            </div>
          </div>

          <div class="control-row">
            <div class="control-group" style="flex: 1;">
              <label>Target Marks</label>
              <select v-model.number="targetMarks" class="marks-select">
                <option :value="30">30 Marks (Quick Set)</option>
                <option :value="50">50 Marks (Mid-Term)</option>
                <option :value="75">75 Marks (Full University Paper)</option>
                <option :value="100">100 Marks (Extended)</option>
              </select>
            </div>

            <button @click="generateMockPaper" :disabled="generatingMock" class="md-btn md-btn-filled btn-sm">
              <Loader2 v-if="generatingMock" :size="15" class="spin-ico" />
              <RefreshCw v-else :size="15" />
              <span>{{ generatingMock ? 'Generating...' : (mockPaper ? 'Generate New Set' : 'Build Paper') }}</span>
            </button>
            <button v-if="mockPaper && !generatingMock" @click="printPaper" class="md-btn md-btn-outlined btn-sm">
              <Printer :size="15" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        <!-- Generated Paper Output -->
        <div v-if="generatingMock" class="mock-loader no-print">
          <div class="mock-loader-head">
            <Loader2 :size="20" class="spin-ico" style="color: var(--md-primary);" />
            <div>
              <div class="mock-loader-title">Generating a fresh mock paper...</div>
              <div class="mock-loader-sub">Selecting a new set of real university questions across syllabus units.</div>
            </div>
          </div>
          <div class="mock-loader-skeletons">
            <div v-for="i in 4" :key="i" class="md-skeleton" style="height: 36px; border-radius: 10px;" />
          </div>
        </div>
        <div v-else-if="mockError" class="mock-error no-print">{{ mockError }}</div>
        <div v-else-if="mockPaper" class="mock-paper-sheet">
          <!-- AceDCA Brand Header -->
          <div class="sheet-brand-bar">
            <div class="sheet-brand-left">
              <img src="/logo.svg" alt="AceDCA" class="sheet-brand-logo" />
              <div>
                <div class="sheet-brand-name">AceDCA</div>
                <div class="sheet-brand-sub">Academic Resource Hub · acedca.dev-gera.tech</div>
              </div>
            </div>
            <div class="sheet-brand-badge">Practice Question Paper</div>
          </div>

          <div class="sheet-header">
            <div class="sheet-title">
              {{ mockPaper.subject?.name }}
              <span v-if="mockPaper.subject?.code" class="sheet-code">({{ mockPaper.subject.code }})</span>
            </div>
            <div class="sheet-meta">
              <span>Mode: {{ mockPaper.mode.replace('_', ' ') }}</span>
              <span>·</span>
              <span>{{ mockPaper.question_count }} Questions</span>
              <span>·</span>
              <span>Maximum Marks: {{ mockPaper.actual_marks }}</span>
            </div>
          </div>

          <div v-for="sec in mockPaper.sections" :key="sec.title" class="sheet-section">
            <h4 class="section-title">{{ sec.title }}</h4>
            <p class="section-desc">{{ sec.description }}</p>
            <ol class="sheet-questions">
              <li v-for="q in sec.questions" :key="q.id" class="sheet-q">
                <div class="sheet-q-body">
                  <span class="sheet-q-text">{{ q.question_text }}</span>
                  <span class="sheet-q-tags">
                    <span v-if="q.marks" class="q-marks">[{{ q.marks }} Marks]</span>
                    <span v-if="q.year" class="q-year">{{ q.year }}</span>
                    <span v-if="q.unit_number" class="meta-chip">U{{ q.unit_number }}</span>
                  </span>
                </div>
              </li>
            </ol>
          </div>

          <div class="sheet-footer">
            <span>Generated via <strong>AceDCA</strong> · acedca.dev-gera.tech</span>
            <span>Compiled from real university Previous Year Questions</span>
          </div>
        </div>
      </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, inject, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js'
import {
  ChevronDown,
  ExternalLink,
  FileSpreadsheet,
  Info,
  Loader2,
  Lock,
  Printer,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const props = defineProps({
  subjectId: { type: String, required: true },
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const ui = useUIStore()
const showToast = inject('showToast', () => {})

const loading = ref(false)
const error = ref('')
const requiresLogin = ref(false)
const insights = ref(null)
const analyzing = ref(false)
const expandedTopic = ref(null)
const showAllTopics = ref(false)
const showInfo = ref(true)

// Mock paper state
const mockModalOpen = ref(false)
const mockMode = ref('full_mock')
const selectedUnits = ref([])
const targetMarks = ref(75)
const generatingMock = ref(false)
const mockError = ref('')
const mockPaper = ref(null)
const previousQuestionIds = ref([])

const mockModes = [
  { value: 'full_mock', label: 'Full Balanced Mock' },
  { value: 'high_yield', label: 'High-Yield Only' },
  { value: 'unit_practice', label: 'By Unit' },
]

function goToLogin() {
  router.push({ name: 'login', query: { redirect: route.fullPath } })
}

async function fetchInsights() {
  if (!props.subjectId) return
  if (!auth.isLoggedIn) {
    requiresLogin.value = true
    loading.value = false
    return
  }
  requiresLogin.value = false
  loading.value = true
  error.value = ''
  try {
    const res = await axios.get(`/api/subjects/${props.subjectId}/pyq-insights`)
    insights.value = res.data
    if (res.data?.high_yield_topics?.length) {
      expandedTopic.value = res.data.high_yield_topics[0].topic
    }
  } catch (err) {
    if (err.response?.status === 401) {
      requiresLogin.value = true
    } else {
      error.value = err.response?.data?.error || 'Failed to fetch PYQ insights.'
    }
  } finally {
    loading.value = false
  }
}

async function triggerAdminAnalysis() {
  analyzing.value = true
  try {
    const res = await axios.post(`/api/admin/subjects/${props.subjectId}/analyze-pyqs`)
    showToast(res.data.message || 'Analysis queued in background', 'success')
  } catch (err) {
    showToast(err.response?.data?.error || 'Could not start analysis', 'error')
  } finally {
    analyzing.value = false
  }
}

function toggleTopic(topic) {
  expandedTopic.value = expandedTopic.value === topic ? null : topic
}

function freqClass(ratio) {
  if (ratio >= 0.7) return 'freq-hot'
  if (ratio >= 0.4) return 'freq-warm'
  return 'freq-cool'
}

const yearsSpanLabel = computed(() => {
  const yrs = insights.value?.years || []
  if (!yrs.length) return 'All available years'
  return yrs.length === 1 ? `${yrs[0]}` : `${yrs[0]} – ${yrs[yrs.length - 1]}`
})

const topUnit = computed(() => {
  const list = insights.value?.unit_weightage || []
  if (!list.length) return null
  return [...list].sort((a, b) => b.weightage_pct - a.weightage_pct)[0]
})

const topUnitLabel = computed(() => {
  if (!topUnit.value) return '—'
  return topUnit.value.unit_number ? `Unit ${topUnit.value.unit_number}` : 'General'
})

const topUnitSub = computed(() => {
  if (!topUnit.value) return ''
  return `${topUnit.value.weightage_pct}% share · ${topUnit.value.title}`
})

const visibleTopics = computed(() => {
  const list = insights.value?.high_yield_topics || []
  return showAllTopics.value ? list : list.slice(0, 8)
})

const availableUnits = computed(() =>
  (insights.value?.unit_weightage || []).filter(u => u.unit_number != null)
)

const isDark = computed(() => {
  if (ui.theme === 'system') return window.matchMedia('(prefers-color-scheme: dark)').matches
  return ui.theme === 'dark'
})

const chartData = computed(() => {
  const list = (insights.value?.unit_weightage || []).filter(u => u.question_count > 0)
  if (!list.length) return null
  return {
    labels: list.map(u => (u.unit_number ? `Unit ${u.unit_number}` : 'General')),
    datasets: [
      {
        label: 'Weightage (%)',
        data: list.map(u => u.weightage_pct),
        backgroundColor: [
          'rgba(129, 140, 248, 0.85)',
          'rgba(167, 139, 250, 0.85)',
          'rgba(52, 211, 153, 0.85)',
          'rgba(251, 191, 36, 0.85)',
          'rgba(96, 165, 250, 0.85)',
          'rgba(244, 114, 182, 0.85)',
        ],
        borderRadius: 8,
        maxBarThickness: 44,
      },
    ],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: ctx => `${ctx.parsed.y}% of analyzed exam marks`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: isDark.value ? '#A0A0C0' : '#4B5563', font: { size: 12 } },
    },
    y: {
      beginAtZero: true,
      suggestedMax: 50,
      grid: { color: isDark.value ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' },
      ticks: {
        color: isDark.value ? '#A0A0C0' : '#4B5563',
        callback: val => `${val}%`,
      },
    },
  },
}))

function openMockModal() {
  mockModalOpen.value = true
  if (!mockPaper.value) {
    generateMockPaper()
  }
}

function closeMockModal() {
  mockModalOpen.value = false
}

function handleModalKeydown(e) {
  if (e.key === 'Escape' && mockModalOpen.value) {
    closeMockModal()
  }
}

watch(mockModalOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  document.body.classList.toggle('mock-modal-open', open)
})

function toggleUnitSelection(unitNum) {
  const idx = selectedUnits.value.indexOf(unitNum)
  if (idx === -1) selectedUnits.value.push(unitNum)
  else selectedUnits.value.splice(idx, 1)
}

async function generateMockPaper() {
  generatingMock.value = true
  mockError.value = ''
  try {
    const res = await axios.post(`/api/subjects/${props.subjectId}/mock-paper`, {
      mode: mockMode.value,
      unit_numbers: mockMode.value === 'unit_practice' ? selectedUnits.value : [],
      total_marks: targetMarks.value,
      exclude_ids: previousQuestionIds.value,
    })
    mockPaper.value = res.data
    const newIds = (res.data.sections || []).flatMap(s => (s.questions || []).map(q => q.id))
    previousQuestionIds.value = newIds
  } catch (err) {
    mockError.value = err.response?.data?.error || 'Failed to generate mock paper.'
  } finally {
    generatingMock.value = false
  }
}

function printPaper() {
  window.print()
}

watch(() => props.subjectId, () => {
  mockPaper.value = null
  previousQuestionIds.value = []
  expandedTopic.value = null
  showAllTopics.value = false
  fetchInsights()
})

watch(() => auth.isLoggedIn, (loggedIn) => {
  if (loggedIn) {
    fetchInsights()
  } else {
    insights.value = null
    requiresLogin.value = true
  }
})

onMounted(() => {
  document.addEventListener('keydown', handleModalKeydown)
  fetchInsights()
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleModalKeydown)
  document.body.style.overflow = ''
  document.body.classList.remove('mock-modal-open')
})
</script>

<style scoped>
.insights-root { display: flex; flex-direction: column; gap: 16px; }
.insight-card {
  background: var(--md-surface-container);
  border: 1px solid rgba(var(--md-outline-rgb), 0.14);
  border-radius: 18px;
  padding: 20px;
}
.empty-insights,
.login-gate {
  display: flex; flex-direction: column; align-items: center; text-align: center;
  padding: 52px 24px;
}
.lock-badge {
  width: 52px; height: 52px; border-radius: 16px; margin-bottom: 14px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(var(--md-primary-rgb), 0.14); color: var(--md-primary);
}
.gate-title { margin: 0 0 8px; font-size: 18px; font-weight: 700; color: var(--md-on-surface); }
.gate-desc { margin: 0 0 16px; max-width: 480px; font-size: 13.5px; color: var(--md-on-surface-variant); line-height: 1.55; }
.gate-features { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 20px; }
.gate-chip {
  font-size: 11.5px; font-weight: 600; padding: 4px 10px; border-radius: 99px;
  background: var(--md-surface-container-low); color: var(--md-on-surface);
  border: 1px solid rgba(var(--md-outline-rgb), 0.18);
}

.info-callout {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 12px 16px; border-radius: 14px;
  background: rgba(var(--md-primary-rgb), 0.08);
  border: 1px solid rgba(var(--md-outline-rgb), 0.2);
  font-size: 12.5px; line-height: 1.55; color: var(--md-on-surface-variant);
}
.info-callout strong { color: var(--md-on-surface); }
.info-icon { color: var(--md-primary); flex-shrink: 0; margin-top: 2px; }

.insights-header-bar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
}
.eyebrow {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
  color: var(--md-primary);
}
.section-heading {
  margin: 4px 0 0; font-size: 20px; font-weight: 700; color: var(--md-on-surface);
}
.header-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.btn-sm { padding: 8px 14px; font-size: 13px; display: inline-flex; align-items: center; gap: 6px; }

.kpi-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;
}
@media (min-width: 900px) {
  .kpi-grid { grid-template-columns: repeat(4, 1fr); }
}
.kpi-card {
  background: var(--md-surface-container);
  border: 1px solid rgba(var(--md-outline-rgb), 0.14);
  border-radius: 16px;
  padding: 16px;
  display: flex; flex-direction: column; gap: 4px;
}
.kpi-label { font-size: 12px; color: var(--md-on-surface-variant); font-weight: 500; }
.kpi-value { font-size: 22px; font-weight: 700; color: var(--md-on-surface); line-height: 1.2; }
.kpi-sub { font-size: 11.5px; color: var(--md-on-surface-variant); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.analytics-two-col {
  display: grid; grid-template-columns: 1fr; gap: 16px;
}
@media (min-width: 900px) {
  .analytics-two-col { grid-template-columns: 1.15fr 1fr; }
}

.card-head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px;
}
.card-head h3 { margin: 0; font-size: 15px; font-weight: 700; color: var(--md-on-surface); }
.card-sub { margin: 3px 0 0; font-size: 12px; color: var(--md-on-surface-variant); }
.card-pill {
  font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 99px;
  background: rgba(var(--md-primary-rgb), 0.12); color: var(--md-primary); white-space: nowrap;
}

.chart-wrap { height: 240px; position: relative; }

.unit-list { display: flex; flex-direction: column; gap: 12px; }
.unit-row-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 5px; }
.unit-name {
  font-size: 13px; font-weight: 600; color: var(--md-on-surface);
  display: flex; align-items: center; gap: 8px; min-width: 0;
}
.unit-badge {
  font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700;
  padding: 2px 7px; border-radius: 6px;
  background: var(--md-primary-container); color: var(--md-on-primary-container);
}
.unit-pct { font-size: 13px; font-weight: 700; color: var(--md-primary); }
.unit-bar-track {
  height: 7px; border-radius: 99px; background: var(--md-surface-container-high); overflow: hidden;
}
.unit-bar-fill {
  height: 100%; border-radius: 99px;
  background: linear-gradient(90deg, var(--md-primary), var(--md-tertiary));
}
.unit-row-meta {
  display: flex; justify-content: space-between; margin-top: 4px;
  font-size: 11.5px; color: var(--md-on-surface-variant);
}

.topics-list { display: flex; flex-direction: column; gap: 8px; }
.topic-item {
  border-radius: 12px;
  background: var(--md-surface-container-low);
  border: 1px solid rgba(var(--md-outline-rgb), 0.12);
  overflow: hidden;
}
.topic-trigger {
  width: 100%; background: transparent; border: none; padding: 12px 14px;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  cursor: pointer; text-align: left; color: var(--md-on-surface);
}
.topic-left { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; flex: 1; }
.topic-title { font-size: 14px; font-weight: 600; }
.topic-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.chevron { color: var(--md-on-surface-variant); transition: transform 180ms ease; flex-shrink: 0; }
.topic-item.expanded .chevron { transform: rotate(180deg); }

.freq-badge {
  font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 99px;
}
.freq-hot { background: rgba(52, 211, 153, 0.18); color: var(--md-success); }
.freq-warm { background: rgba(251, 191, 36, 0.18); color: var(--md-warning); }
.freq-cool { background: rgba(var(--md-primary-rgb), 0.15); color: var(--md-primary); }
.meta-chip {
  font-size: 11px; padding: 2px 7px; border-radius: 6px;
  background: var(--md-surface-container-high); color: var(--md-on-surface-variant);
}

.topic-questions {
  border-top: 1px solid rgba(var(--md-outline-rgb), 0.12);
  padding: 10px 14px;
  display: flex; flex-direction: column; gap: 10px;
}
.q-row { padding: 8px 10px; border-radius: 10px; background: var(--md-surface-container); }
.q-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 5px; font-size: 11.5px; }
.q-year { font-weight: 700; color: var(--md-primary); }
.q-num { font-family: 'JetBrains Mono', monospace; color: var(--md-on-surface-variant); }
.q-marks { font-weight: 600; color: var(--md-on-surface); }
.q-diff { text-transform: capitalize; font-size: 11px; padding: 1px 7px; border-radius: 99px; background: var(--md-surface-container-high); }
.q-pdf-link {
  margin-left: auto; display: inline-flex; align-items: center; gap: 4px;
  color: var(--md-primary); text-decoration: none; font-weight: 600;
}
.q-text { margin: 0; font-size: 13px; color: var(--md-on-surface); line-height: 1.5; }

/* Modal */
.modal-backdrop {
  position: fixed; inset: 0; z-index: 260;
  background: rgba(5, 5, 14, 0.72); backdrop-filter: blur(6px);
  display: flex; align-items: center; justify-content: center; padding: 16px;
  overscroll-behavior: contain;
  overflow: hidden;
}
.modal-panel {
  width: 100%; max-width: 780px; max-height: 88vh; overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  background: var(--md-surface-container);
  border: 1px solid rgba(var(--md-outline-rgb), 0.25);
  border-radius: 20px; padding: 22px;
}
.modal-header {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 16px;
}
.icon-close-btn {
  background: var(--md-surface-container-high); border: none; color: var(--md-on-surface);
  width: 32px; height: 32px; border-radius: 10px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
}

.mock-controls { display: flex; flex-direction: column; gap: 12px; margin-bottom: 18px; }
.control-group label { display: block; font-size: 12px; font-weight: 600; color: var(--md-on-surface-variant); margin-bottom: 6px; }
.mode-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.mode-pill {
  border: 1px solid rgba(var(--md-outline-rgb), 0.25);
  background: var(--md-surface-container-low); color: var(--md-on-surface);
  padding: 6px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 600; cursor: pointer;
}
.mode-pill.active {
  background: var(--md-primary); color: var(--md-on-primary); border-color: var(--md-primary);
}
.control-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; }
.marks-select {
  width: 100%; height: 36px; border-radius: 10px; padding: 0 10px;
  background: var(--md-surface-container-low); color: var(--md-on-surface);
  border: 1px solid rgba(var(--md-outline-rgb), 0.25);
}

.mock-error {
  padding: 12px; border-radius: 10px; background: rgba(248, 113, 113, 0.14); color: var(--md-error); font-size: 13px;
}

.spin-ico { animation: spin 0.9s linear infinite; }

.mock-loader {
  background: var(--md-surface-container-low);
  border: 1px solid rgba(var(--md-outline-rgb), 0.18);
  border-radius: 14px; padding: 20px;
}
.mock-loader-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.mock-loader-title { font-size: 14.5px; font-weight: 700; color: var(--md-on-surface); }
.mock-loader-sub { font-size: 12px; color: var(--md-on-surface-variant); margin-top: 2px; }
.mock-loader-skeletons { display: flex; flex-direction: column; gap: 10px; }

.mock-paper-sheet {
  background: var(--md-surface-container-low);
  border: 1px solid rgba(var(--md-outline-rgb), 0.18);
  border-radius: 14px; padding: 20px;
}
.sheet-brand-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding-bottom: 12px; margin-bottom: 12px;
  border-bottom: 2px solid rgba(var(--md-outline-rgb), 0.22);
}
.sheet-brand-left { display: flex; align-items: center; gap: 10px; }
.sheet-brand-logo { width: 28px; height: 28px; flex-shrink: 0; }
.sheet-brand-name { font-size: 15px; font-weight: 800; letter-spacing: -0.01em; color: var(--md-on-surface); }
.sheet-brand-sub { font-size: 11px; color: var(--md-on-surface-variant); }
.sheet-brand-badge {
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
  padding: 4px 10px; border-radius: 99px;
  background: rgba(var(--md-primary-rgb), 0.14); color: var(--md-primary);
}
.sheet-header { border-bottom: 1px solid rgba(var(--md-outline-rgb), 0.15); padding-bottom: 10px; margin-bottom: 14px; }
.sheet-title { font-size: 17px; font-weight: 700; color: var(--md-on-surface); }
.sheet-code { font-weight: 500; color: var(--md-on-surface-variant); font-size: 14px; }
.sheet-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12px; color: var(--md-on-surface-variant); text-transform: capitalize; margin-top: 4px; }
.sheet-section { margin-top: 16px; }
.section-title { margin: 0 0 2px; font-size: 14px; font-weight: 700; color: var(--md-primary); }
.section-desc { margin: 0 0 8px; font-size: 12px; color: var(--md-on-surface-variant); }
.sheet-questions { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 10px; }
.sheet-q { font-size: 13.5px; color: var(--md-on-surface); break-inside: avoid; page-break-inside: avoid; }
.sheet-q-body { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.sheet-q-text { flex: 1; line-height: 1.55; }
.sheet-q-tags { display: inline-flex; gap: 6px; flex-shrink: 0; font-size: 11.5px; }
.sheet-footer {
  margin-top: 22px; padding-top: 10px;
  border-top: 1px solid rgba(var(--md-outline-rgb), 0.16);
  display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px;
  font-size: 11px; color: var(--md-on-surface-variant);
}

@media print {
  .no-print { display: none !important; }
  .modal-backdrop {
    position: static !important;
    display: block !important;
    background: #ffffff !important;
    backdrop-filter: none !important;
    padding: 0 !important;
    overflow: visible !important;
  }
  .modal-panel {
    max-width: 100% !important;
    max-height: none !important;
    overflow: visible !important;
    padding: 0 !important;
    border: none !important;
    border-radius: 0 !important;
    background: #ffffff !important;
    color: #111827 !important;
  }
  .mock-paper-sheet {
    border: none !important;
    border-radius: 0 !important;
    background: #ffffff !important;
    color: #111827 !important;
    padding: 0 !important;
  }
  .sheet-brand-bar { border-bottom-color: #111827 !important; }
  .sheet-brand-name,
  .sheet-title,
  .sheet-q,
  .q-marks { color: #111827 !important; }
  .sheet-brand-sub,
  .sheet-code,
  .sheet-meta,
  .section-desc,
  .sheet-footer { color: #4b5563 !important; }
  .sheet-brand-badge {
    background: #eef2ff !important;
    color: #3730a3 !important;
    border: 1px solid #c7d2fe;
  }
  .section-title,
  .q-year { color: #3730a3 !important; }
  .meta-chip {
    background: #f3f4f6 !important;
    color: #374151 !important;
    border: 1px solid #d1d5db;
  }
  .sheet-header,
  .sheet-footer { border-color: #d1d5db !important; }
}
</style>
