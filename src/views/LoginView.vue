<template>
  <div class="md-page" style="display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 52px); position: relative; overflow: hidden;">
    <!-- Organic blob bg -->
    <div class="md-blob" style="width: 450px; height: 450px; background: rgba(79,70,229,0.2); top: -120px; left: -120px; position: fixed;"></div>
    <div class="md-blob" style="width: 320px; height: 320px; background: rgba(124,58,237,0.15); bottom: -80px; right: -80px; position: fixed;"></div>

    <div style="position: relative; z-index: 1; width: 100%; max-width: 440px; padding: 24px;">
      <div class="md-card" style="padding: 48px 40px; border-radius: 48px;">
        <!-- Logo -->
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="display: inline-flex; position: relative; width: 52px; height: 52px; margin-bottom: 16px;">
            <div style="position: absolute; width: 34px; height: 34px; background: var(--md-primary); border-radius: 12px; top: 0; left: 0; transform: rotate(45deg); opacity: 0.9;"></div>
            <div style="position: absolute; width: 34px; height: 34px; background: var(--md-tertiary); border-radius: 12px; bottom: 0; right: 0; transform: rotate(45deg); opacity: 0.7;"></div>
          </div>
          <h1 class="md-headline" style="margin: 0 0 8px; font-size: 26px;">Welcome to Acedca</h1>
          <p class="md-label" style="margin: 0; max-width: 300px; margin: 0 auto;">Sign in to bookmark resources and get notified of new uploads</p>
        </div>

        <!-- Google Sign In -->
        <div id="google-signin-btn" style="display: flex; justify-content: center; margin-bottom: 16px;"></div>

        <p v-if="error" style="font-size: 13px; color: var(--md-error); text-align: center; margin-bottom: 12px;">{{ error }}</p>

        <!-- Divider -->
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 14px;">
          <div class="md-divider" style="flex: 1;"></div>
          <span class="md-micro">or</span>
          <div class="md-divider" style="flex: 1;"></div>
        </div>

        <!-- Browse guest -->
        <RouterLink to="/courses" class="md-btn md-btn-ghost" style="width: 100%; justify-content: center; font-size: 14px; border: 1px solid var(--md-outline-variant); border-radius: 9999px; padding: 12px;">
          Browse resources without signing in →
        </RouterLink>

        <p class="md-micro" style="text-align: center; margin-top: 20px;">
          Free forever. No spam. No subscription.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router    = useRouter()
const auth      = useAuthStore()
const showToast = inject('showToast', () => {})
const error     = ref('')

onMounted(() => {
  if (auth.isLoggedIn) { router.push('/'); return }
  if (window.google) {
    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
      callback: handleCredential,
    })
    window.google.accounts.id.renderButton(
      document.getElementById('google-signin-btn'),
      { theme: 'outline', size: 'large', width: 360, text: 'signin_with' }
    )
  }
})

async function handleCredential(response) {
  try {
    await auth.login(response.credential)
    showToast('Signed in successfully!', 'success')
    const redirect = new URLSearchParams(window.location.search).get('redirect')
    router.push(redirect ?? '/')
  } catch {
    error.value = 'Sign in failed. Please try again.'
    showToast('Sign in failed', 'error')
  }
}
</script>
