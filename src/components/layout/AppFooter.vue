<template>
  <footer class="footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <span class="logo-bracket">[</span>
        <span class="logo-text">acedca</span>
        <span class="logo-bracket">]</span>
        <span class="footer-tagline">// academic resource hub</span>
      </div>
      <nav class="footer-links">
        <RouterLink to="/" class="footer-link">home</RouterLink>
        <RouterLink to="/courses" class="footer-link">courses</RouterLink>
        <RouterLink to="/syllabus" class="footer-link">syllabus</RouterLink>
      </nav>
      <div class="footer-copy">
        <span class="footer-code">build_v1.0.0</span>
        <span class="text-muted"> — made for students</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: auto;
  border-top: 1px solid var(--border);
  background: var(--bg-surface);
  padding: var(--space-8) 0;
}
.footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
}
.footer-brand {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: var(--space-1);
}
.logo-bracket { color: var(--accent); }
.logo-text { color: var(--text-primary); }
.footer-tagline {
  color: var(--text-muted);
  margin-left: var(--space-3);
  font-size: 0.75rem;
}
.footer-links {
  display: flex;
  gap: var(--space-6);
}
.footer-link {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
  transition: color 0.15s;
}
.footer-link::before { content: '> '; color: var(--border); }
.footer-link:hover { color: var(--accent); }
.footer-copy {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
}
.footer-code { color: var(--accent); }
@media (max-width: 768px) {
  .footer-inner { flex-direction: column; align-items: flex-start; gap: var(--space-4); }
}
</style>
