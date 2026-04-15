<template>
  <AdminLayout>
    <div class="crm-module">
      <!-- ── Module Header ────────────────────────────────── -->
      <header class="module-controls">
        <div class="module-info">
          <p class="muted">Architect and manage the organizational curriculum hierarchy.</p>
        </div>
        <button class="add-btn" @click="showForm = !showForm">
          <Plus :size="18" />
          {{ showForm ? 'Cancel' : 'New Course Root' }}
        </button>
      </header>

      <!-- ── Course Creation ──────────────────────────────── -->
      <transition name="slide-down">
        <div v-if="showForm" class="upload-island">
          <CourseForm @saved="onCourseSaved" @cancel="showForm=false" />
        </div>
      </transition>

      <!-- ── Content Grid ────────────────────────────────── -->
      <div v-if="admin.loading" class="skeleton-grid">
        <div v-for="i in 3" :key="i" class="skeleton-card"></div>
      </div>

      <div v-else-if="!admin.courses.length" class="empty-state md-card">
        <div class="empty-icon-box"><School :size="48" /></div>
        <h3>No courses initialized</h3>
        <p>The curriculum architecture is currently barren. Add your first university course root to begin.</p>
        <button class="md-btn-outlined mt-4" @click="showForm = true">Initialize First Node</button>
      </div>

      <div v-else class="course-list">
        <div v-for="course in admin.courses" :key="course.id" class="course-card md-card">
          <div class="course-header">
            <div class="course-meta">
              <span class="uni-tag">{{ course.university_name }}</span>
              <h3 class="course-title">{{ course.name }}</h3>
              <div class="course-stats">
                <span class="stat-badge">{{ course.duration_years }} Years</span>
                <span class="stat-badge secondary">{{ course.semester_count || course.duration_years * 2 }} Phases</span>
              </div>
            </div>
            <div class="course-actions" v-if="auth.isSuperadmin">
              <button class="action-btn delete" @click="deleteCourse(course)" title="Purge Root">
                <Trash2 :size="18" />
              </button>
            </div>
          </div>

          <!-- Phases Section -->
          <div class="phases-container">
            <div class="section-title">Program Phases (Semesters)</div>
            <div class="phases-grid">
              <div 
                v-for="sem in course.semesters" 
                :key="sem.id" 
                class="sem-card"
                :class="{ active: expandedSemesters[sem.id] }"
              >
                <!-- Accordion Header -->
                <div class="sem-card-header" @click="toggleSemester(sem)">
                  <div class="sem-info">
                    <span class="sem-num">{{ String(sem.semester_number).padStart(2,'0') }}</span>
                    <span class="sem-label">{{ sem.label }}</span>
                    <div v-if="loadingSemesters[sem.id]" class="mini-spin"></div>
                  </div>
                  <div class="sem-header-actions">
                    <button class="p-btn sm" @click.stop="openSubjectForm(sem, course)" title="Add Subject">
                      <Plus :size="14" />
                    </button>
                    <div class="chevron-box" :class="{ rotated: expandedSemesters[sem.id] }">
                      <ChevronDown :size="18" />
                    </div>
                  </div>
                </div>
                
                <!-- Accordion Content -->
                <transition name="slide-up">
                  <div v-if="expandedSemesters[sem.id]" class="subjects-list">
                    <div v-for="sub in sem.subjects" :key="sub.id" class="sub-item">
                      <div class="sub-meta">
                        <span class="sub-name">{{ sub.name }}</span>
                        <span v-if="sub.code" class="sub-code">{{ sub.code }}</span>
                      </div>
                      <button class="sub-delete-btn" @click="removeSubject(sub, sem)" title="Remove Subject">
                        <Trash2 :size="12" />
                      </button>
                    </div>
                    <div v-if="!loadingSemesters[sem.id] && !sem.subjects?.length" class="no-subjects">
                      Zero subjects mapped
                    </div>
                  </div>
                </transition>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Subject Modal Overlay ───────────────────────── -->
      <transition name="fade">
        <div v-if="showSubjectForm" class="modal-overlay" @click.self="showSubjectForm = false">
          <div class="modal-content md-card">
            <div class="modal-header">
              <div class="header-main">
                <Book :size="20" class="text-indigo-500" />
                <h3>Add Subject to {{ targetSemLabel }}</h3>
              </div>
              <button class="close-btn" @click="showSubjectForm = false">&times;</button>
            </div>
            <div class="modal-body crm-form">
              <div class="form-row">
                <label>Subject Name</label>
                <input v-model="subjectForm.name" class="crm-input" placeholder="e.g. Data Structures" @keyup.enter="submitSubject" />
              </div>
              <div class="form-row">
                <label>Subject Code (Internal)</label>
                <input v-model="subjectForm.code" class="crm-input" placeholder="e.g. CS201" @keyup.enter="submitSubject" />
              </div>
              <div class="modal-footer">
                <button class="md-btn-ghost" @click="showSubjectForm = false">Cancel</button>
                <button class="add-btn" @click="submitSubject" :disabled="!subjectForm.name.trim()">
                  Create Subject
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { useAuthStore } from '@/stores/auth'
import AdminLayout from './AdminLayout.vue'
import CourseForm from '@/components/admin/CourseForm.vue'
import axios from 'axios'
import { School, Trash2, Plus, Book, ChevronDown } from 'lucide-vue-next'

const admin = useAdminStore()
const auth = useAuthStore()
const showForm = ref(false)
const showSubjectForm = ref(false)
const targetSemId = ref('')
const targetSemLabel = ref('')
const currentCourse = ref(null)
const currentSem = ref(null)
const subjectForm = ref({ name: '', code: '' })

const expandedSemesters = ref({}) // map of semId -> boolean
const loadingSemesters = ref({})  // map of semId -> boolean

async function toggleSemester(sem) {
  const isExpanded = !!expandedSemesters.value[sem.id]
  expandedSemesters.value[sem.id] = !isExpanded
  
  // Lazy load if expanding and subjects are missing
  if (!isExpanded && !sem.subjects?.length && !loadingSemesters.value[sem.id]) {
    loadingSemesters.value[sem.id] = true
    try {
      const subjects = await admin.fetchSemesterSubjects(sem.id)
      sem.subjects = subjects
    } finally {
      loadingSemesters.value[sem.id] = false
    }
  }
}

function onCourseSaved() {
  showForm.value = false
  admin.fetchCourses(false)
}

function openSubjectForm(sem, course) {
  // If we're adding a subject, we should probably expand it too
  if (!expandedSemesters.value[sem.id]) {
    toggleSemester(sem)
  }
  targetSemId.value = sem.id
  targetSemLabel.value = sem.label
  currentCourse.value = course
  currentSem.value = sem
  subjectForm.value = { name: '', code: '' }
  showSubjectForm.value = true
}

async function submitSubject() {
  if (!subjectForm.value.name.trim()) return
  try {
    const newSub = await admin.createSubject({ 
      semester_id: targetSemId.value, 
      ...subjectForm.value 
    })
    
    // Ensure subjects array exists
    if (currentSem.value) {
      if (!currentSem.value.subjects) currentSem.value.subjects = []
      currentSem.value.subjects.push(newSub)
    }
    
    showSubjectForm.value = false
  } catch (err) {
    console.error('Subject creation failed', err)
  }
}

async function removeSubject(sub, sem) {
  if (!confirm(`Delete subject "${sub.name}"? This will detach all associated resources.`)) return
  try {
    await admin.deleteSubject(sub.id)
    sem.subjects = sem.subjects.filter(s => s.id !== sub.id)
  } catch (err) {
    console.error('Subject deletion failed', err)
  }
}

async function deleteCourse(course) {
  if (!confirm(`INITIATE PURGE? This destroys all data nodes attached to ${course.name}.`)) return
  await admin.deleteCourse(course.id)
}

onMounted(async () => {
  await admin.fetchCourses(false) // Dynamic loading: start with roots
})
</script>

<style scoped>
.crm-module { display: flex; flex-direction: column; gap: 32px; }

/* ── Module Controls ── */
.module-controls { display: flex; justify-content: space-between; align-items: center; }
.module-info .muted { font-size: 14px; color: var(--admin-text-muted); margin: 0; }

.add-btn {
  display: flex; align-items: center; gap: 8px;
  background: var(--admin-primary); color: white; padding: 0 20px; height: 42px;
  border-radius: 8px; font-size: 14px; font-weight: 600;
  border: none; cursor: pointer; transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
}
.add-btn:hover { background: var(--admin-primary); filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(79, 70, 229, 0.2); }
.add-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }

/* ── Course Cards ── */
.course-list { display: flex; flex-direction: column; gap: 24px; }
.md-card { background: var(--admin-card-bg); border: 1px solid var(--admin-border); border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.course-card { padding: 32px; }
.course-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; border-bottom: 1px solid var(--admin-border-light); padding-bottom: 24px; }
.uni-tag { font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--admin-primary); background: var(--admin-primary-soft); padding: 4px 10px; border-radius: 99px; margin-bottom: 12px; display: inline-block; }
.course-title { font-size: 20px; font-weight: 700; color: var(--admin-text); margin: 0 0 16px; }
.course-stats { display: flex; gap: 12px; }
.stat-badge { font-size: 12px; font-weight: 600; background: var(--admin-bg); color: var(--admin-text-muted); padding: 6px 14px; border-radius: 8px; border: 1px solid var(--admin-border); }
.stat-badge.secondary { background: var(--admin-primary-soft); color: var(--admin-primary); border-color: var(--admin-primary-soft); }

.phases-container .section-title { font-size: 12px; font-weight: 700; color: var(--admin-text-muted); text-transform: uppercase; margin-bottom: 20px; letter-spacing: 0.05em; opacity: 0.8; }
.phases-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; align-items: flex-start; }

/* ── Semester Card ── */
.sem-card { 
  display: flex; flex-direction: column;
  background: var(--admin-card-bg);
  border-radius: 12px; border: 1px solid var(--admin-border); overflow: hidden;
  transition: border-color 200ms;
}
.sem-card:hover { border-color: var(--admin-primary); }
.sem-card.active { border-color: var(--admin-primary); border-width: 2px; box-shadow: 0 8px 30px rgba(79, 70, 229, 0.1); }
.sem-card-header { 
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; background: var(--admin-bg); border-bottom: 1px solid var(--admin-border-light);
  cursor: pointer; user-select: none;
}
.sem-card-header:hover { background: var(--admin-border-light); }
.sem-info { display: flex; align-items: center; gap: 12px; }
.sem-num { font-size: 11px; font-weight: 800; color: var(--admin-primary); background: var(--admin-primary-soft); width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 6px; }
.sem-label { font-size: 13px; font-weight: 700; color: var(--admin-text); }

.sem-header-actions { display: flex; align-items: center; gap: 8px; }
.chevron-box { color: var(--admin-text-muted); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); opacity: 0.5; }
.chevron-box.rotated { transform: rotate(180deg); opacity: 1; color: var(--admin-primary); }

.mini-spin {
  width: 12px; height: 12px; border: 2px solid var(--admin-border);
  border-top-color: var(--admin-primary); border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* ── Subjects List ── */
.subjects-list { padding: 12px; display: flex; flex-direction: column; gap: 6px; background: var(--admin-card-bg); }
.sub-item { 
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 12px; border-radius: 8px; border: 1px solid transparent;
  transition: all 150ms;
}
.sub-item:hover { background: var(--admin-bg); border-color: var(--admin-border-light); }
.sub-meta { display: flex; flex-direction: column; }
.sub-name { font-size: 13px; font-weight: 500; color: var(--admin-text); opacity: 0.9; }
.sub-code { font-size: 10px; font-weight: 700; color: var(--admin-text-muted); font-family: 'JetBrains Mono', monospace; }

.sub-delete-btn {
  width: 24px; height: 24px; border-radius: 6px; 
  display: flex; align-items: center; justify-content: center;
  color: var(--admin-text-muted); opacity: 0.5; border: none; background: transparent; cursor: pointer;
  transition: all 200ms;
}
.sub-delete-btn:hover { color: #EF4444; background: #FEF2F2; opacity: 1; }

.no-subjects { padding: 16px; text-align: center; font-size: 12px; color: var(--admin-text-muted); font-style: italic; }

.p-btn {
  display: flex; align-items: center; gap: 4px; padding: 6px 12px;
  border-radius: 6px; border: 1px solid var(--admin-border); background: var(--admin-card-bg);
  font-size: 11px; font-weight: 700; color: var(--admin-primary); cursor: pointer;
  transition: all 200ms;
}
.p-btn:hover { border-color: var(--admin-primary); background: var(--admin-primary-soft); }

/* ── Modals & Transitions ── */
.modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(8px); z-index: 1000; display: flex; align-items: center; justify-content: center; }
.modal-overlay .modal-content { width: 440px; padding: 0; overflow: hidden; border: none; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); background: var(--admin-card-bg); }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 24px; background: var(--admin-bg); border-bottom: 1px solid var(--admin-border-light); }
.header-main { display: flex; align-items: center; gap: 12px; }
.modal-header h3 { font-size: 18px; font-weight: 700; color: var(--admin-text); margin: 0; }
.close-btn { font-size: 24px; color: var(--admin-text-muted); background: none; border: none; cursor: pointer; transition: color 200ms; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; }
.close-btn:hover { color: var(--admin-text); background: var(--admin-border-light); border-radius: 50%; }

.crm-form { padding: 24px; }
.form-row { display: flex; flex-direction: column; gap: 8px; margin-bottom: 24px; }
.form-row label { font-size: 12px; font-weight: 700; color: var(--admin-text-muted); text-transform: uppercase; letter-spacing: 0.025em; }
.crm-input {
  width: 100%; height: 44px; background: var(--admin-input-bg);
  border: 1px solid var(--admin-border); border-radius: 8px;
  padding: 0 14px; font-size: 14px; color: var(--admin-text);
  transition: all 200ms;
}
.crm-input:focus { outline: none; border-color: var(--admin-primary); box-shadow: 0 0 0 3px var(--admin-primary-soft); }

.modal-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
.md-btn-ghost { background: transparent; border: none; color: var(--admin-text-muted); font-weight: 600; padding: 0 16px; border-radius: 8px; cursor: pointer; }
.md-btn-ghost:hover { background: var(--admin-bg); color: var(--admin-text); }

.action-btn.delete { width: 36px; height: 36px; border-radius: 8px; background: var(--admin-card-bg); border: 1px solid var(--admin-border); color: var(--admin-text-muted); cursor: pointer; transition: all 200ms; display: flex; align-items: center; justify-content: center; }
.action-btn.delete:hover { border-color: #EF4444; color: #EF4444; background: #FEF2F2; }

.empty-state { padding: 80px 0; text-align: center; color: var(--admin-text-muted); }
.empty-icon-box { margin-bottom: 20px; opacity: 0.4; }

.fade-enter-active, .fade-leave-active { transition: opacity 200ms ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-up-enter-active, .slide-up-leave-active { 
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: 1000px;
  overflow: hidden;
}
.slide-up-enter-from, .slide-up-leave-to { 
  opacity: 0;
  max-height: 0;
}

.text-indigo-500 { color: var(--admin-primary); }
</style>
