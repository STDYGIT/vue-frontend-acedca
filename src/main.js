import { createApp } from 'vue'
import { createPinia } from 'pinia'
import axios from 'axios'
import App from './App.vue'
import router from './router'
import './assets/main.css'

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '')
if (rawApiBase) {
  axios.defaults.baseURL =
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    rawApiBase.startsWith('http://')
      ? rawApiBase.replace(/^http:\/\//, 'https://')
      : rawApiBase
}

import vGlowTracking from './directives/glow-tracking'
import vMagnetic from './directives/magnetic'
import vClickOutside from './directives/click-outside'

const app = createApp(App)
app.use(createPinia())
app.use(router)

app.directive('glow', vGlowTracking)
app.directive('magnetic', vMagnetic)
app.directive('click-outside', vClickOutside)

app.mount('#app')
