<template>
  <div class="admin-layout">
    <!-- ── Sidebar ────────────────────────────────────────── -->
    <aside class="admin-sidebar" :class="{ 'collapsed': isSidebarCollapsed }">
      <div class="sidebar-brand">
        <div class="logo-wrap">
          <img src="@/assets/logo.svg" alt="Acedca Logo" class="logo-img" />
        </div>
        <span class="brand-name" v-if="!isSidebarCollapsed">ACEDCA <small>Admin</small></span>
      </div>

      <nav class="sidebar-nav">
        <RouterLink to="/admin" class="nav-item" title="Dashboard">
          <LayoutDashboard :size="20" class="nav-icon" />
          <span class="nav-label" v-if="!isSidebarCollapsed">Dashboard</span>
        </RouterLink>
        <RouterLink to="/admin/resources" class="nav-item" title="Resources">
          <FileText :size="20" class="nav-icon" />
          <span class="nav-label" v-if="!isSidebarCollapsed">Resources</span>
        </RouterLink>
        <RouterLink to="/admin/courses" class="nav-item" title="Program Structure">
          <School :size="20" class="nav-icon" />
          <span class="nav-label" v-if="!isSidebarCollapsed">Structure</span>
        </RouterLink>
        <RouterLink to="/admin/users" class="nav-item" title="Users">
          <Users :size="20" class="nav-icon" />
          <span class="nav-label" v-if="!isSidebarCollapsed">Users</span>
        </RouterLink>
        <RouterLink
          v-if="auth.isSuperadmin"
          to="/admin/announcements"
          class="nav-item"
          title="Announcements"
        >
          <Megaphone :size="20" class="nav-icon" />
          <span class="nav-label" v-if="!isSidebarCollapsed">Announcements</span>
        </RouterLink>
        
        <div class="nav-spacer"></div>
        
        <RouterLink to="/" class="nav-item exit">
          <LogOut :size="20" class="nav-icon" />
          <span class="nav-label" v-if="!isSidebarCollapsed">Exit Hub</span>
        </RouterLink>
      </nav>

      <button class="sidebar-toggle" @click="isSidebarCollapsed = !isSidebarCollapsed">
        <ChevronRight v-if="isSidebarCollapsed" :size="14" />
        <ChevronLeft v-else :size="14" />
      </button>
    </aside>

    <!-- ── Main Area ──────────────────────────────────────── -->
    <main class="admin-main">
      <!-- Premium Mouse Spotlight -->
      <div class="admin-aura" aria-hidden="true"></div>

      <header class="admin-top-bar">
        <div class="top-bar-left">
          <h2 class="page-current-title">{{ pageTitle }}</h2>
        </div>
        <div class="top-bar-right">
          <ThemeToggle class="mr-4" />
          
          <div class="admin-profile">
            <div class="profile-info">
              <span class="name">{{ auth.user?.name }}</span>
              <span class="role">{{ auth.role }}</span>
            </div>
            <div class="avatar-circle">{{ auth.user?.name?.[0] }}</div>
          </div>
        </div>
      </header>

      <div class="admin-route-view">
        <slot></slot>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import ThemeToggle from '@/components/layout/ThemeToggle.vue'
import { 
  LayoutDashboard, 
  FileText, 
  School, 
  Users, 
  Megaphone,
  LogOut, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-vue-next'

const isSidebarCollapsed = ref(false)
const auth = useAuthStore()
const route = useRoute()

const pageTitle = computed(() => {
  if (route.path === '/admin') return 'Overview'
  if (route.path.includes('/resources')) return 'Resource Management'
  if (route.path.includes('/courses')) return 'Program Structure'
  if (route.path.includes('/users')) return 'User Control'
  if (route.path.includes('/announcements')) return 'Announcements'
  return 'Admin Console'
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--admin-bg);
  color: var(--admin-text);
  transition: background 300ms ease;
}

/* ── Sidebar ── */
.admin-sidebar {
  width: 260px;
  background: var(--admin-card-bg);
  border-right: 1px solid var(--admin-border);
  display: flex;
  flex-direction: column;
  transition: width 300ms cubic-bezier(0.4, 0, 0.2, 1);
  position: sticky;
  top: 0;
  height: 100vh;
  z-index: 100;
}
.admin-sidebar.collapsed { width: 72px; }

.sidebar-brand {
  height: 72px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid var(--admin-border-light);
}
.logo-wrap {
  width: 28px; height: 28px;
  display: flex; align-items: center; justify-content: center;
}
.logo-img { width: 100%; height: 100%; }
.brand-name { font-size: 15px; font-weight: 800; letter-spacing: 0.05em; color: var(--admin-text); }
.brand-name small { font-size: 10px; opacity: 0.6; color: var(--admin-primary); font-weight: 700; }

.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  text-decoration: none;
  color: var(--admin-text-muted);
  transition: all 200ms ease;
  white-space: nowrap;
}
.nav-item:hover {
  background: var(--admin-bg);
  color: var(--admin-text);
}
.nav-item.router-link-active {
  background: var(--admin-primary-soft);
  color: var(--admin-primary);
  font-weight: 600;
}
.nav-icon { flex-shrink: 0; }
.nav-label { font-size: 14px; }
.nav-spacer { flex: 1; }
.nav-item.exit { margin-top: auto; color: var(--admin-text-muted); opacity: 0.8; }
.nav-item.exit:hover { background: #FEF2F2; color: #EF4444; opacity: 1; }

.sidebar-toggle {
  position: absolute;
  right: -12px;
  top: 60px;
  width: 24px;
  height: 24px;
  background: var(--admin-card-bg);
  color: var(--admin-text-muted);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 1px solid var(--admin-border);
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  z-index: 110;
}
.sidebar-toggle:hover { color: var(--admin-primary); border-color: var(--admin-primary); }

/* ── Main ── */
.admin-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.admin-top-bar {
  height: 72px;
  background: var(--admin-card-bg);
  border-bottom: 1px solid var(--admin-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  position: sticky;
  top: 0;
  z-index: 90;
}
.page-current-title { font-size: 18px; font-weight: 700; color: var(--admin-text); }

.top-bar-right { display: flex; align-items: center; gap: 24px; }
.admin-profile { display: flex; align-items: center; gap: 12px; }
.profile-info { text-align: right; }
.name { display: block; font-size: 13px; font-weight: 600; color: var(--admin-text); }
.role { font-size: 11px; font-weight: 600; color: var(--admin-text-muted); text-transform: uppercase; }
.avatar-circle {
  width: 36px; height: 36px;
  background: var(--admin-primary-soft);
  color: var(--admin-primary);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 14px;
  border: 1px solid var(--admin-border);
}

.admin-route-view {
  padding: 32px;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  position: relative;
  z-index: 10;
}

/* ── Premium Mouse Aura ── */
.admin-aura {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 5;
  background: radial-gradient(
    600px circle at var(--mouse-x, -100%) var(--mouse-y, -100%),
    var(--admin-primary-soft),
    transparent 80%
  );
  opacity: 0.4;
  transition: opacity 0.5s ease;
}
body.dark .admin-aura { opacity: 0.15; }

@media (max-width: 1024px) {
  .admin-route-view { padding: 24px; }
}

@media (max-width: 768px) {
  .admin-sidebar { position: fixed; left: -100%; top: 0; bottom: 0; }
  .admin-sidebar.active { left: 0; }
}
</style>
