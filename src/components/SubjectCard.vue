<template>
  <RouterLink
    :to="`/courses/${courseSlug}/${semId}/${subject.id}`"
    class="subject-card md-card"
    :style="`--glow-color: rgba(79,70,229,0.15); --accent-dot: ${accentColor};`"
    v-glow
    :class="`stag-${Math.min(index + 1, 6)}`"
  >
    <!-- Left: Iconic representation instead of plain numbers -->
    <div class="subject-index-dot" :style="{ background: 'rgba(var(--md-primary-rgb), 0.12)', color: 'var(--md-primary)' }">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
    </div>

    <!-- Center -->
    <div class="subject-info">
      <div class="subject-title">
        {{ subject.name }}
      </div>
      <div v-if="subject.code" class="md-micro">{{ subject.code }}</div>
    </div>

    <!-- Right: resource type pills -->
    <div class="subject-pills">
      <span v-if="counts.pyq"      class="md-chip md-chip-pyq"      style="font-size: 10px; padding: 3px 9px;">{{ counts.pyq }} PYQ</span>
      <span v-if="counts.notes"    class="md-chip md-chip-notes"    style="font-size: 10px; padding: 3px 9px;">{{ counts.notes }} Notes</span>
      <span v-if="counts.book"     class="md-chip md-chip-book"     style="font-size: 10px; padding: 3px 9px;">{{ counts.book }} Book</span>
      <span v-if="counts.video"    class="md-chip md-chip-video"    style="font-size: 10px; padding: 3px 9px;">{{ counts.video }} Video</span>
      <span v-if="counts.syllabus" class="md-chip md-chip-syllabus" style="font-size: 10px; padding: 3px 9px;">{{ counts.syllabus }} Syl</span>
      <span v-if="!anyResources"   class="md-chip md-chip-surface"  style="font-size: 10px; padding: 3px 9px;">No resources</span>
    </div>
  </RouterLink>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  subject:    { type: Object, required: true },
  courseSlug: { type: String, required: true },
  semId:      { type: String, required: true },
  index:      { type: Number, default: 0 },
})

const accentColor = computed(() => 'var(--md-primary)')

const counts = computed(() => {
  if (props.subject.resource_counts) return props.subject.resource_counts
  const res = props.subject.resources || []
  return {
    pyq:      res.filter(r => r.resource_type === 'pyq').length,
    notes:    res.filter(r => r.resource_type === 'notes').length,
    book:     res.filter(r => r.resource_type === 'book').length,
    video:    res.filter(r => r.resource_type === 'video').length,
    syllabus: res.filter(r => r.resource_type === 'syllabus').length,
  }
})
const anyResources = computed(() => Object.values(counts.value).some(c => c > 0))
</script>

<style scoped>
.subject-card {
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  transition: all 200ms cubic-bezier(0.2,0,0,1);
}
.subject-card:hover { transform: translateY(-2px); }
.subject-card:active { transform: scale(0.98); }

.subject-info { flex: 1; min-width: 0; }
.subject-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--md-on-surface);
  margin-bottom: 3px;
  line-height: 1.35;
  overflow-wrap: break-word;
}
.subject-pills {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  justify-content: flex-end;
  flex-shrink: 0;
  max-width: 45%;
}

@media (max-width: 640px) {
  .subject-card {
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 12px;
    padding: 15px 16px;
  }
  .subject-info {
    flex: 1 1 calc(100% - 56px);
  }
  .subject-pills {
    width: 100%;
    max-width: 100%;
    justify-content: flex-start;
    padding-left: 52px;
  }
}

.subject-index-dot {
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
  font-family: 'JetBrains Mono', monospace;
}
</style>
