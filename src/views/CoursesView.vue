<template>
  <div class="md-page">
    <AppBreadcrumb :breadcrumbs="[{ label: 'courses', path: '' }]" />

    <div class="md-container" style="padding-top: 32px; padding-bottom: 80px; display: flex; gap: 28px; align-items: flex-start; position: relative; z-index: 0;">
      <!-- ── Sidebar ── -->
      <aside class="filter-sidebar md-card" style="padding: 20px; width: 200px; flex-shrink: 0; position: sticky; top: 96px;">
        <p class="md-label" style="letter-spacing: 0.05em; text-transform: uppercase; margin: 0 0 12px;">Filters</p>

        <p class="md-micro" style="margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Duration</p>
        <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px;">
          <button
            v-for="opt in durationOpts"
            :key="opt.v"
            class="md-chip md-chip-toggle"
            :class="{ selected: filters.duration.includes(opt.v) }"
            @click="toggle(filters.duration, opt.v)"
          >{{ opt.l }}</button>
        </div>

        <div class="md-divider" style="margin-bottom: 16px;"></div>

        <p class="md-micro" style="margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Resource Types</p>
        <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 20px;">
          <button
            v-for="opt in typeOpts"
            :key="opt.v"
            class="md-chip md-chip-toggle"
            :class="{ selected: filters.types.includes(opt.v) }"
            @click="toggle(filters.types, opt.v)"
          >{{ opt.l }}</button>
        </div>

        <button @click="resetFilters" class="md-btn md-btn-ghost" style="padding: 6px 0; font-size: 12px; color: var(--md-primary); width: 100%; justify-content: flex-start;">
          Clear all filters
        </button>
      </aside>

      <!-- ── Main ── -->
      <main style="flex: 1; min-width: 0;">
        <div style="display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 16px; flex-wrap: wrap; gap: 8px;">
          <div>
            <h1 class="md-headline" style="margin: 0; font-size: 28px;">Courses</h1>
            <p class="md-micro" style="margin: 4px 0 0;" v-if="!loading">{{ filtered.length }} result{{ filtered.length !== 1 ? 's' : '' }}</p>
          </div>
        </div>

        <!-- MD3 Filled search input -->
        <div style="position: relative; margin-bottom: 24px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--md-on-surface-variant); pointer-events: none;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            v-model="search"
            class="md-filled-input"
            placeholder="Search courses..."
          />
        </div>

        <!-- Skeletons -->
        <div v-if="loading" class="courses-grid">
          <div class="course-card md-skeleton" style="height: 140px;"></div>
          <div class="course-card md-skeleton" style="height: 140px;"></div>
          <div class="course-card md-skeleton" style="height: 140px;"></div>
          <div class="course-card md-skeleton" style="height: 140px;"></div>
        </div>

        <!-- Course cards grid -->
        <div v-else-if="filtered.length" class="courses-grid">
          <RouterLink
            v-for="(c, idx) in filtered"
            :key="c.id"
            :to="`/courses/${c.slug}`"
            class="course-card md-card"
            :class="`stag-${Math.min(idx+1,6)}`"
          >
            <div class="cc-top">
              <h3 class="cc-title">{{ c.name }}</h3>
              <div class="cc-duration-badge">[{{ c.duration_years }}yr · {{ c.duration_years * 2 }}sem]</div>
            </div>
            <p class="cc-uni">{{ c.university_name }}</p>
            <div class="md-divider" style="margin: 12px 0;"></div>
            <div class="cc-bottom">
              <div style="display: flex; gap: 6px; align-items: center;">
                <span class="cc-chip"><span v-if="c.subject_count == null" class="cc-shimmer"></span><span v-else>{{ c.subject_count }}</span> subjects</span>
                <span class="cc-chip"><span v-if="c.resource_count == null" class="cc-shimmer"></span><span v-else>{{ c.resource_count }}</span> resources</span>
              </div>
              <span class="open-hint">Open &rarr;</span>
            </div>
          </RouterLink>
        </div>

        <!-- Empty -->
        <div v-else style="text-align: center; padding: 80px 0;">
          <div style="font-size: 52px; margin-bottom: 16px; opacity: 0.4;">🔍</div>
          <p class="md-title-md" style="margin: 0 0 8px;">No courses found</p>
          <p class="md-label" style="margin: 0 0 16px;">Try different keywords or clear your filters</p>
          <button @click="resetFilters" class="md-btn md-btn-outlined" style="padding: 8px 20px; font-size: 13px;">Clear filters</button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'

const courses = ref([])
const loading = ref(true)
const search  = ref('')
const filters = ref({ duration: [], types: [] })

const durationOpts = [{ v: 2, l: '2 Year' }, { v: 3, l: '3 Year' }, { v: 4, l: '4 Year' }]
const typeOpts     = [{ v: 'pyq', l: 'PYQs' }, { v: 'notes', l: 'Notes' }, { v: 'book', l: 'Books' }, { v: 'video', l: 'Videos' }]

function toggle(arr, val) {
  const i = arr.indexOf(val)
  i === -1 ? arr.push(val) : arr.splice(i, 1)
}
function resetFilters() { search.value = ''; filters.value = { duration: [], types: [] } }

const filtered = computed(() => {
  let list = courses.value
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(c => c.name.toLowerCase().includes(q) || c.university_name?.toLowerCase().includes(q))
  }
  if (filters.value.duration.length) list = list.filter(c => filters.value.duration.includes(c.duration_years))
  return list
})

onMounted(async () => {
  try { const r = await axios.get('/api/courses'); courses.value = r.data.courses ?? [] }
  finally { loading.value = false }
})
</script>

<style scoped>
@media (max-width: 768px) { .filter-sidebar { display: none; } }

.courses-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px;
}
@media (max-width: 640px) {
  .courses-grid { grid-template-columns: 1fr; }
}

.md-filled-input {
  width: 100%; height: 48px;
  padding: 0 16px 0 44px;
  background: var(--md-surface-container-low);
  border: none;
  border-bottom: 2px solid var(--md-outline-variant);
  border-radius: 12px 12px 0 0;
  font-family: inherit; font-size: 15px; color: var(--md-on-surface);
  transition: all 200ms ease; outline: none;
}
.md-filled-input:focus {
  border-bottom-color: var(--md-primary);
  background: var(--md-surface-container);
}

.course-card {
  padding: 20px;
  display: block;
  text-decoration: none;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(79,70,229,0.06);
  position: relative;
  z-index: 0;
  isolation: auto;
  transition: transform 200ms ease, box-shadow 200ms ease !important;
}
@media (max-width: 639px) { .course-card { padding: 16px; } }

.cc-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 4px; }
.cc-title { font-size: 15px; font-weight: 600; line-height: 1.35; color: var(--md-on-surface); margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cc-uni { font-size: 12px; color: var(--md-on-surface-variant); margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: 0.8; }
.cc-duration-badge { font-size: 11px; background: var(--md-secondary-container); color: var(--md-primary); padding: 2px 8px; border-radius: 999px; flex-shrink: 0; font-family: 'Inter', system-ui; font-weight: 500; }

.cc-bottom { display: flex; align-items: center; justify-content: space-between; }
.cc-chip { font-size: 11px; background: var(--md-surface-container-low); color: var(--md-on-surface-variant); padding: 4px 10px; border-radius: 999px; }
.open-hint { color: var(--md-primary); font-size: 13px; font-weight: 600; opacity: 0; transition: opacity 200ms ease, transform 200ms ease; }

.course-card:hover { transform: translateY(-4px) !important; z-index: 10; box-shadow: 0 8px 16px rgba(79,70,229,0.12); }
.course-card:hover .open-hint { opacity: 1; transform: translateX(4px); }
.course-card:active { transform: scale(0.98) !important; z-index: 10; }

.cc-shimmer { display: inline-block; width: 12px; height: 12px; background: var(--md-outline-variant); border-radius: 10px; animation: pulse 1.5s infinite; }
@keyframes pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
</style>
