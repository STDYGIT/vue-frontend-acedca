<template>
  <AdminLayout>
    <div class="crm-module">
      <!-- ── Module Header ────────────────────────────────── -->
      <header class="module-controls">
        <div class="filter-group">
          <div class="search-input-wrap">
            <Search :size="16" class="search-icon" />
            <input 
              v-model="searchQuery" 
              @input="onSearch" 
              class="crm-input" 
              placeholder="Search by title or ID..." 
            />
          </div>
          <select v-model="typeFilter" @change="fetchResources(1)" class="crm-select">
            <option value="">All Content Types</option>
            <option value="pyq">PYQ</option>
            <option value="notes">Notes</option>
            <option value="book">Books</option>
            <option value="video">Videos</option>
            <option value="syllabus">Syllabus</option>
          </select>
        </div>
        
        <button class="add-btn" @click="showUpload = !showUpload">
          <Plus :size="18" />
          {{ showUpload ? 'Cancel' : 'Add Resource' }}
        </button>
      </header>

      <!-- ── Upload/Edit Module ────────────────────────── -->
      <transition name="slide-down">
        <div v-if="showUpload || editingResource" class="upload-island">
          <ResourceUploadForm 
            :key="editingResource?.id || 'new'"
            :initialData="editingResource"
            @saved="onSaved" 
            @cancel="cancelEdit" 
          />
        </div>
      </transition>

      <!-- ── Resources Table ──────────────────────────────── -->
      <div class="table-panel table-card">
        <div v-if="loading" class="table-loading">
          <div v-for="i in 5" :key="i" class="skeleton-row"></div>
        </div>
        <div v-else-if="resources.length" class="table-container">
          <table class="crm-table">
            <thead>
              <tr>
                <th>Resource Information</th>
                <th>Category</th>
                <th>Context</th>
                <th>Date Added</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in resources" :key="r.id" class="table-row">
                <td>
                  <div class="res-info-cell">
                    <span class="res-name">{{ r.title }}</span>
                    <span class="res-sub-id">ID: {{ r.id.substring(0,8).toUpperCase() }}</span>
                  </div>
                </td>
                <td>
                  <div class="type-chip-wrap">
                    <span class="type-chip" :class="`chip-${r.resource_type}`">
                      {{ r.resource_type }}
                    </span>
                  </div>
                </td>
                <td>
                  <div class="context-cell">
                    <span class="subj-name">{{ r.subject_name || 'General' }}</span>
                    <span class="subj-year">{{ r.year || 'N/A' }}</span>
                  </div>
                </td>
                <td>
                  <span class="date-text">{{ new Date(r.created_at).toLocaleDateString() }}</span>
                </td>
                <td class="text-right">
                  <div class="action-cell">
                    <a :href="r.url" target="_blank" class="action-btn" title="View">
                      <Eye :size="16" />
                    </a>
                    <button class="action-btn" @click="startEdit(r)" title="Edit">
                      <Pencil :size="16" />
                    </button>
                    <button class="action-btn delete" @click="confirmDelete(r)" title="Remove">
                      <Trash2 :size="16" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty-state">
          <div class="empty-icon-box"><FileText :size="40" /></div>
          <h3>No assets found</h3>
          <p>Try adjusting your search or filters to locate specific content.</p>
        </div>
      </div>

      <!-- ── Pagination ──────────────────────────────────── -->
      <div v-if="totalPages > 1" class="crm-pagination">
        <div class="pagination-info">
          Showing <span class="count">{{ resources.length }}</span> of {{ total }} entries
        </div>
        <div class="pagination-buttons">
          <button class="p-btn" :disabled="page === 1" @click="fetchResources(page - 1)">
            <ChevronLeft :size="16" />
            Prev
          </button>
          <div class="p-pages">{{ page }} / {{ totalPages }}</div>
          <button class="p-btn" :disabled="page === totalPages" @click="fetchResources(page + 1)">
            Next
            <ChevronRight :size="16" />
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import axios from 'axios'
import AdminLayout from './AdminLayout.vue'
import ResourceUploadForm from '@/components/admin/ResourceUploadForm.vue'
import { useAdminStore } from '@/stores/admin'
import { 
  Search, 
  Plus, 
  Eye, 
  Trash2, 
  Pencil,
  FileText, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-vue-next'

const showUpload = ref(false)
const editingResource = ref(null)
const resources = ref([])
const loading = ref(true)
const total = ref(0)
const page = ref(1)
const perPage = 50
const searchQuery = ref('')
const typeFilter = ref('')
const showToast = inject('showToast', () => {})

function startEdit(res) {
  editingResource.value = res
  showUpload.value = false
}

function cancelEdit() {
  editingResource.value = null
  showUpload.value = false
}

function onSaved(updatedRes) {
  if (editingResource.value) {
    const idx = resources.value.findIndex(r => r.id === updatedRes.id)
    if (idx !== -1) resources.value[idx] = updatedRes
    showToast('Resource metadata updated.', 'success')
  } else {
    resources.value.unshift(updatedRes)
    total.value++
    showToast('New resource indexed.', 'success')
  }
  cancelEdit()
}

const totalPages = computed(() => Math.ceil(total.value / perPage))

let searchTimer = null
function onSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => fetchResources(1), 300)
}

async function fetchResources(p = 1) {
  loading.value = true
  page.value = p
  try {
    const res = await axios.get('/api/admin/resources', {
      params: { page: p, per_page: perPage, type: typeFilter.value || undefined, q: searchQuery.value || undefined }
    })
    resources.value = res.data.resources
    total.value = res.data.total
  } catch (err) {
    console.error('Failed to fetch resources', err)
  } finally {
    loading.value = false
  }
}

async function confirmDelete(resource) {
  if (!confirm(`Are you sure you want to permanently delete "${resource.title}"?`)) return
  try {
    const adminStore = useAdminStore()
    await adminStore.deleteResource(resource.id)
    resources.value = resources.value.filter(r => r.id !== resource.id)
    total.value--
    showToast('Resource permanently purged.', 'success')
  } catch (err) {
    showToast('Purge failed. Protocol error.', 'error')
  }
}

onMounted(() => fetchResources())
</script>

<style scoped>
.crm-module { display: flex; flex-direction: column; gap: 24px; }

/* ── Module Header ── */
.module-controls {
  display: flex; justify-content: space-between; align-items: center;
  gap: 20px; flex-wrap: wrap; margin-bottom: 8px;
}
.filter-group { display: flex; gap: 12px; flex: 1; min-width: 300px; }

.search-input-wrap { position: relative; flex: 1; max-width: 400px; }
.search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--admin-text-muted); }
.crm-input {
  width: 100%; height: 42px; background: var(--admin-input-bg);
  border: 1px solid var(--admin-border); border-radius: 8px;
  padding: 0 16px 0 40px; font-size: 14px; color: var(--admin-text);
  transition: all 200ms ease;
}
.crm-input:focus { border-color: var(--admin-primary); box-shadow: 0 0 0 3px var(--admin-primary-soft); outline: none; }

.crm-select {
  height: 42px; background: var(--admin-input-bg); border: 1px solid var(--admin-border);
  border-radius: 8px; padding: 0 32px 0 16px; font-size: 14px;
  color: var(--admin-text); cursor: pointer; appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 10px center;
}

.add-btn {
  display: flex; align-items: center; gap: 8px;
  background: var(--admin-primary); color: white; padding: 0 20px; height: 42px;
  border-radius: 8px; font-size: 14px; font-weight: 600;
  border: none; cursor: pointer; transition: background 200ms;
}
.add-btn:hover { background: var(--admin-primary); filter: brightness(1.1); }

/* ── Table & Cards ── */
.table-panel { background: var(--admin-card-bg); border: 1px solid var(--admin-border); border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.table-card { overflow: hidden; }
.crm-table { width: 100%; border-collapse: collapse; }
.crm-table th {
  text-align: left; padding: 14px 24px; font-size: 11px; font-weight: 700;
  color: var(--admin-text-muted); text-transform: uppercase; letter-spacing: 0.05em;
  background: var(--admin-bg); border-bottom: 1px solid var(--admin-border);
}
.table-row { border-bottom: 1px solid var(--admin-border-light); transition: background 150ms; }
.table-row:hover { background: var(--admin-bg); }
.table-row td { padding: 16px 24px; vertical-align: middle; }

.res-info-cell { display: flex; flex-direction: column; gap: 2px; }
.res-name { font-size: 14px; font-weight: 600; color: var(--admin-text); }
.res-sub-id { font-size: 11px; font-weight: 700; color: var(--admin-text-muted); font-family: monospace; }

.type-chip {
  display: inline-flex; padding: 4px 10px; border-radius: 99px; font-size: 11px;
  font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em;
}
.chip-pyq     { background: var(--admin-primary-soft); color: var(--admin-primary); }
.chip-notes   { background: rgba(16, 185, 129, 0.1); color: #10B981; }
.chip-book    { background: rgba(245, 158, 11, 0.1); color: #F59E0B; }
.chip-video   { background: rgba(236, 72, 153, 0.1); color: #EC4899; }
.chip-syllabus { background: rgba(59, 130, 246, 0.1); color: #3B82F6; }

.context-cell { display: flex; flex-direction: column; }
.subj-name { font-size: 13px; font-weight: 600; color: var(--admin-text); opacity: 0.8; }
.subj-year { font-size: 11px; color: var(--admin-text-muted); }
.date-text { font-size: 13px; color: var(--admin-text-muted); }

.action-cell { display: flex; justify-content: flex-end; gap: 8px; }
.action-btn {
  width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;
  border-radius: 6px; border: 1px solid var(--admin-border); color: var(--admin-text-muted);
  background: var(--admin-card-bg); cursor: pointer; transition: all 200ms;
}
.action-btn:hover { border-color: var(--admin-primary); color: var(--admin-primary); background: var(--admin-primary-soft); }
.action-btn.delete:hover { border-color: #EF4444; color: #EF4444; background: #FEF2F2; }

/* ── Pagination ── */
.crm-pagination {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 24px; background: var(--admin-card-bg); border: 1px solid var(--admin-border); border-radius: 12px;
}
.pagination-info { font-size: 13px; color: var(--admin-text-muted); }
.pagination-info .count { font-weight: 700; color: var(--admin-text); }
.pagination-buttons { display: flex; align-items: center; gap: 20px; }
.p-btn {
  display: flex; align-items: center; gap: 6px; padding: 6px 12px;
  border-radius: 6px; border: 1px solid var(--admin-border); background: var(--admin-card-bg);
  font-size: 13px; font-weight: 600; color: var(--admin-text-muted); cursor: pointer;
  transition: all 200ms;
}
.p-btn:hover:not(:disabled) { border-color: var(--admin-primary); color: var(--admin-primary); }
.p-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.p-pages { font-size: 13px; font-weight: 700; color: var(--admin-text); }

/* ── Empty State ── */
.empty-state { padding: 60px 0; text-align: center; color: var(--admin-text-muted); }
.empty-icon-box { margin-bottom: 20px; opacity: 0.4; }
.empty-state h3 { font-size: 18px; font-weight: 700; color: var(--admin-text); margin-bottom: 8px; }

/* ── Transitions ── */
.slide-down-enter-active, .slide-down-leave-active { transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1); }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; transform: translateY(-10px); }

.skeleton-row { height: 50px; background: var(--admin-bg); margin-bottom: 1px; }
</style>
