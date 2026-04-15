<template>
  <AdminLayout>
    <div class="announcements-page">

      <!-- ── Page Header ──────────────────────────────────── -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Announcements</h1>
          <p class="page-subtitle">Broadcast updates to all registered users</p>
        </div>
        <button class="btn-primary" @click="openCreateModal">
          <Plus :size="16" />
          New Announcement
        </button>
      </div>

      <!-- ── Stats Row ─────────────────────────────────────── -->
      <div class="stats-row">
        <div class="stat-card">
          <span class="stat-value">{{ announcements.length }}</span>
          <span class="stat-label">Total</span>
        </div>
        <div class="stat-card">
          <span class="stat-value active-val">{{ activeCount }}</span>
          <span class="stat-label">Active</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ emailSentCount }}</span>
          <span class="stat-label">Emails Sent</span>
        </div>
      </div>

      <!-- ── Announcements List ─────────────────────────────── -->
      <div class="card" v-if="!loading">
        <div v-if="announcements.length === 0" class="empty-state">
          <Megaphone :size="40" class="empty-icon" />
          <p>No announcements yet. Create your first one.</p>
        </div>

        <div v-else class="ann-list">
          <div
            v-for="ann in announcements"
            :key="ann.id"
            class="ann-row"
            :class="{ 'ann-row--active': ann.is_active }"
          >
            <!-- Active indicator bar -->
            <div class="active-bar" :class="{ 'bar-on': ann.is_active }"></div>

            <!-- Content block -->
            <div class="ann-body">
              <div class="ann-meta-row">
                <span class="ann-title">{{ ann.title }}</span>
                <div class="badge-group">
                  <span class="badge" :class="ann.is_active ? 'badge-active' : 'badge-inactive'">
                    <span class="badge-dot"></span>
                    {{ ann.is_active ? 'Active' : 'Inactive' }}
                  </span>
                  <span class="badge" :class="ann.email_sent ? 'badge-sent' : 'badge-pending'">
                    <Mail :size="11" />
                    {{ ann.email_sent ? 'Email Sent' : ann.send_email ? 'Email Pending' : 'No Email' }}
                  </span>
                </div>
              </div>
              <p class="ann-message">{{ ann.message }}</p>
              <p class="ann-date">
                Created {{ formatDate(ann.created_at) }}
                <span v-if="ann.creator_name"> · by {{ ann.creator_name }}</span>
              </p>
            </div>

            <!-- Actions -->
            <div class="ann-actions">
              <button
                class="action-btn"
                :class="ann.is_active ? 'btn-deactivate' : 'btn-activate'"
                :title="ann.is_active ? 'Deactivate' : 'Set Active'"
                @click="toggleActive(ann)"
                :disabled="toggling === ann.id"
              >
                <component :is="ann.is_active ? EyeOff : Eye" :size="15" />
              </button>
              <button
                class="action-btn btn-email"
                title="Send Email Blast"
                @click="sendEmail(ann)"
                :disabled="emailing === ann.id"
              >
                <Send :size="15" />
              </button>
              <button
                class="action-btn btn-edit"
                title="Edit"
                @click="openEditModal(ann)"
              >
                <Pencil :size="15" />
              </button>
              <button
                class="action-btn btn-delete"
                title="Delete"
                @click="confirmDelete(ann)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Loading ─────────────────────────────────────────── -->
      <div v-else class="loading-state">
        <div class="spinner"></div>
        <p>Loading announcements…</p>
      </div>

    </div>

    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Create / Edit Modal                                      -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal-box">
            <div class="modal-header">
              <h2 class="modal-title">{{ isEditing ? 'Edit Announcement' : 'New Announcement' }}</h2>
              <button class="modal-close" @click="closeModal">
                <X :size="18" />
              </button>
            </div>

            <form @submit.prevent="submitForm" class="modal-form">
              <!-- Title -->
              <div class="form-group">
                <label class="form-label">Title <span class="req">*</span></label>
                <input
                  v-model="form.title"
                  class="form-input"
                  placeholder="e.g. Platform Maintenance on Saturday"
                  required
                  maxlength="255"
                />
              </div>

              <!-- Message -->
              <div class="form-group">
                <label class="form-label">Message <span class="req">*</span></label>
                <textarea
                  v-model="form.message"
                  class="form-input form-textarea"
                  placeholder="Write your announcement message here…"
                  required
                  rows="4"
                ></textarea>
              </div>

              <!-- Toggles row -->
              <div class="toggles-row">
                <!-- is_active -->
                <label class="toggle-label" v-if="!isEditing">
                  <span class="toggle-text">
                    <Eye :size="14" />
                    Set as Active
                  </span>
                  <div class="toggle-switch" :class="{ 'on': form.is_active }" @click="form.is_active = !form.is_active">
                    <div class="toggle-thumb"></div>
                  </div>
                </label>

                <!-- send_email -->
                <label class="toggle-label">
                  <span class="toggle-text">
                    <Mail :size="14" />
                    Send Email to All Users
                  </span>
                  <div class="toggle-switch" :class="{ 'on': form.send_email }" @click="form.send_email = !form.send_email">
                    <div class="toggle-thumb"></div>
                  </div>
                </label>
              </div>

              <p v-if="form.send_email" class="email-warning">
                ⚠️ This will send an email to <strong>all registered users</strong>. The blast runs in the background — it may take a few minutes.
              </p>

              <!-- Actions -->
              <div class="modal-actions">
                <button type="button" class="btn-secondary" @click="closeModal">Cancel</button>
                <button type="submit" class="btn-primary" :disabled="submitting">
                  <span v-if="submitting" class="btn-spinner"></span>
                  {{ submitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Announcement' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Delete Confirm Modal                                     -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <Transition name="modal-fade">
        <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
          <div class="modal-box modal-box--sm">
            <div class="modal-header">
              <h2 class="modal-title">Delete Announcement</h2>
              <button class="modal-close" @click="deleteTarget = null"><X :size="18" /></button>
            </div>
            <p class="delete-msg">
              Are you sure you want to permanently delete <strong>{{ deleteTarget.title }}</strong>? This cannot be undone.
            </p>
            <div class="modal-actions">
              <button class="btn-secondary" @click="deleteTarget = null">Cancel</button>
              <button class="btn-danger" @click="executeDelete" :disabled="deleting">
                <span v-if="deleting" class="btn-spinner"></span>
                {{ deleting ? 'Deleting…' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, inject, onMounted } from 'vue'
import axios from 'axios'
import AdminLayout from '@/views/admin/AdminLayout.vue'
import {
  Plus, Megaphone, Mail, Eye, EyeOff, Send,
  Pencil, Trash2, X
} from 'lucide-vue-next'

const API = import.meta.env.VITE_API_BASE_URL || ''
const showToast = inject('showToast')

// ── State ──────────────────────────────────────────────
const announcements = ref([])
const loading = ref(true)
const toggling = ref(null)
const emailing = ref(null)
const deleting = ref(false)
const deleteTarget = ref(null)
const submitting = ref(false)
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({ title: '', message: '', is_active: false, send_email: false })

// ── Computed ───────────────────────────────────────────
const activeCount = computed(() => announcements.value.filter(a => a.is_active).length)
const emailSentCount = computed(() => announcements.value.filter(a => a.email_sent).length)

// ── Fetch ──────────────────────────────────────────────
async function fetchAll() {
  try {
    loading.value = true
    const res = await axios.get(`${API}/api/admin/announcements`)
    announcements.value = res.data.announcements
  } catch (e) {
    showToast('Failed to load announcements', 'error')
  } finally {
    loading.value = false
  }
}

// ── Create / Edit ──────────────────────────────────────
function openCreateModal() {
  isEditing.value = false
  editingId.value = null
  form.value = { title: '', message: '', is_active: false, send_email: false }
  showModal.value = true
}

function openEditModal(ann) {
  isEditing.value = true
  editingId.value = ann.id
  form.value = { title: ann.title, message: ann.message, send_email: ann.send_email }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function submitForm() {
  submitting.value = true
  try {
    if (isEditing.value) {
      await axios.patch(`${API}/api/admin/announcements/${editingId.value}`, {
        title: form.value.title,
        message: form.value.message,
        send_email: form.value.send_email,
      })
      showToast('Announcement updated', 'success')
    } else {
      await axios.post(`${API}/api/admin/announcements`, form.value)
      showToast('Announcement created' + (form.value.send_email ? ' — email blast started' : ''), 'success')
    }
    closeModal()
    await fetchAll()
  } catch (e) {
    showToast(e.response?.data?.error || 'Failed to save', 'error')
  } finally {
    submitting.value = false
  }
}

// ── Toggle Active ──────────────────────────────────────
async function toggleActive(ann) {
  toggling.value = ann.id
  try {
    await axios.patch(`${API}/api/admin/announcements/${ann.id}/toggle`)
    showToast(ann.is_active ? 'Announcement deactivated' : 'Announcement activated', 'success')
    await fetchAll()
  } catch (e) {
    showToast('Failed to toggle', 'error')
  } finally {
    toggling.value = null
  }
}

// ── Send Email ─────────────────────────────────────────
async function sendEmail(ann) {
  emailing.value = ann.id
  try {
    await axios.post(`${API}/api/admin/announcements/${ann.id}/send-email`)
    showToast('Email blast started in background', 'success')
  } catch (e) {
    showToast(e.response?.data?.error || 'Failed to send email', 'error')
  } finally {
    emailing.value = null
  }
}

// ── Delete ─────────────────────────────────────────────
function confirmDelete(ann) {
  deleteTarget.value = ann
}

async function executeDelete() {
  deleting.value = true
  try {
    await axios.delete(`${API}/api/admin/announcements/${deleteTarget.value.id}`)
    showToast('Announcement deleted', 'success')
    deleteTarget.value = null
    await fetchAll()
  } catch (e) {
    showToast('Failed to delete', 'error')
  } finally {
    deleting.value = false
  }
}

// ── Utils ──────────────────────────────────────────────
function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

onMounted(fetchAll)
</script>

<style scoped>
.announcements-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ── Header ── */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.page-title  { font-size: 22px; font-weight: 800; color: var(--admin-text); margin: 0; }
.page-subtitle { font-size: 13px; color: var(--admin-text-muted); margin: 4px 0 0; }

/* ── Stats ── */
.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.stat-card {
  background: var(--admin-card-bg);
  border: 1px solid var(--admin-border);
  border-radius: 12px;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stat-value { font-size: 28px; font-weight: 800; color: var(--admin-text); }
.stat-value.active-val { color: var(--admin-primary, #6c63ff); }
.stat-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--admin-text-muted); font-weight: 600; }

/* ── Card / List ── */
.card {
  background: var(--admin-card-bg);
  border: 1px solid var(--admin-border);
  border-radius: 14px;
  overflow: hidden;
}
.ann-list { display: flex; flex-direction: column; }

.ann-row {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--admin-border-light, rgba(0,0,0,0.06));
  transition: background 200ms ease;
  position: relative;
}
.ann-row:last-child { border-bottom: none; }
.ann-row:hover { background: var(--admin-bg); }
.ann-row--active { background: rgba(108, 99, 255, 0.03); }

.active-bar {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 3px;
  background: transparent;
  transition: background 200ms ease;
}
.active-bar.bar-on { background: #6c63ff; }

.ann-body { flex: 1; min-width: 0; }
.ann-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 6px;
}
.ann-title  { font-size: 15px; font-weight: 700; color: var(--admin-text); }
.ann-message {
  font-size: 13.5px;
  color: var(--admin-text-muted);
  line-height: 1.55;
  margin: 0 0 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.ann-date { font-size: 11.5px; color: var(--admin-text-muted); opacity: 0.7; margin: 0; }

/* ── Badges ── */
.badge-group { display: flex; gap: 6px; flex-wrap: wrap; }
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 100px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.badge-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.badge-active   { background: rgba(34,197,94,0.12); color: #22c55e; }
.badge-inactive { background: rgba(156,163,175,0.15); color: #9ca3af; }
.badge-sent     { background: rgba(59,130,246,0.12); color: #3b82f6; }
.badge-pending  { background: rgba(245,158,11,0.12); color: #f59e0b; }

/* ── Actions ── */
.ann-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}
.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--admin-border);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--admin-text-muted);
  transition: all 180ms ease;
}
.action-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-activate:hover  { background: rgba(34,197,94,0.1);  color: #22c55e; border-color: #22c55e; }
.btn-deactivate:hover{ background: rgba(156,163,175,0.1);color: #9ca3af; border-color: #9ca3af; }
.btn-email:hover     { background: rgba(59,130,246,0.1);  color: #3b82f6; border-color: #3b82f6; }
.btn-edit:hover      { background: rgba(108,99,255,0.1);  color: #6c63ff; border-color: #6c63ff; }
.btn-delete:hover    { background: rgba(239,68,68,0.1);   color: #ef4444; border-color: #ef4444; }

/* ── Buttons ── */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 20px;
  background: var(--admin-primary, #6c63ff);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 200ms ease;
}
.btn-primary:hover { opacity: 0.9; transform: translateY(-1px); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

.btn-secondary {
  padding: 10px 20px;
  background: transparent;
  border: 1px solid var(--admin-border);
  color: var(--admin-text-muted);
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 180ms ease;
}
.btn-secondary:hover { border-color: var(--admin-text-muted); color: var(--admin-text); }

.btn-danger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 20px;
  background: rgba(239,68,68,0.12);
  color: #ef4444;
  border: 1px solid rgba(239,68,68,0.3);
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 180ms ease;
}
.btn-danger:hover { background: #ef4444; color: #fff; }
.btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-spinner {
  width: 14px; height: 14px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  display: inline-block;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Empty / Loading ── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px 20px;
  color: var(--admin-text-muted);
  font-size: 14px;
}
.empty-icon { opacity: 0.3; }

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 60px;
  color: var(--admin-text-muted);
  font-size: 14px;
}
.spinner {
  width: 32px; height: 32px;
  border: 3px solid var(--admin-border);
  border-top-color: var(--admin-primary, #6c63ff);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* ── Modal ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(6px);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.modal-box {
  background: var(--admin-card-bg);
  border: 1px solid var(--admin-border);
  border-radius: 16px;
  width: 100%;
  max-width: 540px;
  padding: 28px;
  box-shadow: 0 24px 64px rgba(0,0,0,0.35);
}
.modal-box--sm { max-width: 420px; }
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}
.modal-title { font-size: 17px; font-weight: 800; color: var(--admin-text); margin: 0; }
.modal-close {
  width: 32px; height: 32px;
  border-radius: 8px;
  border: 1px solid var(--admin-border);
  background: transparent;
  color: var(--admin-text-muted);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
}
.modal-close:hover { background: var(--admin-bg); color: var(--admin-text); }

.modal-form { display: flex; flex-direction: column; gap: 18px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-label { font-size: 13px; font-weight: 700; color: var(--admin-text); }
.req { color: #ef4444; }
.form-input {
  background: var(--admin-bg);
  border: 1px solid var(--admin-border);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 14px;
  color: var(--admin-text);
  outline: none;
  transition: border-color 200ms ease;
  width: 100%;
  box-sizing: border-box;
  font-family: inherit;
}
.form-input:focus { border-color: var(--admin-primary, #6c63ff); }
.form-textarea { resize: vertical; min-height: 100px; }

/* Toggle row */
.toggles-row { display: flex; flex-direction: column; gap: 12px; }
.toggle-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
}
.toggle-text {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--admin-text);
}
.toggle-switch {
  flex-shrink: 0;
  width: 42px; height: 24px;
  background: var(--admin-border);
  border-radius: 100px;
  position: relative;
  transition: background 200ms ease;
}
.toggle-switch.on { background: var(--admin-primary, #6c63ff); }
.toggle-thumb {
  position: absolute;
  top: 3px; left: 3px;
  width: 18px; height: 18px;
  background: #fff;
  border-radius: 50%;
  transition: transform 200ms cubic-bezier(0.34,1.56,0.64,1);
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
}
.toggle-switch.on .toggle-thumb { transform: translateX(18px); }

.email-warning {
  font-size: 12.5px;
  color: #f59e0b;
  background: rgba(245,158,11,0.08);
  border: 1px solid rgba(245,158,11,0.25);
  border-radius: 8px;
  padding: 10px 14px;
  margin: 0;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 4px;
}

.delete-msg {
  font-size: 14px;
  color: var(--admin-text-muted);
  line-height: 1.6;
  margin: 0 0 24px;
}

/* ── Modal transition ── */
.modal-fade-enter-active, .modal-fade-leave-active { transition: all 250ms ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
.modal-fade-enter-from .modal-box, .modal-fade-leave-to .modal-box { transform: scale(0.95) translateY(10px); }

@media (max-width: 640px) {
  .stats-row { grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .ann-row { flex-direction: column; }
  .ann-actions { width: 100%; justify-content: flex-end; }
}
</style>
