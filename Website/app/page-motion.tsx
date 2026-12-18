'use client'

import { useEffect } from 'react'

export function PageMotion() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const animations = new Set<Animation>()
    function stopReveals() {
      if (!reducedMotion.matches) return
      for (const animation of animations) animation.cancel()
      animations.clear()
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          observer.unobserve(entry.target)
          if (!reducedMotion.matches && !entry.target.contains(document.activeElement)) {
            const animation = entry.target.animate(
              [
                { opacity: 0.48, transform: 'translateY(12px)' },
                { opacity: 1, transform: 'translateY(0)' },
              ],
              { duration: 460, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
            )
            animations.add(animation)
            animation.finished.then(
              () => animations.delete(animation),
              () => animations.delete(animation),
            )
          }
        }
      },
      { threshold: 0.12 },
    )
    targets.forEach((target) => {
      if (target.getBoundingClientRect().top >= window.innerHeight) observer.observe(target)
    })

    const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-project-link]')]
    const projects = links.map((link) => document.getElementById(link.hash.slice(1)))
    function openProject(hash: string) {
      const project = projects.find((element) => element && `#${element.id}` === hash)
      const disclosure = project?.querySelector<HTMLDetailsElement>('[data-project-details]')
      if (disclosure) disclosure.open = true
    }
    function openFromIndex(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
        return
      openProject((event.currentTarget as HTMLAnchorElement).hash)
    }
    function openFromHash() {
      openProject(window.location.hash)
      schedule()
    }
    let frame = 0
    function updateProjectIndex() {
      frame = 0
      const active = projects.findLast(
        (project) =>
          project && project.getBoundingClientRect().top < Math.min(240, innerHeight * 0.36),
      )
      for (const link of links) {
        if (active && link.hash === `#${active.id}`) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(updateProjectIndex)
    }

    openProject(window.location.hash)
    links.forEach((link) => link.addEventListener('click', openFromIndex))
    updateProjectIndex()
    reducedMotion.addEventListener('change', stopReveals)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', openFromHash)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reducedMotion.removeEventListener('change', stopReveals)
      for (const animation of animations) animation.cancel()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', openFromHash)
      links.forEach((link) => link.removeEventListener('click', openFromIndex))
    }
  }, [])
  return null
}
