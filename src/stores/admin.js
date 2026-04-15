import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE_URL || ''

export const useAdminStore = defineStore('admin', () => {
  const users = ref([])
  const courses = ref([])
  const universities = ref([])
  const loading = ref(false)

  async function fetchUsers() {
    loading.value = true
    try {
      const res = await axios.get(`${API}/api/admin/users`)
      users.value = res.data.users
    } finally {
      loading.value = false
    }
  }

  async function updateRole(userId, role) {
    const res = await axios.patch(`${API}/api/admin/users/${userId}/role`, { role })
    const idx = users.value.findIndex(u => u.id === userId)
    if (idx !== -1) users.value[idx] = res.data.user
    return res.data.user
  }

  async function fetchCourses(includeDetails = false) {
    loading.value = true
    try {
      const url = includeDetails ? `${API}/api/courses?include_details=true` : `${API}/api/courses`
      const res = await axios.get(url)
      courses.value = res.data.courses
      if (res.data.universities) {
        universities.value = res.data.universities
      }
    } finally {
      loading.value = false
    }
  }

  async function fetchUniversities() {
    const res = await axios.get(`${API}/api/universities`)
    universities.value = res.data.universities
    return res.data.universities
  }

  async function createUniversity(data) {
    const res = await axios.post(`${API}/api/admin/universities`, data)
    universities.value.push(res.data.university)
    return res.data.university
  }

  async function createCourse(data) {
    // data: { university_id, name, slug?, duration_years }
    const res = await axios.post(`${API}/api/admin/courses`, data)
    courses.value.unshift(res.data.course)
    return res.data.course
  }

  async function deleteCourse(courseId) {
    await axios.delete(`${API}/api/admin/courses/${courseId}`)
    courses.value = courses.value.filter(c => c.id !== courseId)
  }

  async function createSubject(data) {
    const res = await axios.post(`${API}/api/admin/subjects`, data)
    return res.data.subject
  }

  async function deleteSubject(subjectId) {
    await axios.delete(`${API}/api/admin/subjects/${subjectId}`)
  }

  async function fetchSemesterSubjects(semesterId) {
    const res = await axios.get(`${API}/api/admin/semesters/${semesterId}/subjects`)
    return res.data.subjects
  }

  async function createResource(data) {
    const res = await axios.post(`${API}/api/resources`, data)
    return res.data.resource
  }

  async function updateResource(id, data) {
    const res = await axios.put(`${API}/api/resources/${id}`, data)
    return res.data.resource
  }

  async function deleteResource(id) {
    await axios.delete(`${API}/api/resources/${id}`)
  }

  async function removeUser(userId) {
    await axios.delete(`${API}/api/admin/users/${userId}`)
  }

  return {
    users, courses, universities, loading,
    fetchUsers, updateRole, removeUser,
    fetchCourses, fetchUniversities, createUniversity,
    createCourse, deleteCourse,
    createSubject, deleteSubject, fetchSemesterSubjects,
    createResource, updateResource, deleteResource,
  }
})
