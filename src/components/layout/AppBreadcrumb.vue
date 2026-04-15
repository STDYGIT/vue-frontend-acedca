<template>
  <div class="md-breadcrumb-bar" v-if="breadcrumbs.length">
    <div class="md-breadcrumb-scroll-container">
      <div class="md-breadcrumb-inner">
        <RouterLink to="/" class="md-breadcrumb-home-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </RouterLink>

        <template v-for="(bc, i) in breadcrumbs" :key="bc.path ?? i">
          <div class="md-breadcrumb-divider">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
          
          <RouterLink 
            v-if="bc.path && i < breadcrumbs.length - 1" 
            :to="bc.path" 
            class="md-breadcrumb-item"
          >
            {{ bc.label }}
          </RouterLink>
          <span v-else class="md-breadcrumb-item current">
            {{ bc.label }}
          </span>
        </template>
      </div>
    </div>
    <div class="md-breadcrumb-mask-end"></div>
  </div>
</template>

<script setup>
defineProps({ breadcrumbs: { type: Array, required: true } })
</script>

<style scoped>
.md-breadcrumb-bar {
  position: sticky;
  top: 64px;
  z-index: 50;
  display: flex;
  align-items: center;
  height: 48px;
  background: rgba(var(--md-surface-rgb), 0.7);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(var(--md-outline-rgb), 0.08);
  width: 100%;
}

.theme-admin .md-breadcrumb-bar {
  top: 0;
  background: rgba(var(--admin-surface-rgb, 20,20,31), 0.8);
}

.md-breadcrumb-scroll-container {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  display: flex;
  align-items: center;
  padding: 0 40px 0 16px;
}
.md-breadcrumb-scroll-container::-webkit-scrollbar { display: none; }

.md-breadcrumb-inner {
  display: flex;
  align-items: center;
  gap: 0;
  white-space: nowrap;
}

.md-breadcrumb-home-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  color: var(--md-primary);
  background: rgba(var(--md-primary-rgb), 0.08);
  transition: all 0.2s ease;
  flex-shrink: 0;
}
.md-breadcrumb-home-icon:hover {
  background: rgba(var(--md-primary-rgb), 0.15);
  transform: translateY(-1px);
}

.md-breadcrumb-divider {
  display: flex;
  align-items: center;
  margin: 0 4px;
  color: var(--md-outline);
  opacity: 0.5;
  flex-shrink: 0;
}

.md-breadcrumb-item {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--md-on-surface-variant);
  text-decoration: none;
  padding: 4px 10px;
  border-radius: 8px;
  transition: all 0.2s ease;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
}
.md-breadcrumb-item:not(.current):hover {
  background: rgba(var(--md-on-surface-rgb), 0.05);
  color: var(--md-primary);
}

.md-breadcrumb-item.current {
  color: var(--md-on-surface);
  font-weight: 600;
  background: rgba(var(--md-surface-container-rgb), 0.5);
}

.md-breadcrumb-mask-end {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 60px;
  background: linear-gradient(to right, transparent, var(--md-background));
  pointer-events: none;
  z-index: 2;
}
.theme-admin .md-breadcrumb-mask-end {
  background: linear-gradient(to right, transparent, var(--admin-bg, #0f121d));
}

@media (max-width: 640px) {
  .md-breadcrumb-bar { height: 42px; top: 52px; }
  .md-breadcrumb-item { font-size: 11.5px; max-width: 140px; }
  .md-breadcrumb-divider { margin: 0 2px; }
  .md-breadcrumb-scroll-container { padding: 0 32px 0 12px; }
}
</style>
