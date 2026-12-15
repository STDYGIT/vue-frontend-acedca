<template>
  <div class="md-page">
    <!-- 1. Breadcrumb -->
    <AppBreadcrumb :breadcrumbs="breadcrumbsList" />

    <!-- 2. Subject Identity Card (scrolls off-screen naturally) -->
    <div class="subject-identity-card">
      <div class="identity-content">
          <!-- Subject icon pill -->
          <div class="subject-icon-pill">{{ subjectIconString }}</div>
          
          <!-- Text details -->
          <div class="subject-details">
            <div class="subject-name" :title="store.currentSubject?.name">{{ store.currentSubject?.name }}</div>
            <div class="subject-meta">
              <span v-if="store.currentSubject?.semester_label" class="meta-item">{{ store.currentSubject.semester_label }}</span>
              <span v-if="store.currentSubject?.code" class="meta-item"><span class="meta-dot">·</span>{{ store.currentSubject.code }}</span>
              <span class="meta-item"><span class="meta-dot">·</span><span :class="{ 'meta-highlight': store.resources.length > 0 }">{{ store.resources.length }} resources</span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Filter Pills -->
      <div class="filter-pill-bar">
        <div class="filter-content">
          <div ref="tabsContainer" class="md-filter-tabs pill-scroller">
            <div v-if="indicatorStyle.width" class="md-filter-indicator" :style="indicatorStyle" />
            <button
              v-for="tab in filterTabs"
              :key="tab.value"
              ref="tabEls"
              class="md-filter-tab"
              :class="{ active: store.filters.type === tab.value }"
              @click="switchTab(tab.value)"
            >
              {{ tab.label }}
              <span v-if="tab.count !== null" class="md-filter-count">{{ tab.count }}</span>
            </button>
          </div>
          
          <!-- Optional smaller year select dropdown -->
          <Transition name="slide-in">
            <select
              v-if="store.filters.type === 'pyq' && store.availableYears.length"
              :value="store.filters.year"
              @change="e => store.setFilter('year', e.target.value || null)"
              class="md-input-rounded year-select-pill"
            >
              <option value="">All Years</option>
              <option v-for="y in store.availableYears" :key="y" :value="y">{{ y }}</option>
            </select>
          </Transition>
        </div>
      </div>

    <!-- ── Main Content Area ────────────────────────── -->
    <div class="md-container content-root" style="padding-bottom: 80px;">
      <!-- Exam Insights / Topic Weightage Tab -->
      <ExamInsightsPanel
        v-if="store.filters.type === 'insights'"
        :subject-id="route.params.subjectId"
      />

      <!-- Loading skeletons -->
      <div v-else-if="store.loading" class="resource-grid">
        <div v-for="i in 6" :key="i" class="md-skeleton" style="height: 120px; border-radius: 16px;"></div>
      </div>

      <!-- Resource list — Now a dynamic grid for large screens -->
      <div v-else-if="store.filteredResources.length" class="resource-grid">
        <ResourceCard
          v-for="(res, i) in store.filteredResources"
          :key="res.id"
          :resource="res"
          :class="`stag-${Math.min(i+1,6)}`"
          class="compact-resource"
        />
      </div>

      <!-- Empty state -->
      <div v-else class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="none" :stroke="'var(--md-primary)'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 16px; opacity: 0.45;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <p class="md-title-md" style="margin: 0 0 6px;">
          {{ store.resources.length ? 'Nothing here for this filter' : 'No resources yet' }}
        </p>
        <p class="md-label" style="margin: 0 0 16px;">
          {{ store.resources.length ? 'Try a different type or year' : 'Check back later for uploads' }}
        </p>
        <button v-if="store.resources.length" @click="store.resetFilters()" class="md-btn md-btn-outlined" style="padding: 8px 20px; font-size: 13px;">Clear filter</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useResourceStore } from '@/stores/resources'
import { useBookmarkStore } from '@/stores/bookmarks'
import { useAuthStore } from '@/stores/auth'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'
import ResourceCard from '@/components/ResourceCard.vue'
import ExamInsightsPanel from '@/components/ExamInsightsPanel.vue'

const route     = useRoute()
const store     = useResourceStore()
const bookmarks = useBookmarkStore()
const auth      = useAuthStore()

const tabEls         = ref([])
const indicatorStyle = ref({})

// Breadcrumb: show semester label when available from subject data
const semLabel = computed(() => store.currentSubject?.semester_label ?? `sem-${route.params.semId}`)

const breadcrumbsList = computed(() => {
  const list = [
    { label: 'courses',    path: '/courses' },
    { label: route.params.courseSlug, path: `/courses/${route.params.courseSlug}` },
    { label: semLabel.value, path: `/courses/${route.params.courseSlug}/${route.params.semId}` },
    { label: store.currentSubject?.name ?? '...', path: '' }
  ]
  return list
})

const typeCounts = computed(() => {
  const res = store.resources
  return {
    pyq:      res.filter(r => r.resource_type === 'pyq').length,
    notes:    res.filter(r => r.resource_type === 'notes').length,
    book:     res.filter(r => r.resource_type === 'book').length,
    video:    res.filter(r => r.resource_type === 'video').length,
    syllabus: res.filter(r => r.resource_type === 'syllabus').length,
  }
})

const filterTabs = computed(() => [
  { label: 'All',      value: 'all',      count: store.resources.length },
  { label: 'PYQs',     value: 'pyq',      count: typeCounts.value.pyq },
  { label: 'Notes',    value: 'notes',    count: typeCounts.value.notes },
  { label: 'Books',    value: 'book',     count: typeCounts.value.book },
  { label: 'Videos',   value: 'video',    count: typeCounts.value.video },
  { label: 'Syllabus', value: 'syllabus', count: typeCounts.value.syllabus },
  ...(typeCounts.value.pyq > 0 ? [{ label: 'Exam Insights', value: 'insights', count: null }] : []),
].filter(t => t.value === 'all' || t.value === 'insights' || t.count > 0))

async function switchTab(val) {
  store.setFilter('type', val)
  await nextTick()
  moveIndicator()
}

function moveIndicator() {
  const idx = filterTabs.value.findIndex(t => t.value === store.filters.type)
  const el  = tabEls.value[idx]
  if (!el) return
  indicatorStyle.value = {
    left:   el.offsetLeft + 'px',
    top:    el.offsetTop  + 'px',
    width:  el.offsetWidth  + 'px',
    height: el.offsetHeight + 'px',
  }
}

watch(() => store.filters.type, () => nextTick(moveIndicator))
watch(filterTabs, () => nextTick(moveIndicator))

// If navigating to a different subject without unmounting
watch(() => route.params.subjectId, async (id) => {
  if (!id) return
  store.resetFilters()
  await store.fetchResources(id)
  if (auth.isLoggedIn) bookmarks.fetchBookmarks()
  await nextTick()
  moveIndicator()
})

onMounted(async () => {
  store.resetFilters()
  await store.fetchResources(route.params.subjectId)
  if (auth.isLoggedIn) bookmarks.fetchBookmarks()
  await nextTick()
  moveIndicator()
})

onUnmounted(() => {
  store.resetFilters()
})

const subjectIconString = computed(() => {
  const s = store.currentSubject
  if (!s) return '...'
  const str = s.code ? s.code : s.name
  return str.substring(0, 3).toUpperCase()
})
</script>

<style scoped>
/* ── Layout Containers ─────────────────────────────── */
.content-root {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px;
}

/* ── Subject Identity Card ──────────────────────────── */
.subject-identity-card {
  min-height: 84px;
  padding: 14px 0;
  background: var(--md-surface-container);
  border-bottom: 1px solid rgba(var(--md-outline-rgb), 0.08);
  display: flex;
  align-items: center;
}

.identity-content {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.subject-icon-pill {
  width: 42px; height: 42px;
  border-radius: 12px; flex-shrink: 0;
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  box-shadow: 0 4px 12px rgba(var(--md-primary-rgb), 0.15);
}

.subject-details { flex: 1; min-width: 0; }
.subject-name {
  font-size: 18px; font-weight: 700; color: var(--md-on-surface);
  line-height: 1.3; overflow-wrap: break-word;
}
.subject-meta {
  font-size: 12px; color: var(--md-on-surface-variant);
  display: flex; flex-wrap: wrap; align-items: center; gap: 2px 0; margin-top: 4px;
}
.meta-dot { margin: 0 8px; opacity: 0.4; }
.meta-highlight { color: var(--md-primary); font-weight: 600; }

/* ── Filter Pill Bar ────────────────────────────────── */
.filter-pill-bar {
  position: sticky;
  top: 64px;
  z-index: 100;
  background: var(--md-background);
  border-bottom: 1.5px solid rgba(var(--md-outline-rgb), 0.08);
}
.theme-admin .filter-pill-bar { top: 48px; }
.filter-content {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
  display: flex; align-items: center; justify-content: space-between;
  height: 52px;
}

.pill-scroller {
  flex: 1; min-width: 0;
  overflow-x: auto; scrollbar-width: none;
  display: flex; flex-wrap: nowrap;
  gap: 4px;
}
.pill-scroller::-webkit-scrollbar { display: none; }

.year-select-pill {
  width: auto; padding: 4px 12px; font-size: 13px; height: 32px;
  border-radius: 10px;
  border: 1px solid var(--md-outline-variant); background: var(--md-surface-container-low);
  color: var(--md-on-surface);
}

/* ── Resource Grid ────────────────────────────────── */
.resource-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 900px) {
  .resource-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.empty-state {
  text-align: center;
  padding: 100px 20px;
}

@media (max-width: 768px) {
  .subject-name { font-size: 16px; }
  .subject-identity-card { min-height: 72px; padding: 12px 0; }
  .identity-content, .filter-content { padding: 0 16px; }
  .content-root { padding: 18px 16px 80px; }
  .mobile-sticky-header { top: 52px; }
}

.slide-in-enter-active { transition: all 200ms ease; }
.slide-in-enter-from   { opacity: 0; transform: translateX(-8px); }
</style>
