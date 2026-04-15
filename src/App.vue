<template>
  <div id="acedca-app" :style="{ backgroundColor: appBackground, minHeight: '100vh' }">
    <!-- Top progress bar -->
    <div
      class="fixed top-0 left-0 z-[300]"
      style="height: 2px; background: var(--md-primary); transition: width 150ms linear, opacity 300ms ease;"
      :style="{ width: progress + '%', opacity: progress > 0 && progress < 100 ? 1 : 0 }"
    />

    <AppNavbar v-if="!isAdminRoute" />
    <MobileHeader v-if="!isAdminRoute" />

    <!-- Main content — bottom padding for mobile bottom nav -->
    <main 
      :style="{ 
        paddingTop: isAdminRoute ? '0' : '52px',
        paddingBottom: isMobile && !isAdminRoute ? 'calc(56px + env(safe-area-inset-bottom, 0px))' : '0' 
      }"
    >
      <!-- Global Announcement Banner — sits right below navbar -->
      <AnnouncementBanner v-if="!isAdminRoute" @banner-visible="onBannerVisible" />
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <div :key="route.fullPath">
            <component :is="Component" />
          </div>
        </Transition>
      </RouterView>
    </main>

    <!-- Mobile bottom nav (visible only on phones via CSS) -->
    <AppBottomNav />

    <!-- Toast Notifications (Premium Asymmetric Style) -->
    <div
      class="fixed z-[250] flex flex-col-reverse gap-3 pointer-events-none"
      style="max-width: 380px; width: 100%; right: 24px; bottom: 24px;"
    >
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="md-toast pointer-events-auto"
          :class="'toast-' + toast.type"
        >
          <div class="md-toast-icon">
            <svg v-if="toast.type === 'success'" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            <svg v-else-if="toast.type === 'error'" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          </div>
          <div style="flex: 1;">
            <p style="margin: 0; font-size: 14px; font-weight: 500; line-height: 1.4; color: var(--md-on-surface);">{{ toast.message }}</p>
          </div>
          <div
            class="md-toast-accent-pill"
            :style="{ 
              backgroundColor: 
                toast.type === 'success' ? 'var(--md-success)' : 
                toast.type === 'error'   ? 'var(--md-error)'   : 
                                           'var(--md-primary)' 
            }"
          />
        </div>
      </TransitionGroup>
    </div>

    <!-- Spotlight Search -->
    <SpotlightSearch v-if="spotlightOpen" @close="spotlightOpen = false" />
  </div>
</template>

<script setup>
import { ref, provide, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import AppNavbar       from '@/components/layout/AppNavbar.vue'
import MobileHeader    from '@/components/layout/MobileHeader.vue'
import AppBottomNav    from '@/components/layout/AppBottomNav.vue'
import SpotlightSearch from '@/components/SpotlightSearch.vue'
import AnnouncementBanner from '@/components/AnnouncementBanner.vue'
import { useAuthStore } from '@/stores/auth'
import { useUIStore }   from '@/stores/ui'

const router    = useRouter()
const authStore = useAuthStore()
const ui        = useUIStore()
const progress  = ref(0)
const toasts    = ref([])
const spotlightOpen = ref(false)
const bannerVisible = ref(false)

function onBannerVisible(val) { bannerVisible.value = val }

const isAdminRoute = computed(() => router.currentRoute.value.path.startsWith('/admin'))
const appBackground = computed(() => isAdminRoute.value ? 'var(--admin-bg)' : 'var(--md-background)')

// Detect mobile for bottom padding
const isMobile = ref(window.innerWidth < 640)
const onResize = () => { isMobile.value = window.innerWidth < 640 }

router.beforeEach((to, from, next) => {
  progress.value = 30
  const isAdmin = to.path.startsWith('/admin')
  if (isAdmin) {
    document.body.classList.add('theme-admin')
    document.body.classList.remove('theme-hub')
  } else {
    document.body.classList.add('theme-hub')
    document.body.classList.remove('theme-admin')
  }
  next()
})

router.afterEach(() => {
  progress.value = 100
  setTimeout(() => { progress.value = 0 }, 400)
})

const showToast = (message, type = 'success') => {
  const id = Date.now() + Math.random()
  toasts.value.push({ id, message, type })
  setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, 3800)
}

provide('showToast', showToast)
provide('openSpotlight', () => { spotlightOpen.value = true })

function handleKeydown(e) {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault()
    if (!document.body.classList.contains('theme-admin')) {
      spotlightOpen.value = !spotlightOpen.value
    }
  }
  if (e.key === 'Escape') spotlightOpen.value = false
}

// Watch system theme changes
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
const handleSystemThemeChange = () => {
  if (ui.theme === 'system') ui.applyTheme()
}

function handleMousemove(e) {
  document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`)
  document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`)
}

onMounted(() => {
  authStore.fetchMe()
  ui.applyTheme()
  document.addEventListener('keydown', handleKeydown)
  document.addEventListener('mousemove', handleMousemove)
  window.addEventListener('resize', onResize)
  mediaQuery.addEventListener('change', handleSystemThemeChange)
  
  if (window.location.pathname.startsWith('/admin')) {
    document.body.classList.add('theme-admin')
    document.body.classList.remove('theme-hub')
  } else {
    document.body.classList.add('theme-hub')
    document.body.classList.remove('theme-admin')
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('mousemove', handleMousemove)
  window.removeEventListener('resize', onResize)
  mediaQuery.removeEventListener('change', handleSystemThemeChange)
})
</script>

<style>
@keyframes spin { to { transform: rotate(360deg); } }

.md-toast {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  padding-left: 10px;
  background: rgba(var(--md-surface-container-high-rgb, 30,30,53), 0.9);
  backdrop-filter: blur(20px) saturate(2);
  border: 1.5px solid rgba(255,255,255,0.12);
  /* One side curvy (left), another rectangularish (right) */
  border-radius: 40px 10px 10px 40px;
  box-shadow: 
    0 12px 32px -8px rgba(0,0,0,0.5),
    inset 0 1px 1px rgba(255,255,255,0.1);
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  position: relative;
  overflow: hidden;
}

.toast-success { border-color: rgba(var(--md-success-rgb, 34, 197, 94), 0.3); }
.toast-error { border-color: rgba(var(--md-error-rgb, 239, 68, 68), 0.3); }

.md-toast-icon {
  width: 32px; height: 32px; 
  border-radius: 50%;
  background: rgba(255,255,255,0.08); 
  display: flex; align-items: center; justify-content: center;
  color: var(--md-on-surface); 
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.md-toast-accent-pill {
  width: 5px; height: 20px; border-radius: 99px; flex-shrink: 0;
  margin-left: 4px;
}

/* Slide in from DOWN to TOP, Move DOWN and FADE when leaving */
.toast-enter-active { transition: all 600ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.toast-leave-active { transition: all 400ms cubic-bezier(0.4, 0, 0.2, 1); }

.toast-enter-from { 
  transform: translateY(60px) scale(0.9); 
  opacity: 0; 
  filter: blur(8px);
}
.toast-leave-to { 
  transform: translateY(20px); 
  opacity: 0; 
  filter: blur(4px);
}

/* Stacking logic if needed */
.toast-move { transition: transform 500ms ease; }
</style>
