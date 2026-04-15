<template>
  <!-- Glowing Resource Card — MD3 / uiverse.io pattern -->
  <div
    class="resource-card md-card"
    :style="`--glow-color: ${typeGlow};`"
    :class="`edge-${resource.resource_type}`"
    v-glow
  >
    <!-- Row 1: type badge + title + bookmark -->
    <div style="display: flex; align-items: flex-start; gap: 10px;">
      <span class="md-chip" :class="`md-chip-${resource.resource_type}`" style="flex-shrink: 0; margin-top: 2px; padding: 2px 10px; font-size: 10.5px;">
        {{ typeLabel }}
      </span>
      <h3 style="flex: 1; font-size: 14.5px; font-weight: 600; color: var(--md-on-surface); margin: 0; line-height: 1.35;">
        {{ resource.title }}
      </h3>
      <BookmarkButton :resource-id="resource.id" style="flex-shrink: 0; margin-top: -2px;" />
    </div>

    <!-- Row 2: Meta chips -->
    <div style="display: flex; align-items: center; flexWrap: wrap; gap: 6px; margin-top: 8px;">
      <span v-if="resource.year" class="md-chip md-chip-surface" style="font-size: 10.5px; padding: 1px 8px;">{{ resource.year }}</span>
      <span v-if="resource.source" class="md-chip md-chip-surface" style="font-size: 10.5px; padding: 1px 8px;">{{ resource.source }}</span>
      <span v-if="resource.created_at" class="md-micro" style="margin-left: auto; opacity: 0.6;">
        {{ formatDate(resource.created_at) }}
      </span>
    </div>

    <!-- Row 3: Action buttons -->
    <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; flex-wrap: wrap;">
      <template v-if="resource.resource_type === 'video'">
        <a :href="resource.url" target="_blank" rel="noopener" class="md-btn md-chip-video" style="border-radius: 9999px; padding: 6px 14px; font-size: 12px; font-weight: 600; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          Watch
        </a>
      </template>
      <template v-else>
        <a v-if="resource.url" :href="resource.url" target="_blank" rel="noopener"
           class="md-btn md-btn-outlined" style="padding: 6px 14px; font-size: 12px;">
          Preview
        </a>
        <a v-if="resource.file_url" :href="resource.file_url" target="_blank" rel="noopener"
           class="md-btn md-btn-tonal" style="padding: 6px 14px; font-size: 12px;">
          Download
        </a>
        <a v-if="resource.url && !resource.file_url" :href="resource.url" target="_blank" rel="noopener"
           class="md-btn md-btn-outlined" style="padding: 6px 14px; font-size: 12px;">
          Open ↗
        </a>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import BookmarkButton from './BookmarkButton.vue'

const props = defineProps({ resource: { type: Object, required: true } })

const typeMap = {
  pyq:      { label: 'PYQ',     glow: 'rgba(129,140,248,0.18)' },
  notes:    { label: 'Notes',   glow: 'rgba(52,211,153,0.18)'  },
  book:     { label: 'Book',    glow: 'rgba(251,191,36,0.18)'  },
  video:    { label: 'Video',   glow: 'rgba(244,114,182,0.18)' },
  syllabus: { label: 'Syllabus',glow: 'rgba(96,165,250,0.18)'  },
}

const typeLabel = computed(() => typeMap[props.resource.resource_type]?.label ?? props.resource.resource_type)
const typeGlow  = computed(() => typeMap[props.resource.resource_type]?.glow  ?? 'rgba(79,70,229,0.15)')

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}
</script>

<style scoped>
.resource-card {
  padding: 14px 18px;
  border-radius: 14px;
  border-left: 4px solid transparent;
  cursor: default;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.resource-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -8px rgba(0,0,0,0.3);
}

/* Left edge accent per type */
.edge-pyq      { border-left-color: var(--col-pyq, #818cf8);      }
.edge-notes    { border-left-color: var(--col-notes, #34d399);    }
.edge-book     { border-left-color: var(--col-book, #fbbf24);     }
.edge-video    { border-left-color: var(--col-video, #f472b6);    }
.edge-syllabus { border-left-color: var(--col-syllabus, #60a5fa); }

@media (max-width: 640px) {
  .resource-card { padding: 12px 14px; }
}
</style>
