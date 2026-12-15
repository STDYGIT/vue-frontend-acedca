<template>
  <div class="home-page">
    <!-- ── Organic blur blobs (behind everything) ── -->
    <div class="blob-layer" aria-hidden="true">
      <div class="blob" style="width:560px;height:560px;background:rgba(79,70,229,0.18);top:-160px;left:-180px;"></div>
      <div class="blob" style="width:380px;height:380px;background:rgba(124,58,237,0.13);bottom:5%;right:-100px;"></div>
      <div class="blob" style="width:480px;height:240px;background:rgba(224,231,255,0.10);top:45%;right:5%;"></div>
    </div>

    <!-- ═══════════ HERO ═══════════ -->
    <!-- ═══════════ HERO ═══════════ -->
    <section class="hero-section">
      <div class="home-container hero-grid">

        <!-- Info panel (Order 1 on mobile) -->
        <div class="hero-info">
          <div class="live-badge">
            <span class="live-dot"></span>
            Live · 500+ resources indexed
          </div>

          <h1 class="hero-headline">
            Accelerating CS,<br>
            <span class="hero-hl">one resource at a time.</span>
          </h1>

          <p class="hero-desc">
            PYQs, notes, books, and lecture videos — organized by semester and subject. Browse freely, no login needed.
          </p>

          <!-- Premium Recently Added Highlight -->
          <div v-if="recentResources && recentResources.length" class="ra-section">
            <h3 class="ra-heading">Recently Added</h3>
            
            <RouterLink 
              v-for="r in [recentResources[0]]" 
              :key="r.id" 
              :to="`/courses/${r.course_slug}/${r.semester_id}/${r.subject_id}?resourceId=${r.id}`"
              class="ra-card md-card"
              v-glow
            >
              <div class="ra-meta">
                <span class="ra-breadcrumb">{{ r.semester_label }} • {{ r.subject_name }}</span>
              </div>
              
              <div class="ra-main">
                <span class="ra-title">{{ r.title }}</span>
                <span class="md-chip" :class="`md-chip-${r.resource_type}`" style="font-size:10px; font-weight:700;">
                  {{ r.resource_type.toUpperCase() }}
                </span>
              </div>
            </RouterLink>
          </div>

          <!-- CTAs -->
          <div class="cta-row">
            <div v-magnetic>
              <RouterLink to="/courses" class="md-btn md-btn-shimmer" style="margin-top: 10px; padding:12px 28px;font-size:14px;font-weight:700;">
                Browse Resources
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-left:8px;"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </RouterLink>
            </div>
            <div v-magnetic>
              <RouterLink to="/insights" class="md-btn md-btn-tonal" style="margin-top: 10px; padding:12px 22px;font-size:14px;font-weight:700;">
                Exam Insights
              </RouterLink>
            </div>
            <div v-magnetic v-if="!auth.isLoggedIn">
              <RouterLink to="/login" class="md-btn md-btn-outlined" style="margin-top: 10px; padding:12px 28px;font-size:14px;font-weight:700;">
                <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Sign in with Google
              </RouterLink>
            </div>
          </div>
        </div>

        <!-- Terminal window (Order 3 on mobile) -->
        <div
          class="term-window"
          ref="termEl"
          @mousemove="onTermMove"
          @mouseleave="termGlow = false"
        >
          <!-- Internal spotlight glow -->
          <div
            class="term-spotlight"
            :class="{ 'glow-active': termGlow }"
          ></div>

          <!-- Title bar -->
          <div class="term-titlebar">
            <div class="term-dots">
              <span class="dot red"></span>
              <span class="dot yellow"></span>
              <span class="dot green"></span>
            </div>
            <span class="term-titlebar-label">ace-dca@terminal ~ bash</span>
          </div>

          <!-- Body -->
          <div class="term-body" ref="termBody">
            <div v-for="(line, i) in visibleLines" :key="i">
              <div v-if="line.type === 'cmd'" class="term-cmd-row">
                <span class="term-host">ace-dca:~$</span>
                <span class="term-cmd">{{ line.text }}</span>
                <span v-if="i === visibleLines.length - 1 && !allDone" class="term-cursor">█</span>
              </div>
              <div v-else-if="line.type === 'out'" class="term-out" :class="line.cls">{{ line.text }}</div>
              <div v-else style="height:8px;"></div>
            </div>
            <div v-if="allDone" class="term-cmd-row">
              <span class="term-host">ace-dca:~$</span>
              <span class="term-cursor blink">█</span>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- ═══════════ STATS BAR ═══════════ -->




    <!-- ═══════════ COURSES ═══════════ -->
    <section class="home-section home-container order-2-mob">
      <div class="section-header">
        <h2 class="md-headline" style="font-size:26px;margin:0;">Browse by course</h2>
        <RouterLink to="/courses" class="md-btn md-btn-ghost" style="padding:6px 12px;font-size:13px;">View all →</RouterLink>
      </div>
      <div v-if="loadingSems" class="home-course-grid">
        <div v-for="i in 3" :key="i" class="md-skeleton" style="height:140px;"></div>
      </div>
      <div v-else-if="!courses.length" class="home-course-grid">
        <RouterLink to="/courses" class="course-home-card md-card" v-glow style="display:flex;align-items:center;justify-content:center;height:120px;">
          <span class="md-label">Browse all courses →</span>
        </RouterLink>
      </div>
      <div v-else class="home-course-grid">
        <RouterLink
          v-for="(c, idx) in courses"
          :key="c.id"
          :to="`/courses/${c.slug}`"
          class="course-home-card md-card"
          :class="`stag-${Math.min(idx+1,6)}`"
          v-glow
        >
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px;">
            <h3 class="md-title-md" style="margin:0;line-height:1.3;">{{ c.name }}</h3>
            <span class="md-chip md-chip-secondary" style="font-size:11px;flex-shrink:0;">{{ c.duration_years }}yr</span>
          </div>
          <p class="md-label" style="margin:0 0 10px;font-size:12px;">{{ c.university_name }}</p>
          <div class="md-divider" style="margin-bottom:10px;"></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <span class="md-chip md-chip-surface" style="font-size:11px;">{{ c.semester_count }} semesters</span>
            <span class="md-chip md-chip-tonal" style="font-size:11px;">Open →</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- ═══════════ NEW FEATURE: EXAMINATION INSIGHTS ═══════════ -->
    <section class="home-section home-container">
      <div class="insights-spotlight md-card" v-glow>
        <div class="insights-spotlight-left">
          <div class="new-feature-badge">
            <span class="live-dot"></span>
            New Feature · AI Exam Intelligence
          </div>
          <h2 class="md-headline" style="font-size:28px; margin:10px 0 10px; line-height:1.2;">
            Study smarter with Examination Insights
          </h2>
          <p class="md-label" style="font-size:14.5px; line-height:1.65; margin:0 0 18px; max-width:560px;">
            We parse 2021–2025 university question papers into structured questions and map them to your syllabus—so you know which units carry the most marks, which topics repeat every year, and can generate printable mock papers in one click.
          </p>
          <div class="insights-cta-group">
            <RouterLink to="/insights" class="md-btn md-btn-filled" style="padding:11px 22px; font-size:14px; font-weight:700;">
              Explore Exam Insights →
            </RouterLink>
            <span class="insights-login-note">Sign in required for full subject analytics</span>
          </div>
        </div>

        <div class="insights-spotlight-grid">
          <div class="mini-insight-tile">
            <div class="mini-tile-tag">01 · Unit Weightage</div>
            <div class="mini-tile-title">Marks Distribution Charts</div>
            <div class="mini-tile-desc">See exact % weightage &amp; avg marks per syllabus unit across past papers.</div>
          </div>
          <div class="mini-insight-tile">
            <div class="mini-tile-tag">02 · Topic Radar</div>
            <div class="mini-tile-title">Most Repeated Questions</div>
            <div class="mini-tile-desc">Inspect concepts appearing across 3–5 years with direct links to source PDFs.</div>
          </div>
          <div class="mini-insight-tile">
            <div class="mini-tile-tag">03 · Practice Builder</div>
            <div class="mini-tile-title">Printable Mock Papers</div>
            <div class="mini-tile-desc">Generate unit-balanced 30–100 mark papers from real PYQs and export as PDF.</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════ QUOTE SECTION ═══════════ -->
    <section class="home-section home-container" style="text-align:center; padding: 40px 0;">
      <div style="font-family:'Space Grotesk', sans-serif; font-size: 24px; font-weight: 300; font-style: italic; color: var(--md-on-surface-variant); max-width: 700px; margin: 0 auto; opacity: 0.8;">
        "The computer was born to solve problems that did not exist before."
      </div>
      <div style="margin-top:12px; font-size:12px; font-weight:700; color:var(--md-primary); text-transform:uppercase; letter-spacing:0.1em;">
        — Bill Gates
      </div>
    </section>

    <section class="home-section home-container">
      <div class="section-header">
        <h2 class="md-headline" style="font-size:26px;margin:0;">How it works</h2>
      </div>
      <div class="steps-grid">
        <div v-for="(step, i) in steps" :key="i" class="step-card md-card">
          <div class="step-icon" style="margin-top: 8px;">
            <component :is="step.icon" :size="28" style="color:var(--md-primary);" />
          </div>
          <div class="md-title-md" style="margin-bottom:6px; margin-top: 12px;">{{ step.title }}</div>
          <div class="md-label">{{ step.desc }}</div>
        </div>
      </div>
    </section>

    <!-- ═══════════ FOOTER ═══════════ -->
    <footer class="home-footer">
      <div class="home-container home-footer-inner">
        <div style="display:flex;align-items:center;gap:10px;">
          <img src="/logo.svg" alt="Acedca Logo" style="width: 20px; height: 20px;" />
          <span style="font-size:16px;font-weight:800;color:var(--md-on-surface);letter-spacing:-0.01em;text-transform:uppercase;">Acedca</span>
        </div>
        <p class="md-micro" style="margin:0;">Free forever &middot; No spam &middot; No subscription</p>
        <div style="display:flex;gap:20px;">
          <RouterLink to="/courses"  class="footer-link">Courses</RouterLink>
          <RouterLink to="/syllabus" class="footer-link">Syllabus</RouterLink>
          <RouterLink to="/insights" class="footer-link">Exam Insights</RouterLink>
          <RouterLink v-if="!auth.isLoggedIn" to="/login" class="footer-link">Sign in</RouterLink>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, h } from 'vue'
import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

// ── Mouse spotlight on terminal ───────────────────────────────────
const termEl   = ref(null)
const termBody = ref(null)
const termGlow = ref(false)
function onTermMove(e) {
  if (!termEl.value) return
  requestAnimationFrame(() => {
    const rect = termEl.value.getBoundingClientRect()
    termEl.value.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
    termEl.value.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
    termGlow.value = true
  })
}

// ── Terminal typewriter ───────────────────────────────────────────
const now     = new Date()
const dateStr = now.toLocaleString('en-IN', { weekday:'short', month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit' }) + ' IST'

const script = [
  { type:'cmd', text:'whoami',                                          delay: 500 },
  { type:'out', text:'student // ace-dca',                             delay: 70, cls:'tg' },
  { type:'blank',                                                        delay: 180 },
  { type:'cmd', text:'date',                                            delay: 420 },
  { type:'out', text: dateStr,                                           delay: 70, cls:'tw' },
  { type:'blank',                                                        delay: 180 },
  { type:'cmd', text:'echo "Built for learners. By learners."',         delay: 420 },
  { type:'out', text:'Built for learners. By learners.',                delay: 70, cls:'tg' },
  { type:'blank',                                                        delay: 180 },
  { type:'cmd', text:'git status',                                      delay: 420 },
  { type:'out', text:'On branch: production',                           delay: 50, cls:'tw' },
  { type:'out', text:'✓ All systems operational',                       delay: 50, cls:'tg' },
  { type:'out', text:'✓ Database connected',                            delay: 50, cls:'tg' },
  { type:'blank',                                                        delay: 180 },
]

const visibleLines = ref([])
const allDone      = ref(false)
const timers = []

function runScript() {
  let t = 0
  script.forEach((line, i) => {
    t += line.delay
    timers.push(setTimeout(() => {
      visibleLines.value.push(line)
      if (termBody.value) termBody.value.scrollTop = termBody.value.scrollHeight
      if (i === script.length - 1) setTimeout(() => { allDone.value = true }, 280)
    }, t))
  })
}

const recentResources = ref([])
async function fetchRecent() {
  const cached = localStorage.getItem('acedca_home_recent')
  if (cached) {
    try { recentResources.value = JSON.parse(cached) } catch {}
  }
  try {
    const res = await axios.get('/api/resources/recent')
    recentResources.value = res.data.resources
    localStorage.setItem('acedca_home_recent', JSON.stringify(recentResources.value))
  } catch (err) {
    console.error('Failed to fetch recent', err)
  }
}

// ── Semesters data ────────────────────────────────────────────────
const loadingSems = ref(true)
const courses     = ref([])
const semesters   = computed(() => {
  const out = []
  for (const c of courses.value) {
    for (const s of c.semesters ?? []) {
      if (out.length >= 6) break
      out.push({ id: s.id, number: s.semester_number, label: s.label, courseSlug: c.slug, subject_count: s.subject_count })
    }
    if (out.length >= 6) break
  }
  return out.sort((a, b) => a.number - b.number)
})

// ── Lucide-style inline SVG components ───────────────────────────
const mkSVG = (paths) => ({ functional: true, render: () =>
  h('svg', { xmlns:'http://www.w3.org/2000/svg', width:'1em', height:'1em', viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', 'stroke-width':'2', 'stroke-linecap':'round', 'stroke-linejoin':'round' },
    paths.map(d => h('path', { d }))
  )
})
const mkSVGLine = (defs) => ({ functional: true, render: () =>
  h('svg', { xmlns:'http://www.w3.org/2000/svg', width:'1em', height:'1em', viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', 'stroke-width':'2', 'stroke-linecap':'round', 'stroke-linejoin':'round' },
    defs.map(e => h(e.tag, e.attrs))
  )
})

// Resource type icons (Book, FileText, Video, Layers, List)
const IconBook     = mkSVG(['M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'])
const IconFileText = mkSVG(['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8'])
const IconVideo    = mkSVG(['M22.54 6.42c-.41-1.54-1.63-2.75-3.17-3.17C16.57 2.5 12 2.5 12 2.5s-4.57 0-7.37.75c-1.54.42-2.76 1.63-3.17 3.17C.7 9.21.7 12 .7 12s0 2.79.76 5.58c.41 1.54 1.63 2.75 3.17 3.17C7.43 21.5 12 21.5 12 21.5s4.57 0 7.37-.75c1.54-.42 2.76-1.63 3.17-3.17.76-2.79.76-5.58.76-5.58s0-2.79-.76-5.58z', 'M9.75 15.02l4.58-3.02-4.58-3.02v6.04z'])
const IconLayers   = mkSVG(['M12 2 2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5'])
const IconList     = mkSVGLine([{ tag:'line', attrs:{ x1:'8', y1:'6', x2:'21', y2:'6' } },{ tag:'line', attrs:{ x1:'8', y1:'12', x2:'21', y2:'12' } },{ tag:'line', attrs:{ x1:'8', y1:'18', x2:'21', y2:'18' } },{ tag:'circle', attrs:{ cx:'3', cy:'6', r:'2' } },{ tag:'circle', attrs:{ cx:'3', cy:'12', r:'2' } },{ tag:'circle', attrs:{ cx:'3', cy:'18', r:'2' } }])

const resourceTypes = [
  { icon: IconFileText, label: 'PYQs',     desc: 'Past year question papers',  color: 'var(--col-pyq)',      glow: 'rgba(129,140,248,0.2)' },
  { icon: IconBook,     label: 'Notes',   desc: 'Study notes & PDFs',          color: 'var(--col-notes)',    glow: 'rgba(52,211,153,0.2)' },
  { icon: IconBook,     label: 'Books',    desc: 'Reference textbooks',          color: 'var(--col-book)',     glow: 'rgba(251,191,36,0.2)' },
  { icon: IconVideo,    label: 'Videos',   desc: 'Lecture recordings',           color: 'var(--col-video)',    glow: 'rgba(244,114,182,0.2)' },
  { icon: IconLayers,   label: 'Syllabus',  desc: 'Official course syllabus',     color: 'var(--col-syllabus)', glow: 'rgba(96,165,250,0.2)' },
]

// Steps icons
const IconSearch   = mkSVGLine([{ tag:'circle', attrs:{ cx:'11', cy:'11', r:'8' } },{ tag:'line', attrs:{ x1:'21', y1:'21', x2:'16.65', y2:'16.65' } }])
const IconFolder   = mkSVG(['M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'])
const IconFilter   = mkSVGLine([{ tag:'polygon', attrs:{ points:'22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3' } }])
const IconDownload = mkSVG(['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'])

const steps = [
  { icon: IconSearch,   title: 'Pick your course',    desc: 'Browse available courses for your department and year.' },
  { icon: IconFolder,   title: 'Select a semester',   desc: 'Navigate Semester 1–6 and view all enrolled subjects.' },
  { icon: IconFilter,   title: 'Filter by type',      desc: 'One-click filter: PYQs, Notes, Books, Videos, Syllabus.' },
  { icon: IconDownload, title: 'View &amp; download', desc: 'Open PDFs inline, watch videos, or save for offline use.' },
]

// Stats bar icons
const IconShield  = mkSVG(['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'])
const IconClock   = mkSVGLine([{ tag:'circle', attrs:{ cx:'12', cy:'12', r:'10' } },{ tag:'polyline', attrs:{ points:'12 6 12 12 16 14' } }])
const IconUsers   = mkSVG(['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'])
const IconZap     = mkSVGLine([{ tag:'polygon', attrs:{ points:'13 2 3 14 12 14 11 22 21 10 12 10 13 2' } }])

const statsBar = [
  { icon: IconShield, value: 'Free',  label: 'Always free, no paywall' },
  { icon: IconUsers,  value: '1200+', label: 'Students this semester'  },
  { icon: IconBook,   value: '2400+', label: 'Resources indexed'        },
  { icon: IconZap,    value: 'Fast',  label: 'Instant search & filter'  },
  { icon: IconClock,  value: '24/7',  label: 'Always available'         },
]

onMounted(async () => {
  fetchRecent()
  runScript()
  
  const cachedCourses = localStorage.getItem('acedca_home_courses')
  if (cachedCourses) {
    try { 
      courses.value = JSON.parse(cachedCourses)
      loadingSems.value = false
    } catch {}
  }

  try {
    const r = await axios.get('/api/courses')
    courses.value = r.data.courses ?? []
    localStorage.setItem('acedca_home_courses', JSON.stringify(courses.value))
  } finally { 
    loadingSems.value = false 
  }
})
onUnmounted(() => timers.forEach(clearTimeout))
</script>

<style scoped>
/* ── Page shell ──────────────────────────────────────── */
.home-page {
  position: relative;
  background: var(--md-background);
  min-height: 100vh;
}
.home-container {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 24px;
}

/* ── Blob layer ──────────────────────────────────────── */
.blob-layer { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
.blob { position: absolute; border-radius: 9999px; filter: blur(80px); }

/* ── Hero ────────────────────────────────────────────── */
.hero-section {
  position: relative;
  z-index: 1;
  padding: 64px 0 48px;
}
.hero-grid {
  display: flex;
  gap: 48px;
  align-items: flex-start;
  flex-wrap: wrap;
}

/* ── Terminal window (glassmorphism) ─────────────────── */
.term-window {
  flex: 1 1 420px;
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  background: #0f0f1a;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(129, 140, 248, 0.2);
  box-shadow: 0 8px 32px rgba(79,70,229,0.2);
}
.term-spotlight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(200px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(79,70,229,0.12), transparent);
  opacity: 0;
  z-index: 0;
  transition: opacity 300ms ease;
}
.term-spotlight.glow-active {
  opacity: 1;
}
.term-titlebar {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(255,255,255,0.04);
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.term-dots { display: flex; gap: 6px; }
.dot { width: 12px; height: 12px; border-radius: 50%; }
.dot.red    { background: #FF5F57; }
.dot.yellow { background: #FFBD2E; }
.dot.green  { background: #28C840; }
.term-titlebar-label { font-size: 12px; color: rgba(255,255,255,0.4); margin: 0 auto; font-family: 'JetBrains Mono', monospace; }
.term-body {
  position: relative;
  z-index: 1;
  padding: 16px;
  min-height: 280px;
  max-height: 380px;
  overflow-y: auto;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  scrollbar-width: thin;
  scrollbar-color: rgba(79,70,229,0.2) transparent;
}
.term-body::-webkit-scrollbar { width: 3px; }
.term-body::-webkit-scrollbar-thumb { background: rgba(79,70,229,0.25); border-radius: 2px; }
.term-cmd-row { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
.term-host    { color: #818CF8; font-weight: 700; flex-shrink: 0; }
.term-cmd     { color: #F0F0F8; }
.term-out     { padding: 1px 0; color: #A0A0C0; }
.term-cursor  { color: #818CF8; }
.term-cursor.blink { animation: blink 1s steps(1) infinite; }
@keyframes blink { 0%,49%{ opacity:1; } 50%,100%{ opacity:0; } }
.tg { color: #34D399; }
.tw { color: #F0F0F8; }
.ty { color: #818CF8; }
.ts { color: #F59E0B; }

/* ── Hero info ───────────────────────────────────────── */
.hero-info { 
  flex: 1 1 500px; 
  position: relative; 
  z-index: 10;
  min-width: 0; 
}
.live-badge {
  display: inline-flex; align-items: center; gap: 8px;
  background: rgba(var(--md-primary-rgb), 0.08); 
  border: 1px solid rgba(var(--md-primary-rgb), 0.2);
  border-radius: 9999px; padding: 6px 14px;
  font-size: 11px; font-weight: 700; color: var(--md-primary); margin-bottom: 24px;
}
.live-dot {
  width: 8px; height: 8px; border-radius: 50%; background: var(--md-primary);
  box-shadow: 0 0 10px var(--md-primary);
  animation: pulse-dot 2s infinite;
}
@keyframes pulse-dot { 0%,100%{ opacity:1; transform:scale(1); } 50%{ opacity:0.4; transform:scale(0.7); } }
.hero-headline {
  font-size: clamp(32px, 6vw, 48px);
  font-weight: 900;
  color: var(--md-on-surface);
  line-height: 1.05;
  letter-spacing: -0.04em;
  margin-bottom: 20px;
  word-break: break-word;
  overflow-wrap: break-word;
}
.hero-hl { color: var(--md-primary); }
.hero-desc {
  font-size: clamp(14px, 2vw, 16px);
  line-height: 1.6;
  color: var(--md-on-surface-variant);
  max-width: 520px;
  margin-bottom: 32px;
  opacity: 0.85;
}
.cta-row { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
  flex-wrap: wrap; 
}
.cta-row .md-btn {
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

/* ── Stats bar ───────────────────────────────────────── */
.stats-bar {
  position: relative; z-index: 1;
  display: flex; align-items: stretch;
  justify-content: space-between; flex-wrap: wrap;
  padding: 0;
  background: var(--md-surface-container);
  border-radius: 20px;
}
.ra-section {
  margin-top: 36px;
  text-align: left;
}
.ra-heading {
  font-size: 11px;
  font-weight: 800;
  color: var(--md-primary);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.ra-heading::after {
  content: "";
  height: 1px;
  flex: 1;
  background: var(--md-outline-variant);
  opacity: 0.3;
}
.ra-card {
  display: block;
  text-decoration: none;
  padding: 16px 24px;
  border-radius: 16px;
  background: var(--md-surface-container-high);
  border: 1px solid var(--md-outline-variant);
  box-shadow: 0 4px 20px rgba(0,0,0,0.12);
  transition: all 400ms cubic-bezier(0.19, 1, 0.22, 1);
  position: relative;
  overflow: hidden;
}
body.theme-hub.light .ra-card {
  background: var(--md-surface-container-low);
  border-color: rgba(var(--md-primary-rgb), 0.1);
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
}
.ra-card:hover {
  transform: translateY(-4px) scale(1.015);
  background: var(--md-surface-container-highest);
  border-color: var(--md-primary);
  box-shadow: 0 12px 32px rgba(0,0,0,0.25);
}
body.theme-hub.light .ra-card:hover {
  background: var(--md-surface-container);
  box-shadow: 0 8px 24px rgba(var(--md-primary-rgb), 0.1);
}
.ra-meta {
  margin-bottom: 6px;
}
.ra-breadcrumb {
  font-size: 11px;
  color: var(--md-on-surface-variant);
  opacity: 0.6;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}
.ra-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.ra-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--md-on-surface);
  line-height: 1.4;
  flex: 1;
}

@media (max-width: 1200px) {
  .home-page {
    display: flex;
    flex-direction: column;
  }
  .blob-layer { order: -1; }
  .hero-section, .hero-grid {
    display: contents;
  }
  .hero-info { 
    order: 1; 
    text-align: left; 
    padding: 60px 24px 20px;
    width: 100%;
    max-width: 100%;
  }
  .order-2-mob {
    order: 2;
    width: 100%;
  }
  .term-window {
    order: 3;
    margin: 40px 24px;
    width: auto;
    max-width: calc(100% - 48px);
    flex: none;
  }
  .home-section:not(.order-2-mob) {
    order: 4;
  }
  .home-footer {
    order: 10;
  }
  .hero-headline { font-size: 36px; }
}

@media (max-width: 639px) {
  .hero-info { padding: 40px 20px 20px; }
  .term-window { margin: 30px 20px; max-width: calc(100% - 40px); }
  .hero-headline { font-size: 32px; }
  .ra-card { padding: 18px 20px; }
}

/* ── Section layout ──────────────────────────────────── */
.home-section { position: relative; z-index: 1; margin-bottom: 64px; }
.section-header {
  display: flex; align-items: baseline; justify-content: space-between;
  margin-bottom: 24px; flex-wrap: wrap; gap: 8px;
}

/* ── Types track ─────────────────────────────────────── */
.types-track {
  display: flex; gap: 14px; overflow-x: auto; padding-bottom: 12px;
  scrollbar-width: none;
}
.types-track::-webkit-scrollbar { display: none; }
.type-card {
  min-width: 190px; flex-shrink: 0; padding: 20px 18px;
  border-left: 3px solid var(--tc);
  transition: transform 200ms cubic-bezier(0.2,0,0,1), box-shadow 200ms;
}
.type-card:hover { transform: translateY(-3px); }
.type-icon-wrap {
  width: 38px; height: 38px; border-radius: 11px;
  background: rgba(255,255,255,0.06); display: flex;
  align-items: center; justify-content: center; font-size: 20px;
  margin-bottom: 12px; border: 1px solid rgba(255,255,255,0.06);
}
.type-count { font-size: 24px; font-weight: 700; margin-bottom: 4px; font-family: 'Inter', system-ui; }

/* ── Courses grid (home page) ────────────────────────── */
.home-course-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }
@media (max-width: 900px)  { .home-course-grid { grid-template-columns: repeat(2,1fr); } }
@media (max-width: 480px)  { .home-course-grid { grid-template-columns: 1fr; } }
.course-home-card { padding: 20px; display: block; text-decoration: none; border-radius: 20px; transition: transform 200ms cubic-bezier(0.2,0,0,1); }
.course-home-card:hover { transform: translateY(-2px); }

/* ── Steps grid ──────────────────────────────────────── */
.steps-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
@media (max-width: 900px)  { .steps-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 480px)  { .steps-grid { grid-template-columns: 1fr; } }

.step-card { padding: 24px 20px; border-radius: 20px; }
.step-num  { font-size: 13px; font-weight: 700; font-family: 'JetBrains Mono', monospace; color: var(--md-on-surface-variant); margin-bottom: 14px; letter-spacing: 0.04em; }
.step-icon { margin-bottom: 14px; }

/* ── Examination Insights Spotlight ──────────────────── */
.insights-spotlight {
  padding: 28px;
  border-radius: 24px;
  background: linear-gradient(135deg, rgba(79,70,229,0.12), rgba(124,58,237,0.06)), var(--md-surface-container);
  border: 1px solid rgba(var(--md-primary-rgb), 0.25);
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 24px;
  align-items: center;
}
@media (max-width: 900px) {
  .insights-spotlight { grid-template-columns: 1fr; padding: 22px; }
}
.new-feature-badge {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 5px 12px; border-radius: 99px;
  font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;
  background: rgba(var(--md-primary-rgb), 0.14); color: var(--md-primary);
}
.insights-cta-group { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
.insights-login-note { font-size: 12px; color: var(--md-on-surface-variant); }
.insights-spotlight-grid { display: flex; flex-direction: column; gap: 10px; }
.mini-insight-tile {
  padding: 14px 16px; border-radius: 14px;
  background: var(--md-surface-container-low);
  border: 1px solid rgba(var(--md-outline-rgb), 0.16);
}
.mini-tile-tag {
  font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700;
  color: var(--md-primary); margin-bottom: 3px;
}
.mini-tile-title { font-size: 14px; font-weight: 700; color: var(--md-on-surface); }
.mini-tile-desc { font-size: 12px; color: var(--md-on-surface-variant); margin-top: 2px; line-height: 1.45; }

/* ── Footer ──────────────────────────────────────────── */
.home-footer { border-top: 0.5px solid var(--md-outline-variant); background: var(--md-surface); position: relative; z-index: 1; }
.home-footer-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; padding: 36px 24px; }
.footer-link { font-size: 13px; color: var(--md-on-surface-variant); text-decoration: none; transition: color 150ms ease; }
.footer-link:hover { color: var(--md-primary); }
</style>
