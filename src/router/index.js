import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: 'AcedCA — Academic Resource Hub' },
  },
  {
    path: '/courses',
    name: 'courses',
    component: () => import('@/views/CoursesView.vue'),
    meta: { title: 'Courses — AcedCA' },
  },
  {
    path: '/courses/:courseSlug',
    name: 'course-detail',
    component: () => import('@/views/CourseDetailView.vue'),
    meta: { title: 'Course — AcedCA' },
  },
  {
    path: '/courses/:courseSlug/:semId',
    name: 'semester',
    component: () => import('@/views/SemesterView.vue'),
    meta: { title: 'Semester — AcedCA' },
  },
  {
    path: '/courses/:courseSlug/:semId/:subjectId',
    name: 'resources',
    component: () => import('@/views/ResourceView.vue'),
    meta: { title: 'Resources — AcedCA' },
  },
  {
    path: '/syllabus',
    name: 'syllabus',
    component: () => import('@/views/SyllabusView.vue'),
    meta: { title: 'Syllabus — AcedCA' },
  },
  {
    path: '/insights/:subjectId?',
    name: 'insights',
    component: () => import('@/views/ExamInsightsView.vue'),
    meta: { title: 'Exam Insights — AcedCA' },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: 'Login — AcedCA' },
  },
  {
    path: '/bookmarks',
    name: 'bookmarks',
    component: () => import('@/views/BookmarksView.vue'),
    meta: { title: 'Bookmarks — AcedCA', requiresAuth: true },
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('@/views/admin/AdminDashboard.vue'),
    meta: { title: 'Admin Dashboard — AcedCA', requiresAdmin: true },
  },
  {
    path: '/admin/courses',
    name: 'admin-courses',
    component: () => import('@/views/admin/ManageCourses.vue'),
    meta: { title: 'Manage Courses — AcedCA', requiresAdmin: true },
  },
  {
    path: '/admin/resources',
    name: 'admin-resources',
    component: () => import('@/views/admin/ManageResources.vue'),
    meta: { title: 'Manage Resources — AcedCA', requiresAdmin: true },
  },
  {
    path: '/admin/users',
    name: 'admin-users',
    component: () => import('@/views/admin/ManageUsers.vue'),
    meta: { title: 'Manage Users — AcedCA', requiresSuperadmin: true },
  },
  {
    path: '/admin/announcements',
    name: 'admin-announcements',
    component: () => import('@/views/admin/ManageAnnouncements.vue'),
    meta: { title: 'Announcements — AcedCA', requiresSuperadmin: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

router.beforeEach(async (to, from, next) => {
  // Update page title
  document.title = to.meta.title || 'AcedCA'

  const auth = useAuthStore()
  
  // If we have a token but haven't fetched 'me' yet, wait for it
  if (auth.token && !auth.initialized) {
    await auth.fetchMe()
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return next({ name: 'home' })
  }
  if (to.meta.requiresSuperadmin && !auth.isSuperadmin) {
    return next({ name: 'admin' })
  }

  next()
})

export default router
