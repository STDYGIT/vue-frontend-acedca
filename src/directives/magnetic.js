export default {
  mounted(el) {
    el.mouseMoveHandler = (e) => {
      // Magnetic pull logic
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      
      // Apply translation (capped at roughly 6px)
      const pullX = x * 0.2
      const pullY = y * 0.2
      el.style.transform = `translate(${pullX}px, ${pullY}px)`
    }
    
    el.mouseLeaveHandler = () => {
      el.style.transform = 'translate(0px, 0px)'
    }
    
    // Add smoothing transition via class if needed
    el.style.transition = 'transform 150ms cubic-bezier(0.4, 0, 0.2, 1)'

    el.addEventListener('mousemove', el.mouseMoveHandler)
    el.addEventListener('mouseleave', el.mouseLeaveHandler)
  },
  unmounted(el) {
    el.removeEventListener('mousemove', el.mouseMoveHandler)
    el.removeEventListener('mouseleave', el.mouseLeaveHandler)
  }
}
