import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'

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
