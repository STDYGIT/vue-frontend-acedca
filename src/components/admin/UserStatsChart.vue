<template>
  <div class="stats-container">
    <div class="stats-grid">
      <!-- 1. Total Count Card -->
      <div class="stat-card">
        <span class="label">Total System Users</span>
        <div class="value">{{ totalUsers }}</div>
        <div class="trend positive">
          <Users :size="14" />
          Active Accounts
        </div>
      </div>

      <!-- 2. Chart Section -->
      <div class="stat-card chart-card">
        <span class="label">Role Distribution</span>
        <div class="chart-box">
          <Pie :data="chartData" :options="chartOptions" />
        </div>
      </div>

      <!-- 3. Mini Stats -->
      <div class="stat-card">
        <span class="label">Access Control</span>
        <div class="mini-list">
          <div class="mini-item">
            <span class="dot super"></span>
            Superadmins <strong>{{ roles.superadmin || 0 }}</strong>
          </div>
          <div class="mini-item">
            <span class="dot admin"></span>
            Admins <strong>{{ roles.admin || 0 }}</strong>
          </div>
          <div class="mini-item">
            <span class="dot student"></span>
            Students <strong>{{ roles.student || 0 }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Pie } from 'vue-chartjs'
import { Users } from 'lucide-vue-next'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale
} from 'chart.js'

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale)

const props = defineProps({
  users: { type: Array, required: true }
})

const totalUsers = computed(() => props.users.length)

const roles = computed(() => {
  return props.users.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1
    return acc
  }, {})
})

const chartData = computed(() => ({
  labels: ['Students', 'Admins', 'Super Admins'],
  datasets: [{
    data: [roles.value.student || 0, roles.value.admin || 0, roles.value.superadmin || 0],
    backgroundColor: ['#94A3B8', '#6366F1', '#EF4444'],
    borderWidth: 0,
    hoverOffset: 12
  }]
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  }
}
</script>

<script>
// Required for dynamic loading in some versions
export default { name: 'UserStatsChart' }
</script>

<style scoped>
.stats-container { margin-bottom: 32px; }
.stats-grid { 
  display: grid; 
  grid-template-columns: 240px 1fr 240px; 
  gap: 20px; 
}

.stat-card {
  background: var(--admin-card-bg);
  border: 1px solid var(--admin-border);
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.label { font-size: 11px; font-weight: 800; color: var(--admin-text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px; }
.value { font-size: 32px; font-weight: 900; color: var(--admin-text); line-height: 1; margin-bottom: 8px; }
.trend { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #10B981; }

.chart-card { align-items: center; }
.chart-box { width: 100%; height: 120px; position: relative; }

.mini-list { display: flex; flex-direction: column; gap: 10px; margin-top: 4px; }
.mini-item { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--admin-text); }
.dot { width: 8px; height: 8px; border-radius: 50%; }
.dot.super { background: #EF4444; }
.dot.admin { background: #6366F1; }
.dot.student { background: #94A3B8; }
.mini-item strong { margin-left: auto; }

@media (max-width: 1024px) {
  .stats-grid { grid-template-columns: 1fr; }
  .chart-box { height: 180px; }
}
</style>
