<template>
  <button
    class="bm-btn"
    :class="{ active: isBookmarked, bounce: bouncing }"
    @click.prevent.stop="toggle"
    :title="isBookmarked ? 'Remove bookmark' : 'Bookmark'"
  >
    <!-- Particle burst -->
    <span
      v-for="p in particles"
      :key="p.id"
      class="particle"
      :style="p.style"
    />
    <svg class="bm-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
         :fill="isBookmarked ? 'var(--md-primary)' : 'none'"
         :stroke="isBookmarked ? 'var(--md-primary)' : 'currentColor'" 
         stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  </button>
</template>

<script setup>
import { ref, computed, inject } from 'vue'
import { useBookmarkStore } from '@/stores/bookmarks'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const props = defineProps({ resourceId: { type: [Number, String], required: true } })
const bookmarks = useBookmarkStore()
const auth = useAuthStore()
const router = useRouter()
const showToast = inject('showToast', () => {})

const bouncing = ref(false)
const particles = ref([])

const isBookmarked = computed(() => bookmarks.isBookmarked(props.resourceId))

function spawnParticles(bookmarked) {
  const color = bookmarked ? 'var(--md-primary)' : 'var(--md-on-surface-variant)'
  const count = 6
  particles.value = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 360
    const rad = (angle * Math.PI) / 180
    const dist = 20 + Math.random() * 10
    return {
      id: Date.now() + i,
      style: {
        '--dx': `${Math.cos(rad) * dist}px`,
        '--dy': `${Math.sin(rad) * dist}px`,
        background: color,
        animation: 'particle-burst 400ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
      },
    }
  })
  setTimeout(() => { particles.value = [] }, 450)
}

async function toggle() {
  if (!auth.isLoggedIn) {
    showToast('Sign in to bookmark resources', 'info')
    router.push('/login')
    return
  }
  bouncing.value = false
  const bookmarked = await bookmarks.toggle(props.resourceId)
  bouncing.value = true
  
  if (bookmarked) {
    showToast('Resource added to bookmarks', 'success')
  } else {
    showToast('Resource removed from bookmarks', 'info')
  }
  
  spawnParticles(bookmarked)
  setTimeout(() => { bouncing.value = false }, 420)
}
</script>

<style scoped>
.bm-btn {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--md-on-surface-variant);
  transition: all 200ms cubic-bezier(0.2, 0, 0, 1);
}
.bm-btn:hover {
  background: rgba(var(--md-primary-rgb), 0.1);
}
.bm-btn.active {
  color: var(--md-primary);
}
.bm-btn.bounce .bm-icon {
  animation: spring-bounce 400ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.bm-icon {
  transition: all 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.bm-btn.active .bm-icon {
  transform: scale(1.15);
}

.particle {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  pointer-events: none;
}
@keyframes particle-burst {
  0%   { transform: translate(0,0) scale(1); opacity: 1; }
  100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
}
@keyframes spring-bounce {
  0%, 100% { transform: scale(1); }
  45%      { transform: scale(1.35); }
  75%      { transform: scale(0.85); }
}
</style>
