<template>
  <div class="login-page md-page">
    <!-- Organic blob bg -->
    <div class="md-blob" style="width: 450px; height: 450px; background: rgba(79,70,229,0.2); top: -120px; left: -120px; position: fixed;"></div>
    <div class="md-blob" style="width: 320px; height: 320px; background: rgba(124,58,237,0.15); bottom: -80px; right: -80px; position: fixed;"></div>

    <div class="login-wrap">
      <div class="login-card md-card">
        <!-- Logo -->
        <div class="login-header">
          <div class="login-mark">
            <div style="position: absolute; width: 34px; height: 34px; background: var(--md-primary); border-radius: 12px; top: 0; left: 0; transform: rotate(45deg); opacity: 0.9;"></div>
            <div style="position: absolute; width: 34px; height: 34px; background: var(--md-tertiary); border-radius: 12px; bottom: 0; right: 0; transform: rotate(45deg); opacity: 0.7;"></div>
          </div>
          <h1 class="md-headline login-title">Welcome to Acedca</h1>
          <p class="md-label login-subtitle">Sign in to bookmark resources, access Exam Insights, and get upload alerts</p>
        </div>

        <!-- Google Sign In -->
        <div ref="googleBtnContainer" id="google-signin-btn" class="google-btn-wrap"></div>

        <p v-if="error" class="login-error">{{ error }}</p>

        <!-- Divider -->
        <div class="login-divider">
          <div class="md-divider" style="flex: 1;"></div>
          <span class="md-micro">or</span>
          <div class="md-divider" style="flex: 1;"></div>
        </div>

        <!-- Browse guest -->
        <RouterLink to="/courses" class="md-btn md-btn-ghost guest-link">
          Browse resources without signing in →
        </RouterLink>

        <p class="md-micro login-foot">
          Free forever. No spam. No subscription.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route     = useRoute()
const router    = useRouter()
const auth      = useAuthStore()
const showToast = inject('showToast', () => {})
const error     = ref('')
const googleBtnContainer = ref(null)
let gsiPollTimer = null

function renderGoogleButton() {
  const el = googleBtnContainer.value || document.getElementById('google-signin-btn')
  if (!el || !window.google?.accounts?.id) return false

  const availableWidth = el.clientWidth || (window.innerWidth - 64)
  const btnWidth = Math.min(340, Math.max(200, Math.floor(availableWidth)))

  el.innerHTML = ''
  window.google.accounts.id.initialize({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
    callback: handleCredential,
  })
  window.google.accounts.id.renderButton(el, {
    theme: 'outline',
    size: 'large',
    width: btnWidth,
    text: 'signin_with',
  })
  return true
}

onMounted(() => {
  if (auth.isLoggedIn) { router.push('/'); return }
  if (!renderGoogleButton()) {
    let attempts = 0
    gsiPollTimer = setInterval(() => {
      attempts += 1
      if (renderGoogleButton() || attempts >= 25) {
        clearInterval(gsiPollTimer)
        gsiPollTimer = null
      }
    }, 200)
  }
})

onUnmounted(() => {
  if (gsiPollTimer) clearInterval(gsiPollTimer)
})

async function handleCredential(response) {
  try {
    await auth.login(response.credential)
    showToast('Signed in successfully!', 'success')
    const redirect = route.query.redirect || '/'
    router.push(String(redirect))
  } catch {
    error.value = 'Sign in failed. Please try again.'
    showToast('Sign in failed', 'error')
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 52px);
  position: relative;
  overflow: hidden;
}

.login-wrap {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 440px;
  padding: 24px;
}

.login-card {
  padding: 44px 36px;
  border-radius: 36px;
}

.login-header { text-align: center; margin-bottom: 28px; }
.login-mark { display: inline-flex; position: relative; width: 52px; height: 52px; margin-bottom: 16px; }
.login-title { margin: 0 0 8px; font-size: 26px; }
.login-subtitle { margin: 0 auto; max-width: 300px; }

.google-btn-wrap {
  width: 100%;
  min-height: 44px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
  overflow: hidden;
}

.login-error { font-size: 13px; color: var(--md-error); text-align: center; margin-bottom: 12px; }
.login-divider { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }

.guest-link {
  width: 100%;
  justify-content: center;
  text-align: center;
  font-size: 14px;
  border: 1px solid var(--md-outline-variant);
  border-radius: 9999px;
  padding: 12px 16px;
}

.login-foot { text-align: center; margin-top: 20px; }

@media (max-width: 480px) {
  .login-wrap { padding: 16px; }
  .login-card { padding: 32px 20px; border-radius: 26px; }
  .login-title { font-size: 23px; }
  .guest-link { font-size: 13px; padding: 11px 12px; }
}
</style>
