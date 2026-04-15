import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE_URL || ''

export const useBookmarkStore = defineStore('bookmarks', () => {
  const bookmarks = ref([])
  const loading = ref(false)

  const bookmarkedIds = computed(() => new Set(bookmarks.value.map(b => b.resource_id)))
  const bookmarkedResources = computed(() => bookmarks.value.map(b => b.resource).filter(Boolean))

  function isBookmarked(resourceId) {
    return bookmarkedIds.value.has(resourceId)
  }

  async function fetchBookmarks() {
    loading.value = true
    try {
      const res = await axios.get(`${API}/api/bookmarks`)
      bookmarks.value = res.data.bookmarks
    } finally {
      loading.value = false
    }
  }

  async function toggle(resourceId) {
    // Optimistic update
    const wasBookmarked = isBookmarked(resourceId)
    if (wasBookmarked) {
      bookmarks.value = bookmarks.value.filter(b => b.resource_id !== resourceId)
    } else {
      bookmarks.value.push({ resource_id: resourceId })
    }

    try {
      const res = await axios.post(`${API}/api/bookmarks`, { resource_id: resourceId })
      // Sync with server response
      if (res.data.bookmarked && res.data.bookmark) {
        const idx = bookmarks.value.findIndex(b => b.resource_id === resourceId)
        if (idx !== -1) bookmarks.value[idx] = res.data.bookmark
      }
      return res.data.bookmarked
    } catch (err) {
      // Revert on error
      if (wasBookmarked) {
        bookmarks.value.push({ resource_id: resourceId })
      } else {
        bookmarks.value = bookmarks.value.filter(b => b.resource_id !== resourceId)
      }
      throw err
    }
  }

  return { 
    bookmarks, 
    loading, 
    bookmarkedIds, 
    bookmarkedResources, 
    isBookmarked, 
    fetchBookmarks, 
    toggle 
  }
})
