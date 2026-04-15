<template>
  <div class="course-form-inner">
    <div class="form-header">
      <div class="header-icon"><PlusCircle :size="20" /></div>
      <div class="header-text">
        <h3>{{ editMode ? 'Update Path Definition' : 'Define New Course Root' }}</h3>
        <p>Assign to a university and configure program duration.</p>
      </div>
    </div>

    <div class="form-body">
      <!-- Row 1: University Selection -->
      <div class="form-grid">
        <div class="field-wrap">
          <label>Association (University)</label>
          <select class="crm-select" v-model="form.university_id" required>
            <option value="">Select an institution...</option>
            <option v-for="u in admin.universities" :key="u.id" :value="u.id">{{ u.name }}</option>
          </select>
        </div>

        <div class="field-wrap">
          <label>Add New Institution</label>
          <div class="inline-add">
            <input class="crm-input" v-model="newUni" placeholder="Institutional Name" @keydown.enter.prevent="addUniversity" />
            <button class="add-uni-btn" @click="addUniversity" :disabled="!newUni.trim() || addingUni">
              <Plus :size="16" v-if="!addingUni" />
              <div class="spin-sm" v-else></div>
            </button>
          </div>
        </div>
      </div>

      <!-- Row 2: Course Name & Slug -->
      <div class="form-grid">
        <div class="field-wrap">
          <label>Official Course Designation</label>
          <input class="crm-input" v-model="form.name" placeholder="e.g. B.Tech Computer Science" required @input="autoSlug" />
        </div>
        <div class="field-wrap">
          <label>URL Identifier (Slug)</label>
          <input class="crm-input" v-model="form.slug" placeholder="course-slug-id" />
        </div>
      </div>

      <!-- Row 3: Duration -->
      <div class="duration-row">
        <div class="field-wrap compact">
          <label>Program Duration (Years)</label>
          <div class="number-input-wrap">
            <input class="crm-input" type="number" v-model.number="form.duration_years" min="1" max="6" required />
            <span class="unit">Years</span>
          </div>
        </div>
        <div class="phase-calc" v-if="form.duration_years">
          <div class="calc-icon"><Zap :size="14" /></div>
          <p>System will automatically provision <strong>{{ form.duration_years * 2 }} phases</strong> (semesters) for this course path.</p>
        </div>
      </div>
    </div>

    <div class="form-footer">
      <button class="md-btn-ghost" @click="$emit('cancel')">Cancel</button>
      <button class="md-btn-primary" @click="submit" :disabled="loading || !isValid">
        <div v-if="loading" class="spin-sm"></div>
        <span v-else>{{ editMode ? 'Sync Changes' : 'Initialize Course Hub' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { PlusCircle, Plus, Zap } from 'lucide-vue-next'

const props = defineProps({
  initial: { type: Object, default: null },
  editMode: { type: Boolean, default: false },
})
const emit = defineEmits(['saved', 'cancel'])
const admin = useAdminStore()

const newUni = ref('')
const loading = ref(false)
const addingUni = ref(false)

const form = ref({
  university_id: props.initial?.university_id || '',
  name: props.initial?.name || '',
  slug: props.initial?.slug || '',
  duration_years: props.initial?.duration_years || 4,
})

const isValid = computed(() =>
  form.value.university_id && form.value.name.trim() && form.value.duration_years >= 1
)

function autoSlug() {
  if (!props.editMode) {
    form.value.slug = form.value.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }
}

async function addUniversity() {
  if (!newUni.value.trim() || addingUni.value) return
  addingUni.value = true
  try {
    const u = await admin.createUniversity({ name: newUni.value.trim() })
    form.value.university_id = u.id
    newUni.value = ''
  } finally {
    addingUni.value = false
  }
}

async function submit() {
  loading.value = true
  try {
    const saved = await admin.createCourse(form.value)
    emit('saved', saved)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  if (!admin.universities.length) {
    await admin.fetchUniversities()
  }
})
</script>

<style scoped>
.course-form-inner {
  display: flex;
  flex-direction: column;
  background: var(--admin-card-bg);
  border-radius: 12px;
  border: 1px solid var(--admin-border);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  margin-bottom: 24px;
}

.form-header {
  padding: 24px;
  background: var(--admin-bg);
  border-bottom: 1px solid var(--admin-border-light);
  display: flex;
  align-items: center;
  gap: 16px;
}
.header-icon {
  width: 40px; height: 40px; border-radius: 10px;
  background: var(--admin-primary-soft); color: var(--admin-primary);
  display: flex; align-items: center; justify-content: center;
}
.header-text h3 { font-size: 16px; font-weight: 700; color: var(--admin-text); margin: 0; }
.header-text p { font-size: 12px; color: var(--admin-text-muted); margin: 2px 0 0; }

.form-body { padding: 32px; display: flex; flex-direction: column; gap: 24px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }

.field-wrap { display: flex; flex-direction: column; gap: 8px; }
.field-wrap label { 
  font-size: 12px; font-weight: 700; color: var(--admin-text-muted); 
  text-transform: uppercase; letter-spacing: 0.025em; 
}

.crm-input, .crm-select {
  width: 100%; height: 44px; background: var(--admin-input-bg);
  border: 1px solid var(--admin-border); border-radius: 8px;
  padding: 0 14px; font-size: 14px; color: var(--admin-text);
  transition: all 200ms ease;
}
.crm-input:focus, .crm-select:focus { 
  outline: none; border-color: var(--admin-primary); 
  box-shadow: 0 0 0 4px var(--admin-primary-soft); 
}

.inline-add { display: flex; gap: 8px; }
.add-uni-btn {
  width: 44px; height: 44px; border-radius: 8px;
  background: var(--admin-card-bg); border: 1px solid var(--admin-border);
  display: flex; align-items: center; justify-content: center;
  color: var(--admin-text-muted); cursor: pointer; transition: all 200ms;
}
.add-uni-btn:hover { border-color: var(--admin-primary); color: var(--admin-primary); background: var(--admin-primary-soft); }

.duration-row { display: flex; align-items: flex-end; gap: 24px; }
.field-wrap.compact { width: 180px; }
.number-input-wrap { position: relative; }
.unit {
  position: absolute; right: 12px; top: 50%; translate: 0 -50%;
  font-size: 12px; font-weight: 700; color: var(--admin-text-muted); text-transform: uppercase;
  pointer-events: none; opacity: 0.6;
}

.phase-calc {
  flex: 1; display: flex; align-items: center; gap: 12px;
  background: var(--admin-primary-soft); border: 1px solid var(--admin-primary-soft);
  padding: 12px 16px; border-radius: 8px;
  opacity: 0.9;
}
.calc-icon { color: var(--admin-primary); }
.phase-calc p { font-size: 12px; color: var(--admin-text); margin: 0; }
.phase-calc strong { color: var(--admin-primary); font-weight: 800; }

.form-footer {
  padding: 24px 32px;
  background: var(--admin-bg);
  border-top: 1px solid var(--admin-border-light);
  display: flex; justify-content: flex-end; gap: 12px;
}

.md-btn-ghost {
  height: 44px; padding: 0 24px; border-radius: 8px;
  border: none; background: transparent; color: var(--admin-text-muted);
  font-size: 14px; font-weight: 600; cursor: pointer;
  transition: all 200ms;
}
.md-btn-ghost:hover { background: var(--admin-bg); color: var(--admin-text); }

.md-btn-primary {
  height: 44px; padding: 0 28px; border-radius: 8px;
  border: none; background: var(--admin-primary); color: white;
  font-size: 14px; font-weight: 600; cursor: pointer;
  transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.md-btn-primary:hover { background: var(--admin-primary); filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.2); }
.md-btn-primary:active { transform: translateY(0); }
.md-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }

.spin-sm {
  width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white; border-radius: 50%;
  animation: spin 800ms linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 768px) {
  .form-grid { grid-template-columns: 1fr; }
  .duration-row { flex-direction: column; align-items: stretch; }
  .field-wrap.compact { width: 100%; }
}
</style>
