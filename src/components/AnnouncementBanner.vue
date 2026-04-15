<template>
  <Transition name="banner-slide">
    <div
      v-if="announcement"
      class="announcement-banner"
      :class="{ dismissed: isDismissed }"
      role="banner"
      aria-live="polite"
    >
      <div class="banner-inner">
        <!-- Live pulse indicator -->
        <div class="live-dot-wrap" aria-hidden="true">
          <span class="live-dot"></span>
          <span class="live-dot-ring"></span>
        </div>

        <!-- Content -->
        <div class="banner-content">
          <span class="banner-title">{{ announcement.title }}</span>
          <span class="banner-sep" aria-hidden="true">—</span>
          <span class="banner-message">{{ announcement.message }}</span>
        </div>

        <!-- Dismiss button -->
        <button
          class="banner-dismiss"
          @click="dismiss"
          aria-label="Dismiss announcement"
          title="Dismiss"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE_URL || ''
const DISMISS_KEY = 'acedca_announcement_dismissed'

const announcement = ref(null)
const isDismissed = ref(false)

const emit = defineEmits(['banner-visible'])

async function fetchActive() {
  try {
    const res = await axios.get(`${API}/api/announcements/active`)
    const data = res.data.announcement

    if (!data) {
      announcement.value = null
      emit('banner-visible', false)
      return
    }

    // Check if user has dismissed THIS specific announcement in this session
    const dismissed = sessionStorage.getItem(DISMISS_KEY)
    if (dismissed === data.id) {
      announcement.value = null
      emit('banner-visible', false)
      return
    }

    announcement.value = data
    emit('banner-visible', true)
  } catch (e) {
    announcement.value = null
    emit('banner-visible', false)
  }
}

function dismiss() {
  if (announcement.value) {
    sessionStorage.setItem(DISMISS_KEY, announcement.value.id)
  }
  announcement.value = null
  emit('banner-visible', false)
}

onMounted(fetchActive)
</script>

<style scoped>
.announcement-banner {
  width: 100%;
  background: linear-gradient(90deg,
    rgba(108, 99, 255, 0.12) 0%,
    rgba(78, 70, 229, 0.1) 50%,
    rgba(108, 99, 255, 0.12) 100%
  );
  border-bottom: 1px solid rgba(108, 99, 255, 0.25);
  backdrop-filter: blur(10px);
  position: relative;
  z-index: 49;
  overflow: hidden;
}

/* Shimmer sweep */
.announcement-banner::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(108, 99, 255, 0.08) 50%,
    transparent 100%
  );
  animation: shimmer-sweep 3s ease-in-out infinite;
}

@keyframes shimmer-sweep {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.banner-inner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px;
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
}

/* ── Live Pulse Dot ── */
.live-dot-wrap {
  position: relative;
  width: 10px;
  height: 10px;
  flex-shrink: 0;
}

.live-dot {
  display: block;
  width: 10px;
  height: 10px;
  background: #6c63ff;
  border-radius: 50%;
  position: absolute;
  inset: 0;
  box-shadow: 0 0 8px rgba(108, 99, 255, 0.8);
}

.live-dot-ring {
  display: block;
  width: 10px;
  height: 10px;
  background: rgba(108, 99, 255, 0.4);
  border-radius: 50%;
  position: absolute;
  inset: 0;
  animation: pulse-ring 1.8s ease-out infinite;
}

@keyframes pulse-ring {
  0%   { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(2.8); opacity: 0; }
}

/* ── Content ── */
.banner-content {
  flex: 1;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13.5px;
  line-height: 1.5;
  min-width: 0;
}

.banner-title {
  font-weight: 700;
  color: var(--md-on-surface, #e2e2f0);
  white-space: nowrap;
}

.banner-sep {
  color: rgba(108, 99, 255, 0.6);
  font-weight: 600;
}

.banner-message {
  color: var(--md-on-surface-variant, #c4c4d4);
  font-weight: 400;
}

/* ── Dismiss Button ── */
.banner-dismiss {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid rgba(108, 99, 255, 0.25);
  background: transparent;
  color: var(--md-on-surface-variant, #a0a0b8);
  cursor: pointer;
  transition: all 200ms ease;
}

.banner-dismiss:hover {
  background: rgba(108, 99, 255, 0.15);
  color: var(--md-on-surface, #e2e2f0);
  border-color: rgba(108, 99, 255, 0.5);
}

/* ── Transition ── */
.banner-slide-enter-active {
  transition: all 400ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.banner-slide-leave-active {
  transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
}
.banner-slide-enter-from {
  transform: translateY(-100%);
  opacity: 0;
}
.banner-slide-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

/* ── Dark mode ── */
body.dark .announcement-banner {
  background: linear-gradient(90deg,
    rgba(108, 99, 255, 0.08) 0%,
    rgba(78, 70, 229, 0.06) 50%,
    rgba(108, 99, 255, 0.08) 100%
  );
  border-bottom-color: rgba(108, 99, 255, 0.2);
}

/* ── Responsive ── */
@media (max-width: 640px) {
  .banner-inner { padding: 10px 14px; gap: 10px; }
  .banner-content { font-size: 12.5px; }
  .banner-sep { display: none; }
  .banner-message {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}
</style>
