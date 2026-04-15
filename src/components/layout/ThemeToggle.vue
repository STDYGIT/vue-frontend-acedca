<template>
  <div class="theme-toggle">
    <button 
      v-for="mode in modes" 
      :key="mode.id"
      :class="['mode-btn', ui.theme === mode.id ? 'active' : '']"
      @click="ui.setTheme(mode.id)"
      :title="mode.label"
    >
      <component :is="mode.icon" :size="16" />
    </button>
  </div>
</template>

<script setup>
import { useUIStore } from '@/stores/ui'
import { Sun, Moon, Monitor } from 'lucide-vue-next'

const ui = useUIStore()

const modes = [
  { id: 'light',  label: 'Light Mode',  icon: Sun },
  { id: 'dark',   label: 'Dark Mode',   icon: Moon },
  { id: 'system', label: 'System Sync', icon: Monitor },
]
</script>

<style scoped>
.theme-toggle {
  display: flex;
  background: var(--admin-border);
  padding: 4px;
  border-radius: 10px;
  gap: 2px;
}
.mode-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: var(--admin-text-muted);
  cursor: pointer;
  transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
}
.mode-btn:hover {
  color: var(--admin-text);
  background: var(--admin-primary-soft);
}
.mode-btn.active {
  background: var(--admin-card-bg);
  color: var(--admin-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Tooltip style if needed or use native title */
</style>
