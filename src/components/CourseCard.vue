<template>
  <RouterLink :to="`/courses/${course.slug}`" class="holographic-card group flex flex-col h-full rounded-2xl block relative">
    <div class="flex items-center gap-2 mb-3">
      <div class="h-6 w-6 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 group-hover:border-cyan-500/50 transition-colors">
        <svg class="w-3.5 h-3.5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
      </div>
      <span class="text-xs font-semibold text-slate-400 uppercase tracking-widest">{{ course.university_name || 'Unknown University' }}</span>
    </div>
    
    <h3 class="text-lg font-bold text-slate-100 group-hover:text-white transition-colors mb-4 line-clamp-2 leading-tight">
      {{ course.name }}
    </h3>
    
    <div class="mt-auto grid grid-cols-2 gap-3 pb-4 border-b border-white/5">
      <div class="bg-white/5 rounded-lg p-2 flex flex-col justify-center items-center">
        <span class="text-[10px] text-slate-400 uppercase tracking-wider">Duration</span>
        <span class="text-sm font-bold text-white">{{ course.duration_years }} Years</span>
      </div>
      <div class="bg-white/5 rounded-lg p-2 flex flex-col justify-center items-center">
        <span class="text-[10px] text-slate-400 uppercase tracking-wider">Semesters</span>
        <span class="text-sm font-bold text-white">{{ course.semester_count || course.duration_years * 2 }}</span>
      </div>
    </div>
    
    <div class="pt-4 flex items-center justify-between text-sm text-cyan-400/80 font-medium group-hover:text-cyan-400 transition-colors">
      <span>View Syllabus</span>
      <svg class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
    </div>
  </RouterLink>
</template>

<script setup>
defineProps({ course: { type: Object, required: true } })
</script>
