import { ref } from 'vue'

const mode = ref('system')
const isDark = ref(false)
let isInitialized = false

export function useTheme() {
  function applyDOM() {
    if (isDark.value) {
      document.body.classList.remove('light')
    } else {
      document.body.classList.add('light')
    }
  }

  function updateTheme() {
    if (mode.value === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      isDark.value = prefersDark
    } else {
      isDark.value = mode.value === 'dark'
    }
    applyDOM()
  }

  function setMode(newMode) {
    mode.value = newMode
    localStorage.setItem('theme', newMode)
    updateTheme()
  }

  function init() {
    if (isInitialized) return
    isInitialized = true
    
    // Read stored value, fallback to system
    const saved = localStorage.getItem('theme')
    if (saved && ['system', 'light', 'dark'].includes(saved)) {
      mode.value = saved
    } else {
      // Compatibility with old key if 'theme' is missing
      const oldVal = localStorage.getItem('rh-light')
      if (oldVal !== null) {
        mode.value = oldVal === 'true' ? 'light' : 'dark'
        localStorage.setItem('theme', mode.value)
        localStorage.removeItem('rh-light')
      } else {
        mode.value = 'system'
      }
    }
    
    updateTheme()
    
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (mode.value === 'system') {
        updateTheme()
      }
    })
  }

  return {
    mode,
    isDark,
    setMode,
    init
  }
}
