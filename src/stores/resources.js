import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE_URL || ''

export const useResourceStore = defineStore('resources', () => {
  const resources = ref([])
  const loading = ref(false)
  const currentSubject = ref(null)
  const filters = ref({ type: 'all', year: null })

  const availableYears = computed(() => {
    const years = resources.value
      .filter(r => r.year)
      .map(r => r.year)
    return [...new Set(years)].sort((a, b) => b - a)
  })

  const filteredResources = computed(() => {
    let list = resources.value
    if (filters.value.type && filters.value.type !== 'all') {
      list = list.filter(r => r.resource_type === filters.value.type)
    }
    if (filters.value.year) {
      // Use loose equality to handle string/number comparison (e.g. "2024" == 2024)
      list = list.filter(r => String(r.year) === String(filters.value.year))
    }
    return list
  })

  async function fetchResources(subjectId) {
    loading.value = true
    try {
      const res = await axios.get(`${API}/api/subjects/${subjectId}/resources`)
      resources.value = res.data.resources
      currentSubject.value = res.data.subject
    } finally {
      loading.value = false
    }
  }

  function setFilter(key, value) {
    filters.value[key] = value
  }

  function resetFilters() {
    filters.value = { type: 'all', year: null }
  }

  return {
    resources, loading, currentSubject, filters,
    availableYears, filteredResources,
    fetchResources, setFilter, resetFilters,
  }
})
