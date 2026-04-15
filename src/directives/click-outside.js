export default {
  mounted(el, binding) {
    el.clickOutsideHandler = (e) => {
      if (!el.contains(e.target)) {
        binding.value(e)
      }
    }
    document.addEventListener('mousedown', el.clickOutsideHandler)
    document.addEventListener('touchstart', el.clickOutsideHandler)
  },
  unmounted(el) {
    document.removeEventListener('mousedown', el.clickOutsideHandler)
    document.removeEventListener('touchstart', el.clickOutsideHandler)
  }
}
