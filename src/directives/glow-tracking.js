// Tracks mouse position on the element for the radial glow effect
export default {
  mounted(el) {
    el._glowMove = (e) => {
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--glow-x', `${e.clientX - rect.left}px`)
      el.style.setProperty('--glow-y', `${e.clientY - rect.top}px`)
    }
    el.addEventListener('mousemove', el._glowMove)
  },
  unmounted(el) {
    el.removeEventListener('mousemove', el._glowMove)
  },
}
