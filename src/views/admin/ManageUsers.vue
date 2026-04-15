<template>
  <AdminLayout>
    <div class="crm-module">
      <header class="module-controls">
        <div class="module-info">
          <h3>User Population Control</h3>
          <p class="muted">Manage system operators and assign protocol clearances.</p>
        </div>

        <div class="search-wrap">
          <Search :size="16" class="s-icon" />
          <input 
            v-model="searchQuery" 
            placeholder="Search by name or email..." 
            class="crm-input" 
          />
        </div>
      </header>

      <!-- Stats Section -->
      <UserStatsChart :users="admin.users" />

      <div class="md-card user-manager-card">
        <UserRoleManager :filter="searchQuery" />
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AdminLayout from './AdminLayout.vue'
import UserRoleManager from '@/components/admin/UserRoleManager.vue'
import UserStatsChart from '@/components/admin/UserStatsChart.vue'
import { Search } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'

const admin = useAdminStore()
const searchQuery = ref('')

onMounted(() => {
  admin.fetchUsers()
})
</script>

<style scoped>
.crm-module { display: flex; flex-direction: column; gap: 24px; }
.module-controls { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
.module-info h3 { font-size: 18px; font-weight: 800; color: var(--admin-text); }
.module-controls .muted { font-size: 14px; color: var(--admin-text-muted); }

.search-wrap { position: relative; flex: 1; max-width: 320px; }
.s-icon { position: absolute; left: 14px; top: 13px; color: var(--admin-text-muted); }
.crm-input {
  width: 100%; height: 42px; background: var(--admin-input-bg);
  border: 1px solid var(--admin-border); border-radius: 8px;
  padding: 0 16px 0 40px; font-size: 14px; color: var(--admin-text);
  transition: border-color 0.2s;
}
.crm-input:focus { border-color: var(--admin-primary); outline: none; }

.md-card { background: var(--admin-card-bg); border: 1px solid var(--admin-border); border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.user-manager-card { padding: 0; overflow: hidden; }
</style>
