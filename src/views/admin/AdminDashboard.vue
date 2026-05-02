<template>
  <AdminLayout>
    <div class="dashboard-content-inner">
      <!-- ── Metric Cards ────────────────────────────────────── -->
      <div class="metric-grid">
        <div class="crm-stat-card">
          <div class="stat-icon-wrap bg-indigo"><Files :size="20" /></div>
          <div class="stat-content">
            <div class="crm-stat-label">Total Resources</div>
            <div class="crm-stat-value">{{ stats.total_resources || 0 }}</div>
            <div class="crm-stat-diff pos">+{{ stats.recent_activity?.length || 0 }} recent</div>
          </div>
        </div>
        <div class="crm-stat-card">
          <div class="stat-icon-wrap bg-emerald"><Users :size="20" /></div>
          <div class="stat-content">
            <div class="crm-stat-label">System Users</div>
            <div class="crm-stat-value">{{ stats.total_users || 0 }}</div>
            <div class="crm-stat-diff">Active Protocol</div>
          </div>
        </div>
        <div class="crm-stat-card">
          <div class="stat-icon-wrap bg-amber"><BookOpen :size="20" /></div>
          <div class="stat-content">
            <div class="crm-stat-label">Courses/Nodes</div>
            <div class="crm-stat-value">{{ stats.total_courses || 0 }}</div>
            <div class="crm-stat-diff">{{ stats.total_subjects || 0 }} Subjects</div>
          </div>
        </div>
      </div>

      <!-- ── Multi-Chart Display ──────────────────────────────── -->
      <div class="chart-layout">
        <div class="chart-item md-card">
          <div class="card-header">
            <h4>Resource Distribution</h4>
            <p class="card-subtitle">Breakdown by content type</p>
          </div>
          <div class="chart-container">
            <div class="chart-box">
              <Doughnut v-if="distributionData" :data="distributionData" :options="chartOptions" />
              <div v-else class="chart-skeleton"></div>
            </div>
          </div>
        </div>

        <div class="chart-item md-card">
          <div class="card-header">
            <h4>User Population</h4>
            <p class="card-subtitle">Clearance and role distribution</p>
          </div>
          <div class="chart-container">
            <div class="chart-box">
              <Doughnut v-if="userData" :data="userData" :options="chartOptions" />
              <div v-else class="chart-skeleton"></div>
            </div>
          </div>
        </div>

        <div class="chart-item md-card">
          <div class="card-header">
            <h4>Quick Controls</h4>
            <p class="card-subtitle">System management nodes</p>
          </div>
          <div class="control-list">
            <RouterLink to="/admin/courses" class="ctrl-link">
              <div class="ctrl-icon-box"><School :size="18" /></div>
              <div class="ctrl-text">
                <span class="ctrl-title">Nodes & Structure</span>
                <span class="ctrl-desc">Curriculum configuration</span>
              </div>
              <ChevronRight :size="16" class="ctrl-arrow" />
            </RouterLink>
            <RouterLink to="/admin/resources" class="ctrl-link">
              <div class="ctrl-icon-box"><FileText :size="18" /></div>
              <div class="ctrl-text">
                <span class="ctrl-title">Data Assets</span>
                <span class="ctrl-desc">Resource vault management</span>
              </div>
              <ChevronRight :size="16" class="ctrl-arrow" />
            </RouterLink>
            <RouterLink v-if="auth.isSuperadmin" to="/admin/users" class="ctrl-link">
              <div class="ctrl-icon-box"><Users :size="18" /></div>
              <div class="ctrl-text">
                <span class="ctrl-title">Operators</span>
                <span class="ctrl-desc">User profiles & clearance</span>
              </div>
              <ChevronRight :size="16" class="ctrl-arrow" />
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- ── Recent Activity Table ───────────────────────────── -->
      <section class="activity-section md-card">
        <div class="card-header flex justify-between items-center">
          <div>
            <h4>Recent System Activity</h4>
            <p class="card-subtitle">Last significant data mutations</p>
          </div>
          <div class="header-icon"><Clock :size="18" /></div>
        </div>
        <div class="table-wrapper">
          <table class="crm-table">
            <thead>
              <tr>
                <th>Resource / Action</th>
                <th>Type</th>
                <th>Subject</th>
                <th>Upload Date</th>
              </tr>
            </thead>
            <tbody>theme
              <tr v-for="r in stats.recent_activity" :key="r.id">
                <td>
                  <div class="table-main-cell">
                    <span class="item-name">{{ r.title }}</span>
                  </div>
                </td>
                <td><span class="md-chip" :class="`md-chip-${r.resource_type}`">{{ r.resource_type }}</span></td>
                <td><span class="muted text-sm">{{ r.subject_name }}</span></td>
                <td><span class="muted text-sm">{{ new Date(r.created_at).toLocaleDateString() }}</span></td>
              </tr>
              <tr v-if="!stats.recent_activity?.length">
                <td colspan="4" class="empty-state">No recent activity detected.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import { useUIStore } from '@/stores/ui'
import AdminLayout from './AdminLayout.vue'
import { Doughnut } from 'vue-chartjs'
import { 
  Files, 
  Users, 
  BookOpen, 
  Clock, 
  School, 
  FileText, 
  ChevronRight 
} from 'lucide-vue-next'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale } from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale)

const auth = useAuthStore()
const ui = useUIStore()
const stats = ref({})

const fetchStats = async () => {
  try {
    const res = await axios.get('/api/admin/stats')
    stats.value = res.data
  } catch (err) {
    console.error('Failed to fetch CRM stats', err)
  }
}

const distributionData = computed(() => {
  if (!stats.value.resource_distribution) return null
  const dist = stats.value.resource_distribution
  return {
    labels: Object.keys(dist).map(k => k.toUpperCase()),
    datasets: [{
      data: Object.values(dist),
      backgroundColor: [
        '#6366F1', // pyq
        '#10B981', // notes
        '#F59E0B', // book
        '#EC4899', // video
        '#3B82F6', // syllabus
      ],
      borderWidth: 0,
      hoverOffset: 12
    }]
  }
})

const isDark = computed(() => {
  if (ui.theme === 'system') return window.matchMedia('(prefers-color-scheme: dark)').matches
  return ui.theme === 'dark'
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { 
      position: 'bottom', 
      labels: { 
        color: isDark.value ? '#94A3B8' : '#64748B', 
        font: { size: 11, weight: '500' },
        usePointStyle: true,
        padding: 20
      } 
    }
  },
  cutout: '75%',
}))

const userData = computed(() => {
  if (!stats.value.user_distribution) return null
  const dist = stats.value.user_distribution
  return {
    labels: Object.keys(dist).map(k => k.toUpperCase()),
    datasets: [{
      data: Object.values(dist),
      backgroundColor: ['#6366F1', '#10B981', '#F59E0B'],
      borderWidth: 0,
      hoverOffset: 12
    }]
  }
})

onMounted(fetchStats)
</script>

<style scoped>
.dashboard-content-inner {
  display: flex;
  flex-direction: column;
}

/* ── Metrics ── */
.metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-bottom: 32px; }
.crm-stat-card {
  background: var(--admin-card-bg);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid var(--admin-border);
  display: flex;
  align-items: center;
  gap: 20px;
  transition: transform 200ms ease, box-shadow 200ms ease;
}
.crm-stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }

.stat-icon-wrap {
  width: 48px; height: 48px;
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: #FFFFFF;
}
.bg-indigo { background: #6366F1; }
.bg-emerald { background: #10B981; }
.bg-amber { background: #F59E0B; }

.crm-stat-label { font-size: 13px; font-weight: 600; color: var(--admin-text-muted); margin-bottom: 4px; }
.crm-stat-value { font-size: 28px; font-weight: 800; color: var(--admin-text); line-height: 1; margin-bottom: 4px; }
.crm-stat-diff { font-size: 12px; color: var(--admin-text-muted); opacity: 0.8; }
.crm-stat-diff.pos { color: #10B981; font-weight: 700; opacity: 1; }

/* ── Charts & Controls ── */
.chart-layout { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; margin-bottom: 32px; }
.md-card { background: var(--admin-card-bg); border: 1px solid var(--admin-border); border-radius: 12px; padding: 24px; }
.card-header h4 { font-size: 16px; font-weight: 700; color: var(--admin-text); margin-bottom: 4px; }
.card-subtitle { font-size: 12px; color: var(--admin-text-muted); margin: 0; }
.chart-container { height: 260px; position: relative; margin-top: 12px; }
.chart-box { width: 100%; height: 100%; }

/* ── Control Links ── */
.control-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
.ctrl-link {
  display: flex; align-items: center; gap: 16px;
  padding: 14px 16px; border-radius: 8px;
  background: var(--admin-bg);
  text-decoration: none; border: 1px solid var(--admin-border-light);
  transition: all 200ms ease;
}
.ctrl-link:hover {
  background: var(--admin-card-bg);
  border-color: var(--admin-primary);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.08);
  transform: translateX(4px);
}
.ctrl-icon-box { color: var(--admin-text-muted); }
.ctrl-text { flex: 1; display: flex; flex-direction: column; }
.ctrl-title { font-size: 14px; font-weight: 700; color: var(--admin-text); }
.ctrl-desc { font-size: 12px; color: var(--admin-text-muted); }
.ctrl-arrow { color: var(--admin-text-muted); opacity: 0.5; }

/* ── Table ── */
.activity-section { margin-top: 8px; }
.table-wrapper { margin-top: 20px; overflow-x: auto; }
.crm-table { width: 100%; border-collapse: collapse; }
.crm-table th { 
  text-align: left; padding: 12px 16px; font-size: 11px; font-weight: 700; 
  color: var(--admin-text-muted); text-transform: uppercase; 
  border-bottom: 1px solid var(--admin-border-light); 
}
.crm-table td { padding: 16px; border-bottom: 1px solid var(--admin-border-light); }
.item-name { font-size: 14px; font-weight: 500; color: var(--admin-text); opacity: 0.9; }
.empty-state { padding: 32px; color: var(--admin-text-muted); text-align: center; }

.header-icon { color: var(--admin-text-muted); opacity: 0.5; }

@media (max-width: 1024px) {
  .chart-layout { grid-template-columns: 1fr; }
  .metric-grid { grid-template-columns: 1fr; }
}
</style>
