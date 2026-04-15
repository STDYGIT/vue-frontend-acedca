import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE_URL || ''

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('acedca_token') || null)

  const initialized = ref(false)
  const isLoggedIn = computed(() => !!token.value && !!user.value)
  const role = computed(() => user.value?.role || 'student')
  const isAdmin = computed(() => ['admin', 'superadmin'].includes(role.value))
  const isSuperadmin = computed(() => role.value === 'superadmin')

  // Set axios default auth header whenever token changes
  function setAxiosAuth(t) {
    if (t) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${t}`
    } else {
      delete axios.defaults.headers.common['Authorization']
    }
  }

  // Restore header on page load
  if (token.value) setAxiosAuth(token.value)

  async function login(googleCredential) {
    const res = await axios.post(`${API}/api/auth/google`, { credential: googleCredential })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('acedca_token', token.value)
    setAxiosAuth(token.value)
    return res.data
  }

  async function fetchMe() {
    if (!token.value) {
      initialized.value = true
      return
    }
    try {
      const res = await axios.get(`${API}/api/auth/me`)
      user.value = res.data.user
    } catch {
      logout()
    } finally {
      initialized.value = true
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('acedca_token')
    setAxiosAuth(null)
  }

  return { user, token, isLoggedIn, role, isAdmin, isSuperadmin, initialized, login, logout, fetchMe }
})
