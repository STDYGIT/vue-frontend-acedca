<template>
  <!-- Full-width overlay below navbar -->
  <div class="fixed top-14 left-0 right-0 z-[90]" style="background-color: var(--bg); border-bottom: 1px solid var(--border); box-shadow: 0 8px 24px rgba(0,0,0,0.08);">
    <div class="hub-container py-3">
      <!-- Search input -->
      <div class="flex items-center gap-3" style="border-bottom: 1px solid var(--border); padding-bottom: 12px;">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" :stroke="'var(--text-muted)'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          ref="inputEl"
          v-model="query"
          type="text"
          placeholder="Search subjects, topics, PYQs..."
          style="flex: 1; background: none; border: none; outline: none; font-size: 17px; color: var(--text-primary); font-family: inherit;"
        />
        <button @click="$emit('close')" class="hub-btn hub-btn-ghost" style="padding: 4px 8px; font-size: 12px; color: var(--text-muted);">ESC</button>
      </div>

      <!-- Results -->
      <div style="max-height: 380px; overflow-y: auto; padding-top: 8px;">
        <!-- No query state -->
        <template v-if="!query">
          <p style="font-size: 12px; font-weight: 500; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; padding: 8px 0 6px;">Popular</p>
          <div class="flex flex-wrap gap-2 pb-4">
            <button v-for="tag in popular" :key="tag" @click="query = tag" class="hub-badge hub-badge-gray hub-badge-pill" style="cursor: pointer; font-size: 13px;">{{ tag }}</button>
          </div>
        </template>

        <!-- Loading -->
        <template v-else-if="loading">
          <div v-for="i in 4" :key="i" class="hub-skeleton" style="height: 40px; margin-bottom: 6px;"></div>
        </template>

        <!-- Results -->
        <template v-else-if="results.length">
          <template v-for="group in groupedResults" :key="group.type">
            <p style="font-size: 11px; font-weight: 500; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; padding: 10px 0 4px;">{{ group.label }}</p>
            <RouterLink
              v-for="r in group.items"
              :key="r.id"
              :to="getRoute(r)"
              @click="$emit('close')"
              class="search-result-item"
            >
              <span style="font-size: 14px; font-weight: 500; color: var(--text-primary);">{{ r.title }}</span>
              <span v-if="r.subtitle" style="font-size: 12px; color: var(--text-muted); margin-left: auto; white-space: nowrap;">{{ r.subtitle }}</span>
              <span v-if="r.type !== 'subject'" class="hub-badge" :class="getTypeBadge(r.type)" style="margin-left: 8px;">{{ r.type }}</span>
            </RouterLink>
          </template>
        </template>

        <!-- Empty -->
        <template v-else-if="query">
          <p style="font-size: 14px; color: var(--text-muted); padding: 16px 0; text-align: center;">No results for "{{ query }}"</p>
        </template>
      </div>
    </div>
  </div>
  <!-- Backdrop -->
  <div class="fixed inset-0 z-[89]" style="background: rgba(0,0,0,0.2); backdrop-filter: blur(2px);" @click="$emit('close')" />
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import axios from 'axios'

const emit = defineEmits(['close'])
const query = ref('')
const results = ref([])
const loading = ref(false)
const inputEl = ref(null)
let debounceTimer = null

const popular = ['Maths I', 'AI', 'DBMS', 'Operating System', 'Data Structures']

const groupedResults = computed(() => {
  const groups = {}
  for (const r of results.value) {
    if (!groups[r.type]) groups[r.type] = []
    groups[r.type].push(r)
  }
  return Object.entries(groups).map(([type, items]) => ({
    type,
    label: type === 'subject' ? 'Subjects' : 'Resources',
    items,
  }))
})

function getRoute(r) {
  if (r.type === 'course') return `/courses/${r.slug}`
  return '/courses'
}

function getTypeBadge(type) {
  const map = { pyq: 'hub-badge-blue', video: 'hub-badge-blue', book: 'hub-badge-orange', syllabus: 'hub-badge-gray', notes: 'hub-badge-green' }
  return map[type] || 'hub-badge-gray'
}

watch(query, (val) => {
  clearTimeout(debounceTimer)
  if (!val || val.length < 2) { results.value = []; return }
  loading.value = true
  debounceTimer = setTimeout(async () => {
    try {
      const res = await axios.get('/api/search', { params: { q: val } })
      results.value = res.data.results || []
    } catch { results.value = [] }
    finally { loading.value = false }
  }, 250)
})

onMounted(() => { setTimeout(() => inputEl.value?.focus(), 50) })
</script>

<style scoped>
.search-result-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  text-decoration: none;
  transition: background-color 150ms ease;
  cursor: pointer;
}
.search-result-item:hover { background-color: var(--surface); }
</style>
