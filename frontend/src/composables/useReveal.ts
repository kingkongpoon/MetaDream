import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Reveals every element carrying the `.reveal` class the first time it
 * enters the viewport. Falls back to showing everything when the browser
 * does not support IntersectionObserver or the user prefers reduced motion.
 */
export function useReveal() {
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const forceReveal = new URLSearchParams(window.location.search).has('no-anim')

    if (forceReveal) {
      document.documentElement.classList.add('no-anim')
    }

    if (forceReveal || !('IntersectionObserver' in window) || reduced) {
      elements.forEach((el) => el.classList.add('is-visible'))
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer?.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' },
    )

    elements.forEach((el) => observer?.observe(el))
  })

  onBeforeUnmount(() => observer?.disconnect())
}
