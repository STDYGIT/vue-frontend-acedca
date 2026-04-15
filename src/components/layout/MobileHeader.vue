<template>
  <header class="mobile-header sm:hidden">
    <div class="mobile-header-content" style="display: flex; align-items: center; gap: 12px;">
      <img src="/logo.svg" alt="Acedca Logo" style="width: 32px; height: 32px;" />
      <span class="mobile-brand" style="font-size: 20px;">ACEDCA</span>
    </div>
  </header>
</template>

<script setup>
</script>

<style scoped>
.mobile-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 90;
  height: 52px;
  background: rgba(var(--md-surface-rgb), 0.7);
  backdrop-filter: blur(12px) saturate(1.8);
  -webkit-backdrop-filter: blur(12px) saturate(1.8);
  border-bottom: 1px solid rgba(var(--md-primary-rgb, 129, 140, 248), 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
}

.mobile-brand {
  font-family: inherit;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--md-on-surface);
  text-transform: uppercase;
}
</style>
