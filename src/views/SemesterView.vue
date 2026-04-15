<template>
  <div class="md-page">
    <AppBreadcrumb :breadcrumbs="[
      { label: 'courses', path: '/courses' },
      { label: semester?.course?.slug ?? route.params.courseSlug, path: `/courses/${route.params.courseSlug}` },
      { label: semester?.label ?? '...', path: '' },
    ]" />

    <div class="md-container" style="padding-top: 32px; padding-bottom: 80px; display: flex; gap: 28px; align-items: flex-start;">
      <!-- Sticky semester selector -->
      <aside v-if="allSemesters.length" class="sem-nav md-card" style="padding: 12px; width: 148px; flex-shrink: 0; position: sticky; top: 96px;">
        <p class="md-micro" style="text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 8px 8px; margin: 0;">Semesters</p>
        <RouterLink
          v-for="s in allSemesters"
          :key="s.id"
          :to="`/courses/${route.params.courseSlug}/${s.id}`"
          class="sem-nav-link"
          :class="{ active: String(s.id) === String(route.params.semId) }"
        >
          {{ s.label }}
        </RouterLink>
      </aside>

      <!-- Main content -->
      <main style="flex: 1; min-width: 0;">
        <div v-if="loading" style="display: flex; flex-direction: column; gap: 10px;">
          <div class="md-skeleton" style="height: 30px; width: 50%; margin-bottom: 8px; border-radius: 8px;"></div>
          <div v-for="i in 5" :key="i" class="md-skeleton" style="height: 76px; border-radius: 16px;"></div>
        </div>

        <Transition name="fade-switch" mode="out-in">
          <div v-if="!loading && semester" :key="semester.id">
            <div style="margin-bottom: 28px;">
              <h1 class="md-headline" style="margin: 0 0 4px; font-size: 26px;">{{ semester.label }}</h1>
              <p class="md-label" style="margin: 0;">{{ subjects.length }} subject{{ subjects.length !== 1 ? 's' : '' }}</p>
            </div>

            <div v-if="subjects.length" style="display: flex; flex-direction: column; gap: 10px;">
              <SubjectCard
                v-for="(sub, i) in subjects"
                :key="sub.id"
                :subject="sub"
                :course-slug="route.params.courseSlug"
                :sem-id="String(route.params.semId)"
                :index="i"
              />
            </div>

            <div v-else style="text-align: center; padding: 60px 0;">
              <p class="md-title-md" style="margin: 0; opacity: 0.45;">No subjects in this semester yet.</p>
            </div>
          </div>
        </Transition>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'
import SubjectCard from '@/components/SubjectCard.vue'

const route        = useRoute()
const semester     = ref(null)
const allSemesters = ref([])
const loading      = ref(true)
const subjects     = computed(() => semester.value?.subjects ?? [])

async function loadSemester() {
  loading.value = true
  semester.value = null
  try {
    const r = await axios.get(`/api/courses/${route.params.courseSlug}/${route.params.semId}`)
    semester.value = r.data.semester
  } finally {
    loading.value = false
  }
}

async function loadAllSemesters() {
  try {
    const r = await axios.get(`/api/courses/${route.params.courseSlug}`)
    allSemesters.value = r.data.course?.semesters ?? []
  } catch { /* silent */ }
}

// Re-fetch subjects whenever semId changes (user clicks sidebar)
watch(() => route.params.semId, loadSemester)

onMounted(async () => {
  await Promise.all([loadSemester(), loadAllSemesters()])
})
</script>

<style scoped>
@media (max-width: 640px) { .sem-nav { display: none; } }

.sem-nav-link {
  display: block;
  padding: 7px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--md-on-surface-variant);
  text-decoration: none;
  transition: all 200ms cubic-bezier(0.2,0,0,1);
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sem-nav-link:hover  { background: var(--md-surface-container-low); color: var(--md-on-surface); }
.sem-nav-link.active { background: var(--md-primary-container); color: var(--md-on-primary-container); font-weight: 600; }

.fade-switch-enter-active { transition: opacity 150ms ease, transform 150ms cubic-bezier(0.2,0,0,1); }
.fade-switch-leave-active { transition: opacity 100ms ease; }
.fade-switch-enter-from   { opacity: 0; transform: translateY(6px); }
.fade-switch-leave-to     { opacity: 0; }
</style>
