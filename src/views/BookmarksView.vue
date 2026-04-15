<template>
  <div class="md-page">
    <AppBreadcrumb :breadcrumbs="[{ label: 'bookmarks', path: '' }]" />

    <div class="md-container" style="padding-top: 40px; padding-bottom: 80px;">

      <!-- Not logged in -->
      <div v-if="!auth.isLoggedIn" style="display: flex; align-items: center; justify-content: center; min-height: 60vh;">
        <div class="md-card" style="max-width: 480px; width: 100%; padding: 56px 40px; border-radius: 48px; text-align: center;">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" :stroke="'var(--md-primary)'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 20px; opacity: 0.7;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <h1 class="md-headline" style="margin: 0 0 10px; font-size: 26px;">Your bookmarks live here</h1>
          <p class="md-label" style="margin: 0 0 32px;">Sign in to save and revisit resources anytime</p>
          <RouterLink to="/login" class="md-btn md-btn-shimmer md-btn-lg" style="width: 100%; justify-content: center; margin-bottom: 12px;">
            Sign in with Google
          </RouterLink>
          <RouterLink to="/courses" class="md-btn md-btn-ghost" style="width: 100%; justify-content: center;">
            Browse without signing in →
          </RouterLink>
        </div>
      </div>

      <!-- Logged in -->
      <template v-else>
        <h1 class="md-headline" style="margin: 0 0 8px; font-size: 28px;">My Bookmarks</h1>
        <p class="md-label" style="margin: 0 0 32px;">{{ totalCount }} saved resource{{ totalCount !== 1 ? 's' : '' }}</p>

        <!-- Loading -->
        <div v-if="loading" style="display: flex; flex-direction: column; gap: 20px;">
          <div v-for="i in 3" :key="i" class="md-card" style="padding: 20px; border-radius: 20px;">
            <div class="md-skeleton" style="height: 20px; width: 40%; margin-bottom: 12px; border-radius: 8px;"></div>
            <div class="md-skeleton" style="height: 80px; border-radius: 12px;"></div>
          </div>
        </div>

        <!-- Empty -->
        <div v-else-if="!totalCount" style="text-align: center; padding: 80px 0;">
          <svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="none" :stroke="'var(--md-primary)'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 16px; opacity: 0.4;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <p class="md-title-md" style="margin: 0 0 8px;">Nothing saved yet</p>
          <p class="md-label" style="margin: 0 0 20px;">Browse resources and hit the ♥ to save them here</p>
          <RouterLink to="/courses" class="md-btn md-btn-outlined" style="padding: 10px 24px;">Browse Resources →</RouterLink>
        </div>

        <!-- Grouped by subject -->
        <div v-else style="display: flex; flex-direction: column; gap: 20px;">
          <div
            v-for="group in grouped"
            :key="group.subjectId"
            class="md-card"
            style="overflow: hidden; border-radius: 20px; background: var(--md-surface-container-low);"
          >
            <!-- Accordion header -->
            <button
              class="group-header"
              @click="group.open = !group.open"
              style="width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px; background: none; border: none; cursor: pointer; padding: 20px 24px;"
            >
              <div style="display: flex; align-items: center; gap: 12px;">
                <div class="subject-icon-box">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                </div>
                <div style="text-align: left;">
                  <span class="md-title-md" style="color: var(--md-on-surface); display: block; margin-bottom: 2px;">{{ group.subjectName }}</span>
                  <span class="md-label" style="font-size: 11px;">{{ group.resources.length }} saved items</span>
                </div>
              </div>
              <svg
                xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
                :style="`transform: rotate(${group.open ? 180 : 0}deg); transition: transform 400ms cubic-bezier(0.2,0,0,1); color: var(--md-primary);`"
              ><polyline points="6 9 12 15 18 9"/></svg>
            </button>

            <Transition name="accordion">
              <div v-if="group.open" style="padding: 0 20px 20px;">
                <div style="display: flex; flex-direction: column; gap: 24px; padding-top: 10px;">
                  <!-- Subsections by Type -->
                  <div v-for="sub in group.subgroups" :key="sub.type" class="bookmark-subsection">
                    <div class="subsection-header">
                      <div class="subsection-line"></div>
                      <span class="subsection-label" :class="`text-${sub.type}`">{{ sub.label }}</span>
                      <div class="subsection-line"></div>
                    </div>
                    
                    <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 12px;">
                      <ResourceCard
                        v-for="res in sub.resources"
                        :key="res.id"
                        :resource="res"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useBookmarkStore } from '@/stores/bookmarks'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'
import ResourceCard from '@/components/ResourceCard.vue'

const auth      = useAuthStore()
const bookmarks = useBookmarkStore()
const loading   = ref(true)

const grouped = computed(() => {
  const map = {}
  const typeLabels = {
    pyq: 'Past Year Papers',
    notes: 'Study Notes',
    book: 'Reference Books',
    video: 'Video Lectures',
    syllabus: 'Syllabus'
  }

  for (const res of bookmarks.bookmarkedResources ?? []) {
    const sid = res.subject_id ?? 'unknown'
    if (!map[sid]) {
      map[sid] = { 
        subjectId: sid, 
        subjectName: res.subject_name ?? 'Other', 
        resources: [], 
        open: true,
        typesMap: {} 
      }
    }
    map[sid].resources.push(res)
    
    // Group by type within subject
    const type = res.resource_type || 'other'
    if (!map[sid].typesMap[type]) {
      map[sid].typesMap[type] = { type, label: typeLabels[type] || 'Other', resources: [] }
    }
    map[sid].typesMap[type].resources.push(res)
  }

  return Object.values(map).map(g => ({
    ...g,
    subgroups: Object.values(g.typesMap)
  }))
})

const totalCount = computed(() => bookmarks.bookmarkedResources?.length ?? 0)

onMounted(async () => {
  if (auth.isLoggedIn) await bookmarks.fetchBookmarks()
  loading.value = false
})
</script>

<style scoped>
.group-header:hover { background: var(--md-surface-container) !important; }
.subject-icon-box {
  width: 40px; height: 40px; border-radius: 12px;
  background: var(--md-primary-container); color: var(--md-primary);
  display: flex; align-items: center; justify-content: center;
}

.subsection-header {
  display: flex; align-items: center; gap: 12px; margin-bottom: 4px;
}
.subsection-line { flex: 1; height: 1px; background: var(--md-outline-variant); opacity: 0.5; }
.subsection-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; opacity: 0.8; }

.text-pyq      { color: var(--col-pyq); }
.text-notes    { color: var(--col-notes); }
.text-book     { color: var(--col-book); }
.text-video    { color: var(--col-video); }
.text-syllabus { color: var(--col-syllabus); }

.accordion-enter-active { transition: all 400ms cubic-bezier(0.2,0,0,1); }
.accordion-leave-active { transition: all 250ms ease; }
.accordion-enter-from, .accordion-leave-to { opacity: 0; transform: translateY(-12px); }
</style>
