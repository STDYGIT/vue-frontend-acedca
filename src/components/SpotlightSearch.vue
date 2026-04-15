<template>
  <Teleport to="body">
    <div class="md-spotlight-overlay" @mousedown.self="$emit('close')">
      <div class="md-spotlight-panel">
        <div class="spotlight-drag-handle"></div>

        <!-- Search Input -->
        <div style="display:flex;align-items:center;gap:12px;padding:0 20px;height:64px;border-bottom:0.5px solid var(--md-outline-variant);">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" :stroke="'var(--md-primary)'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            ref="inputEl"
            v-model="query"
            class="spotlight-input"
            placeholder="Search subjects, PYQs, resources..."
            @keydown.arrow-down.prevent="moveHighlight(1)"
            @keydown.arrow-up.prevent="moveHighlight(-1)"
            @keydown.enter.prevent="activateHighlighted"
            @keydown.escape.prevent="$emit('close')"
          />
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <kbd class="kbd-pill">Esc</kbd>
          </div>
        </div>

        <!-- Results -->
        <div style="max-height:440px;overflow-y:auto;padding:8px;" class="results-scroll">

          <!-- Empty query: trending -->
          <template v-if="!query">
            <div class="group-label">Trending searches</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;padding:4px 8px 12px;">
              <button v-for="t in trending" :key="t" class="trending-chip" @click="query = t">{{ t }}</button>
            </div>
            <div class="group-label">Quick links</div>
            <button class="result-row" @click="navigate('/courses')">
              <div class="quick-link-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
              </div>
              <div><div class="result-title">All Courses</div><div class="result-sub">Browse all available courses</div></div>
            </button>
            <button class="result-row" @click="navigate('/bookmarks')">
              <div class="quick-link-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              </div>
              <div><div class="result-title">My Bookmarks</div><div class="result-sub">Saved resources</div></div>
            </button>
          </template>

          <!-- Loading -->
          <template v-else-if="loading">
            <div v-for="i in 5" :key="i" class="md-skeleton" style="height:46px;border-radius:10px;margin:3px 0;"></div>
          </template>

          <!-- Results -->
          <template v-else-if="hasResults">
            <!-- PYQs first -->
            <template v-if="results.pyqs?.length">
              <div class="group-label">
                <span class="md-chip md-chip-pyq" style="font-size:10px;padding:1px 8px;margin-right:6px;">PYQ</span>
                Previous Year Papers
              </div>
              <button
                v-for="(r, i) in results.pyqs"
                :key="`pyq-${r.id}`"
                class="result-row"
                :class="{ highlighted: highlightedIdx === getIdx('pyq', i) }"
                @click="navigate(r.route)"
                @mouseenter="highlightedIdx = getIdx('pyq', i)"
              >
                <div class="result-icon-box" style="background:rgba(129,140,248,0.15);color:var(--col-pyq,#818CF8);">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div style="flex:1;min-width:0;">
                  <div class="result-title">{{ r.title }}</div>
                  <div class="result-sub">{{ r.subject_name }} · {{ r.semester_label }}<span v-if="r.year"> · {{ r.year }}</span></div>
                </div>
                <span v-if="r.year" class="md-chip md-chip-book" style="font-size:10px;flex-shrink:0;">{{ r.year }}</span>
              </button>
            </template>

            <!-- Subjects -->
            <template v-if="results.subjects?.length">
              <div class="group-label">Subjects</div>
              <button
                v-for="(s, i) in results.subjects"
                :key="`sub-${s.id}`"
                class="result-row"
                :class="{ highlighted: highlightedIdx === getIdx('sub', i) }"
                @click="navigate(s.route)"
                @mouseenter="highlightedIdx = getIdx('sub', i)"
              >
                <div class="result-icon-box" style="background:var(--md-primary-container);color:var(--md-primary);">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                </div>
                <div style="flex:1;min-width:0;">
                  <div class="result-title">{{ s.name }}</div>
                  <div class="result-sub">{{ s.semester_label }}<span v-if="s.code"> · {{ s.code }}</span><span v-if="s.resource_count"> · {{ s.resource_count }} resources</span></div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--md-on-surface-variant);flex-shrink:0;"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </template>

            <!-- Other resources -->
            <template v-if="results.others?.length">
              <div class="group-label">Other Resources</div>
              <button
                v-for="(r, i) in results.others"
                :key="`other-${r.id}`"
                class="result-row"
                :class="{ highlighted: highlightedIdx === getIdx('other', i) }"
                @click="navigate(r.route)"
                @mouseenter="highlightedIdx = getIdx('other', i)"
              >
                <span class="md-chip" :class="`md-chip-${r.resource_type}`" style="font-size:10px;flex-shrink:0;">{{ r.resource_type }}</span>
                <div style="flex:1;min-width:0;">
                  <div class="result-title">{{ r.title }}</div>
                  <div class="result-sub">{{ r.subject_name }}</div>
                </div>
              </button>
            </template>

            <!-- Courses -->
            <template v-if="results.courses?.length">
              <div class="group-label">Courses</div>
              <button
                v-for="(c, i) in results.courses"
                :key="`crs-${c.id}`"
                class="result-row"
                :class="{ highlighted: highlightedIdx === getIdx('crs', i) }"
                @click="navigate(c.route)"
                @mouseenter="highlightedIdx = getIdx('crs', i)"
              >
                <div class="result-icon-box" style="background:var(--md-surface-container-low);color:var(--md-on-surface-variant);">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                </div>
                <div class="result-title">{{ c.name }}</div>
              </button>
            </template>
          </template>

          <!-- No results -->
          <template v-else>
            <div style="text-align:center;padding:40px 20px;">
              <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" :stroke="'var(--md-primary)'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4;margin-bottom:14px;display:block;margin:0 auto 14px;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <p class="md-title-md" style="margin:0 0 6px;">No results for "{{ query }}"</p>
              <p class="md-label" style="margin:0;">Try a subject name, topic, or semester</p>
            </div>
          </template>
        </div>

        <!-- Footer hints -->
        <div class="search-shortcuts-bar" style="border-top:0.5px solid var(--md-outline-variant);padding:8px 16px;display:flex;gap:16px;align-items:center;">
          <span class="md-micro" style="display:flex;gap:4px;align-items:center;"><kbd class="kbd-pill" style="font-size:9px;padding:1px 5px;">↑↓</kbd> navigate</span>
          <span class="md-micro" style="display:flex;gap:4px;align-items:center;"><kbd class="kbd-pill" style="font-size:9px;padding:1px 5px;">↵</kbd> open</span>
          <span class="md-micro" style="display:flex;gap:4px;align-items:center;"><kbd class="kbd-pill" style="font-size:9px;padding:1px 5px;">Esc</kbd> close</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const emit   = defineEmits(['close'])
const router = useRouter()

const query          = ref('')
const loading        = ref(false)
const results        = ref({})
const highlightedIdx = ref(-1)
const inputEl        = ref(null)

const trending = ['Data Structures', 'OS', 'DBMS', 'Networks', 'Maths III', 'AI']

const hasResults = computed(() =>
  (results.value.pyqs?.length   ||
   results.value.subjects?.length ||
   results.value.others?.length   ||
   results.value.courses?.length) > 0
)

// Flat list ordering for keyboard nav: pyqs → subjects → others → courses
const allFlat = computed(() => [
  ...(results.value.pyqs     ?? []).map(r => ({ ...r, _g: 'pyq' })),
  ...(results.value.subjects ?? []).map(r => ({ ...r, _g: 'sub' })),
  ...(results.value.others   ?? []).map(r => ({ ...r, _g: 'other' })),
  ...(results.value.courses  ?? []).map(r => ({ ...r, _g: 'crs' })),
])

function getIdx(group, localIdx) {
  const offset = {
    pyq:   0,
    sub:   (results.value.pyqs     ?? []).length,
    other: (results.value.pyqs     ?? []).length + (results.value.subjects ?? []).length,
    crs:   (results.value.pyqs     ?? []).length + (results.value.subjects ?? []).length + (results.value.others ?? []).length,
  }
  return offset[group] + localIdx
}

function moveHighlight(dir) {
  const max = allFlat.value.length - 1
  highlightedIdx.value = Math.max(-1, Math.min(max, highlightedIdx.value + dir))
}

function activateHighlighted() {
  const item = allFlat.value[highlightedIdx.value]
  if (item?.route) navigate(item.route)
  else emit('close')
}

function navigate(route) {
  if (!route) { emit('close'); return }
  router.push(route)
  emit('close')
}

let debounceTimer = null
watch(query, (val) => {
  clearTimeout(debounceTimer)
  if (!val.trim()) { results.value = {}; highlightedIdx.value = -1; return }
  loading.value = true
  debounceTimer = setTimeout(async () => {
    try {
      const r = await axios.get('/api/search', { params: { q: val.trim() } })
      results.value = r.data ?? {}
    } catch { results.value = {} }
    finally { loading.value = false; highlightedIdx.value = -1 }
  }, 150)
})

onMounted(() => nextTick(() => inputEl.value?.focus()))
</script>

<style scoped>
.spotlight-input {
  flex:1; background:transparent; border:none; outline:none;
  font-size:17px; color:var(--md-on-surface); font-family:'Inter',sans-serif; min-width:0;
}
.spotlight-input::placeholder { color:var(--md-on-surface-variant); }
.kbd-pill {
  font-family:'JetBrains Mono',monospace; font-size:10px;
  background:var(--md-surface-container-low); border:1px solid var(--md-outline-variant);
  border-radius:6px; padding:2px 8px; color:var(--md-on-surface-variant);
}

.spotlight-drag-handle {
  display: none;
}
@media (max-width: 639px) {
  .spotlight-drag-handle {
    display: block;
    width: 36px; height: 4px;
    background: rgba(100, 100, 120, 0.2);
    border-radius: 99px;
    margin: 8px auto 0;
  }
}

.quick-link-icon {
  width: 36px; height: 36px;
  background: var(--md-secondary-container);
  color: var(--md-primary);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.group-label {
  font-size: 11px; font-weight: 500; text-transform: none; letter-spacing: 0.5px;
  color: var(--md-on-surface-variant); padding: 10px 12px 6px;
  display: flex; align-items: center;
}
.result-row {
  width:100%; display:flex; align-items:center; gap:10px;
  padding:9px 12px; border-radius:12px; border:none; background:none;
  cursor:pointer; text-align:left; min-height:46px;
  transition:background 120ms ease;
}
.result-row:hover, .result-row.highlighted { background:var(--md-surface-container-low); }
.result-icon-box {
  width:28px; height:28px; border-radius:8px;
  display:flex; align-items:center; justify-content:center; flex-shrink:0;
}
.result-title { font-size:13px; font-weight:600; color:var(--md-on-surface); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.result-sub   { font-size:11px; color:var(--md-on-surface-variant); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.trending-chip {
  background: var(--md-secondary-container); color: var(--md-on-secondary);
  border: none; border-radius: 9999px; padding: 6px 14px; font-size: 13px;
  font-weight: 500; cursor: pointer; transition: all 120ms ease;
}
.trending-chip:hover { background: var(--md-primary); color: var(--md-on-primary); transform: scale(1.02); }
.trending-chip:active { transform: scale(0.97); }
.results-scroll { scrollbar-width:thin; scrollbar-color:var(--md-outline-variant) transparent; }
.results-scroll::-webkit-scrollbar { width:4px; }
.results-scroll::-webkit-scrollbar-thumb { background:var(--md-outline-variant); border-radius:9999px; }
</style>
