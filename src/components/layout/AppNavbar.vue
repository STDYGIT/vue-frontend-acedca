<template>
  <nav
    class="fixed top-0 left-0 right-0 z-[200] max-sm:hidden"
    :class="isAdminRoute
      ? 'h-16 bg-[#FFFDF5] border-b-4 border-black px-4 sm:px-8'
      : 'h-[52px] px-4 sm:px-6'"
    :style="!isAdminRoute ? `
      background: var(--md-surface);
      backdrop-filter: blur(20px);
      border-bottom: 0.5px solid var(--md-outline-variant);
    ` : ''"
  >
    <div class="mx-auto w-full h-full flex items-center justify-between"
         :class="isAdminRoute ? 'max-w-7xl' : 'max-w-[1200px]'">

      <!-- LEFT: Logo -->
      <RouterLink to="/" style="text-decoration: none; display: flex; align-items: center; gap: 8px;" :class="isAdminRoute ? 'group' : ''">
        <template v-if="isAdminRoute">
          <div class="bg-[#FF6B6B] border-4 border-black px-3 py-1 -rotate-2 group-hover:rotate-0 transition-transform">
            <span class="font-black text-black text-lg uppercase tracking-widest">AcedCA</span>
          </div>
        </template>
        <template v-else>
          <img src="/logo.svg" alt="Acedca Logo" style="width: 36px; height: 36px; flex-shrink: 0;" />
          <span style="font-size: 19px; font-weight: 800; color: var(--md-on-surface); letter-spacing: -0.02em; text-transform: uppercase;">Acedca</span>
        </template>
      </RouterLink>

      <!-- CENTER: Hub nav links -->
      <div v-if="!isAdminRoute" class="hidden md:flex items-center gap-6">
        <RouterLink to="/"        class="nav-link" active-class="active" exact>Home</RouterLink>
        <RouterLink to="/courses" class="nav-link" active-class="active">Courses</RouterLink>
        <RouterLink to="/syllabus" class="nav-link" active-class="active">Syllabus</RouterLink>
        <RouterLink to="/insights" class="nav-link" active-class="active">Insights</RouterLink>
        <RouterLink to="/bookmarks" class="nav-link" active-class="active" v-if="auth.isLoggedIn">Bookmarks</RouterLink>
      </div>

      <!-- CENTER: Admin nav links -->
      <div v-else class="hidden md:flex items-center gap-8">
        <RouterLink to="/admin"          class="font-bold uppercase tracking-wider text-black text-sm hover:underline decoration-4">Dashboard</RouterLink>
        <RouterLink to="/admin/resources" class="font-bold uppercase tracking-wider text-black text-sm hover:underline decoration-4">Resources</RouterLink>
        <RouterLink to="/admin/courses"   class="font-bold uppercase tracking-wider text-black text-sm hover:underline decoration-4">Courses</RouterLink>
        <RouterLink v-if="auth.isSuperadmin" to="/admin/users" class="font-bold uppercase tracking-wider text-black text-sm hover:underline decoration-4">Users</RouterLink>
        <RouterLink to="/courses" class="font-bold uppercase tracking-wider text-sm hover:underline text-[#FF6B6B]">← Exit Admin</RouterLink>
      </div>

      <!-- RIGHT: Actions -->
      <div style="display: flex; align-items: center; gap: 8px;">

        <!-- Spotlight search trigger (hub only) -->
        <button
          v-if="!isAdminRoute"
          @click="openSpotlight"
          class="search-trigger hidden sm:flex"
        >
          <span style="color: var(--md-on-surface-variant); font-size: 13px; margin-right: 12px;">Search...</span>
          <div class="flex items-center gap-1">
            <kbd class="search-kbd">⌘</kbd>
            <kbd class="search-kbd">^</kbd>
            <kbd class="search-kbd">K</kbd>
          </div>
        </button>

        <!-- Theme Selector (hub only) -->
        <ThemeToggle v-if="!isAdminRoute" />

        <!-- Guest: Sign in with Google -->

        <!-- Guest: Sign in with Google -->
        <RouterLink
          v-if="!auth.isLoggedIn && !isAdminRoute"
          to="/login"
          class="md-btn md-btn-tonal"
          style="padding: 7px 14px; font-size: 12px; font-weight: 600; display: flex; align-items: center; gap: 8px;"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Sign in
        </RouterLink>

        <!-- Logged in: Avatar -->
        <div v-if="auth.isLoggedIn" class="relative" style="z-index: 500;">
          <button
            @click="menuOpen = !menuOpen"
            :class="isAdminRoute ? 'admin-avatar' : 'avatar-btn'"
          >
            {{ auth.user?.name?.[0]?.toUpperCase() ?? 'U' }}
          </button>

          <Transition name="dropdown">
            <div
              v-if="menuOpen"
              v-click-outside="() => menuOpen = false"
              class="dropdown-panel"
              :style="isAdminRoute ? 'background:#fff; border: 4px solid #000; border-radius: 4px; box-shadow: 8px 8px 0 #000;' : ''"
            >
              <!-- User info -->
              <div class="dropdown-header">
                <div style="font-weight: 600; font-size: 14px; color: var(--md-on-surface); truncate: 1;">{{ auth.user?.name }}</div>
                <div style="font-size: 12px; color: var(--md-on-surface-variant); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ auth.user?.email }}</div>
              </div>
              <div class="dropdown-divider"></div>

              <!-- Role badge -->
              <div v-if="auth.isSuperadmin" class="dropdown-role superadmin">
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                Superadmin
              </div>
              <div v-else-if="auth.isAdmin" class="dropdown-role admin">Admin</div>

              <!-- Links -->
              <template v-if="!isAdminRoute">
                <RouterLink to="/bookmarks" class="dropdown-item" @click="menuOpen = false">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  My Bookmarks
                </RouterLink>
                <RouterLink v-if="auth.isAdmin || auth.isSuperadmin" to="/admin" class="dropdown-item accent" @click="menuOpen = false">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  Admin Panel
                  <span class="role-chip">{{ auth.isSuperadmin ? 'Super' : 'Admin' }}</span>
                </RouterLink>
              </template>
              <template v-else>
                <RouterLink to="/courses" class="dropdown-item" @click="menuOpen = false">← Exit Admin</RouterLink>
              </template>

              <div class="dropdown-divider"></div>
              <button @click="handleLogout" class="dropdown-item danger">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                Sign out
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, inject, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import ThemeToggle from './ThemeToggle.vue'

const route  = useRoute()
const router = useRouter()
const auth   = useAuthStore()

const menuOpen = ref(false)
const openSpotlight = inject('openSpotlight', () => {})
const showToast     = inject('showToast',     () => {})

const isAdminRoute = computed(() => route.path.startsWith('/admin'))

async function handleLogout() {
  await auth.logout()
  menuOpen.value = false
  showToast('Signed out successfully', 'success')
  if (isAdminRoute.value) router.push('/')
}
</script>

<style scoped>
/* Nav links */
.nav-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--md-on-surface-variant);
  text-decoration: none;
  padding: 4px 2px;
  position: relative;
  transition: color 200ms cubic-bezier(0.2,0,0,1);
}
.nav-link::after {
  content: '';
  position: absolute;
  bottom: -16px;
  left: 0; right: 0;
  height: 2px;
  background: var(--md-primary);
  border-radius: 2px 2px 0 0;
  transform: scaleX(0);
  transition: transform 200ms cubic-bezier(0.2,0,0,1);
}
.nav-link:hover { color: var(--md-on-surface); }
.nav-link.active { color: var(--md-primary); }
.nav-link.active::after { transform: scaleX(1); }

/* Search trigger */
.search-trigger {
  display: flex;
  align-items: center;
  background: var(--md-surface-container);
  border: 1px solid var(--md-outline-variant);
  border-radius: 9999px;
  padding: 5px 8px 5px 12px;
  gap: 4px;
  color: var(--md-on-surface-variant);
  cursor: pointer;
  transition: all 200ms cubic-bezier(0.2,0,0,1);
}
.search-trigger:hover { border-color: var(--md-primary); }
.search-kbd {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  background: var(--md-surface-container-low);
  border: 1px solid var(--md-outline-variant);
  border-radius: 6px;
  padding: 2px 6px;
  color: var(--md-on-surface-variant);
}

/* Icon button (ghost circle) */
.icon-btn {
  width: 36px; height: 36px;
  border-radius: 9999px;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: var(--md-on-surface-variant);
  transition: all 200ms cubic-bezier(0.2,0,0,1);
}
.icon-btn:hover { background: rgba(79,70,229,0.1); color: var(--md-on-surface); }

/* Avatar */
.avatar-btn {
  width: 34px; height: 34px;
  border-radius: 9999px;
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  border: 1.5px solid var(--md-outline-variant);
  font-weight: 700; font-size: 13px;
  cursor: pointer;
  transition: all 200ms cubic-bezier(0.2,0,0,1);
  display: flex; align-items: center; justify-content: center;
}
.avatar-btn:hover { border-color: var(--md-primary); transform: scale(1.05); }
.admin-avatar {
  width: 40px; height: 40px;
  background: #C4B5FD;
  border: 4px solid #000;
  font-weight: 900; font-size: 16px; color: #000;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 2px 2px 0 #000;
}
.admin-avatar:active { translate: 2px 2px; box-shadow: none; }

/* Dropdown */
.dropdown-panel {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  width: 220px;
  background: var(--md-surface-container);
  border: 1px solid var(--md-outline-variant);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(79,70,229,0.18), 0 4px 8px rgba(0,0,0,0.10);
  z-index: 500;
}
.dropdown-header {
  padding: 14px 16px 10px;
}
.dropdown-divider {
  height: 0.5px;
  background: var(--md-outline-variant);
  margin: 4px 0;
}
.dropdown-role {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 4px 8px;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.dropdown-role.superadmin {
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  box-shadow: 0 0 12px rgba(79,70,229,0.3);
}
.dropdown-role.admin {
  background: var(--md-surface-container-low);
  color: var(--md-on-surface-variant);
}
.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--md-on-surface);
  text-decoration: none;
  cursor: pointer;
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  transition: background 150ms ease;
}
.dropdown-item:hover { background: var(--md-surface-container-low); }
.dropdown-item.accent { color: var(--md-primary); }
.dropdown-item.danger { color: var(--md-error); }
.role-chip {
  margin-left: auto;
  font-size: 10px;
  font-weight: 700;
  background: var(--md-primary);
  color: var(--md-on-primary);
  border-radius: 9999px;
  padding: 2px 8px;
}

/* Dropdown transition */
.dropdown-enter-active { transition: all 200ms cubic-bezier(0.2,0,0,1); }
.dropdown-leave-active { transition: all 150ms ease; }
.dropdown-enter-from   { opacity: 0; transform: translateY(-8px) scale(0.97); }
.dropdown-leave-to     { opacity: 0; transform: translateY(-4px) scale(0.98); }
</style>
