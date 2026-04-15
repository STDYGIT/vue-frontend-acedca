<template>
  <div class="md-page">
    <AppBreadcrumb :breadcrumbs="[
      { label: 'courses', path: '/courses' },
      { label: course?.slug ?? route.params.courseSlug, path: '' },
    ]" />

    <div class="md-container" style="padding-top: 32px; padding-bottom: 80px;">
      <!-- Skeletons -->
      <div v-if="loading" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 20px;">
        <div v-for="i in 6" :key="i" class="md-skeleton" style="height: 170px;"></div>
      </div>

      <template v-else-if="course">
        <!-- Header -->
        <div style="margin-bottom: 48px;">
          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px;">
            <h1 class="md-headline" style="margin: 0;">{{ course.name }}</h1>
            <span class="md-chip md-chip-secondary">{{ course.duration_years }}-Year Course</span>
          </div>
          <p class="md-label" style="margin: 0;">{{ course.university_name }}</p>
        </div>

        <!-- Semester grid -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <h2 class="md-title-lg" style="margin: 0;">Course Structure</h2>
          <span class="md-label">{{ semesters.length }} semesters</span>
        </div>

        <div class="sem-grid">
          <RouterLink
            v-for="(sem, idx) in semesters"
            :key="sem.id"
            :to="`/courses/${course.slug}/${sem.id}`"
            class="sem-card md-card"
            :class="`stag-${Math.min(idx+1,6)}`"
            :style="`--glow-color: rgba(79,70,229,0.15);`"
            v-glow
          >
            <div class="md-micro" style="text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">Semester</div>
            <div style="font-size: 44px; font-weight: 700; color: var(--md-primary); line-height: 1; margin-bottom: 10px; font-family: 'Inter', system-ui;">
              {{ String(sem.semester_number).padStart(2,'0') }}
            </div>
            <div class="md-title-md" style="margin-bottom: 4px;">{{ sem.label }}</div>
            <div class="md-micro">{{ sem.subject_count ?? 0 }} subjects</div>
            <div class="hover-arrow">→</div>
          </RouterLink>
        </div>
      </template>

      <div v-else style="text-align: center; padding: 80px 0;">
        <p class="md-title-md" style="margin: 0 0 12px;">Course not found.</p>
        <RouterLink to="/courses" class="md-btn md-btn-outlined" style="padding: 8px 20px; font-size: 13px;">← Back to courses</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue'

const route   = useRoute()
const course  = ref(null)
const loading = ref(true)
const semesters = computed(() => course.value?.semesters ?? [])

onMounted(async () => {
  try {
    const r = await axios.get(`/api/courses/${route.params.courseSlug}`)
    course.value = r.data.course
  } finally { loading.value = false }
})
</script>

<style scoped>
.sem-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
@media (max-width: 768px) { .sem-grid { grid-template-columns: repeat(2,1fr); } }
@media (max-width: 480px) { .sem-grid { grid-template-columns: 1fr; } }

.sem-card {
  padding: 28px 22px;
  display: block;
  text-decoration: none;
  border-radius: 24px;
  position: relative;
  overflow: hidden;
}
.sem-card:active { transform: scale(0.97); }
.hover-arrow {
  position: absolute; bottom: 20px; right: 20px;
  font-size: 20px; color: var(--md-primary);
  opacity: 0; transform: translateX(-8px);
  transition: all 200ms cubic-bezier(0.2,0,0,1);
}
.sem-card:hover .hover-arrow { opacity: 1; transform: translateX(0); }
</style>
