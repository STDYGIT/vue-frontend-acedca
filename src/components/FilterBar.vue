<template>
  <div class="mb-12 border-b border-[#E5E5E5] pb-8">
    <div class="flex flex-col md:flex-row gap-12">
      
      <!-- Type Filter -->
      <div class="flex-1">
        <label class="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3A3A3] mb-4">Asset Format</label>
        <div class="flex flex-wrap gap-4">
          <button
            v-for="type in types"
            :key="type.value"
            @click="store.setFilter('type', type.value)"
            class="text-xs uppercase tracking-widest font-medium pb-1 border-b-2 transition-all duration-200"
            :class="store.filters.type === type.value ? 'text-black border-black' : 'text-[#A3A3A3] border-transparent hover:text-black'"
          >
            {{ type.label }}
          </button>
        </div>
      </div>
      
      <!-- Year Filter -->
      <div class="w-full md:w-64">
        <label class="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3A3A3] mb-4">Academic Cycle</label>
        <div class="relative">
          <select
            :value="store.filters.year"
            @input="e => store.setFilter('year', e.target.value)"
            class="w-full bg-transparent border-b-2 border-black rounded-none px-0 py-2 text-black font-sans text-sm focus:outline-none focus:border-b-[4px] transition-all appearance-none uppercase tracking-widest font-medium"
          >
            <option value="">All Cycles</option>
            <option v-for="y in availableYears" :key="y" :value="y">{{ y }} Cycle</option>
          </select>
          <div class="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useResourceStore } from '@/stores/resources'

const store = useResourceStore()

const types = [
  { label: 'All', value: 'all' },
  { label: 'PYQ', value: 'pyq' },
  { label: 'Video Lecture', value: 'video' },
  { label: 'Textbook', value: 'book' },
]

const availableYears = computed(() => {
  const years = store.resources.map(r => r.year).filter(Boolean)
  return [...new Set(years)].sort((a, b) => b - a)
})
</script>
