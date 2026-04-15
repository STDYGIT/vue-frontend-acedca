<template>
  <div class="user-role-manager">
    <div v-if="loading" class="loading-state">
      <div class="skeleton-table">
        <div v-for="i in 5" :key="i" class="skeleton-line"></div>
      </div>
    </div>
    <div v-else class="table-container">
      <table class="crm-table">
        <thead>
          <tr>
            <th>User Identity</th>
            <th>Email Address</th>
            <th>Current Role</th>
            <th v-if="isSuperadmin">Clearance Control</th>
            <th class="text-right">Enrolled Date</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.id" class="table-row">
            <td>
              <div class="user-cell">
                <span class="u-name">{{ user.name }}</span>
                <span class="u-id">UID: {{ user.id.substring(0,6).toUpperCase() }}</span>
              </div>
            </td>
            <td class="email-text">{{ user.email }}</td>
            <td>
              <span class="role-chip" :class="`chip-${user.role}`">{{ user.role }}</span>
            </td>
            <td v-if="isSuperadmin">
              <div v-if="user.id !== currentUser?.id" class="select-wrap">
                <select
                  :id="`role-select-${user.id}`"
                  class="crm-select-sm"
                  :value="user.role"
                  @change="changeRole(user, $event.target.value)"
                  :disabled="pendingId === user.id"
                >
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                  <option value="superadmin">Super Admin</option>
                </select>
                <div v-if="pendingId === user.id" class="sync-dot"></div>
                <button
                  class="action-btn-sm delete"
                  @click="confirmDelete(user)"
                  v-if="user.id !== currentUser?.id"
                  title="Remove User"
                >
                  <Trash2 :size="14" />
                </button>
              </div>
              <span v-else class="self-tag">Self (Master)</span>
            </td>
            <td class="date-text text-right">{{ formatDate(user.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { useAuthStore } from '@/stores/auth'
import { Trash2 } from 'lucide-vue-next'

const props = defineProps({
  filter: { type: String, default: '' }
})

const admin = useAdminStore()
const auth = useAuthStore()
const showToast = inject('showToast', () => {})

const users = ref([])
const loading = ref(true)
const pendingId = ref(null)
const isSuperadmin = auth.isSuperadmin
const currentUser = auth.user

const filteredUsers = computed(() => {
  const q = props.filter.toLowerCase()
  if (!q) return users.value
  return users.value.filter(u => 
    u.name.toLowerCase().includes(q) || 
    u.email.toLowerCase().includes(q)
  )
})

async function changeRole(user, role) {
  pendingId.value = user.id
  try {
    await admin.updateRole(user.id, role)
    const idx = users.value.findIndex(u => u.id === user.id)
    if (idx !== -1) users.value[idx].role = role
    showToast(`Role updated for ${user.name}`, 'success')
  } catch (err) {
    showToast('Failed to update role', 'error')
  } finally {
    pendingId.value = null
  }
}

async function confirmDelete(user) {
  if (!confirm(`Are you sure you want to permanently remove user ${user.name}? This action cannot be undone.`)) return
  try {
    await admin.removeUser(user.id)
    users.value = users.value.filter(u => u.id !== user.id)
    showToast('User removed from system.', 'success')
  } catch (err) {
    showToast('Failed to remove user', 'error')
  }
}

function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  })
}

onMounted(async () => {
  await admin.fetchUsers()
  users.value = admin.users
  loading.value = false
})
</script>

<style scoped>
.user-role-manager { width: 100%; }

.crm-table { width: 100%; border-collapse: collapse; }
.crm-table th {
  text-align: left; padding: 14px 20px; font-size: 11px; font-weight: 700;
  color: var(--admin-text-muted); text-transform: uppercase; letter-spacing: 0.05em;
  background: var(--admin-bg); border-bottom: 1px solid var(--admin-border);
}
.table-row { border-bottom: 1px solid var(--admin-border-light); transition: background 150ms; }
.table-row:hover { background: var(--admin-bg); }
.table-row td { padding: 14px 20px; vertical-align: middle; }

.user-cell { display: flex; flex-direction: column; gap: 2px; }
.u-name { font-size: 14px; font-weight: 600; color: var(--admin-text); }
.u-id { font-size: 10px; font-weight: 700; color: var(--admin-text-muted); font-family: monospace; }

.email-text { font-size: 13px; color: var(--admin-text); opacity: 0.8; }
.date-text { font-size: 13px; color: var(--admin-text-muted); }

.role-chip {
  display: inline-flex; padding: 2px 10px; border-radius: 99px;
  font-size: 11px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.02em;
}
.chip-student { background: var(--admin-bg); color: var(--admin-text-muted); border: 1px solid var(--admin-border); }
.chip-admin { background: var(--admin-primary-soft); color: var(--admin-primary); }
.chip-superadmin { background: var(--admin-danger-soft); color: var(--admin-danger); }

.select-wrap { display: flex; align-items: center; gap: 8px; }
.crm-select-sm {
  height: 32px; background: var(--admin-input-bg); border: 1px solid var(--admin-border);
  border-radius: 6px; padding: 0 8px; font-size: 12px;
  color: var(--admin-text); cursor: pointer;
}
.crm-select-sm:focus { border-color: var(--admin-primary); outline: none; box-shadow: 0 0 0 3px var(--admin-primary-soft); }

.action-btn-sm {
  width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
  border-radius: 6px; border: 1px solid var(--admin-border); 
  background: var(--admin-card-bg); cursor: pointer; transition: all 150ms;
  color: var(--admin-text-muted);
}
.action-btn-sm:hover { color: var(--admin-primary); border-color: var(--admin-primary); background: var(--admin-primary-soft); }
.action-btn-sm.delete:hover { color: #EF4444; border-color: #EF4444; background: #FEF2F2; }

.self-tag { 
  display: inline-block; font-size: 11px; font-weight: 800; 
  color: var(--admin-primary); padding: 2px 10px; background: var(--admin-primary-soft); 
  border-radius: 6px; border: 1.5px solid var(--admin-primary);
}

.text-right { text-align: right; }

.loading-state { padding: 40px 0; }
.skeleton-table { display: flex; flex-direction: column; gap: 12px; }
.skeleton-line { height: 40px; background: var(--admin-bg); border-radius: 4px; }

.sync-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--admin-primary); animation: pulse 1s infinite;
}
@keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.4; } 100% { opacity: 1; } }
</style>
