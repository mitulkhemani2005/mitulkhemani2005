'use client'

import { useEffect } from 'react'

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(value, max))
const mix = (from: number, to: number, progress: number) => from + (to - from) * progress

function ease(start: number, end: number, position: number) {
  const progress = clamp((position - start) / (end - start))
  return progress * progress * (3 - 2 * progress)
}

function setCurrent(links: HTMLAnchorElement[], hash: string) {
  for (const link of links) {
    if (link.hash === hash) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

export function PageMotion() {
  useEffect(() => {
    const root = document.documentElement
    const work = document.querySelector<HTMLElement>('.work')
    const dock = work?.querySelector<HTMLElement>('.project-dock')
    const walkthrough = work?.querySelector<HTMLElement>('.case-walkthrough')
    const caseFrame = walkthrough?.querySelector<HTMLElement>('.case-frame')
    if (!work || !dock || !walkthrough || !caseFrame) return

    const projectLinks = [...dock.querySelectorAll<HTMLAnchorElement>('[data-project-link]')]
    const thumbnails = new Map(projectLinks.map((link) => [link.dataset.projectLink, link.querySelector<HTMLElement>('.project-thumbnail')]))
    const projects = [...work.querySelectorAll<HTMLElement>('[data-project]')]
    const steps = [...walkthrough.querySelectorAll<HTMLElement>('.case-step')]
    const scenes = [...work.querySelectorAll<HTMLElement>('[data-project-scene]')]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let pinTop = 0
    let activeStep = -1

    function updateScroll() {
      frame = 0
      if (!work || !walkthrough || !caseFrame) return

      const height = window.innerHeight
      const projectPosition = Math.max(pinTop + 35, height * 0.48)
      const currentProject = projects.findLast((project) => project.getBoundingClientRect().top < projectPosition) ?? projects[0]
      if (reducedMotion.matches) {
        setCurrent(projectLinks, '#' + currentProject.id)
        return
      }

      const start = height * 0.94
      const finish = Math.max(pinTop + 18, height * 0.29)
      const sceneBounds = scenes.map((scene) => scene.getBoundingClientRect())
      const positions = scenes.map((scene, index) => {
        const bounds = sceneBounds[index]
        const previous = index === 0 ? walkthrough : projects[index - 1]
        const gap = bounds.top - previous.getBoundingClientRect().bottom
        const entrance = Math.min(start, pinTop + gap - 12)
        const travel = entrance - finish
        const progress = travel > 55 ? clamp((entrance - bounds.top) / travel) : 1
        const origin = thumbnails.get(scene.dataset.projectScene)?.getBoundingClientRect()
        return { scene, bounds, origin, progress }
      })
      const traveling = positions.find(({ progress, origin }) => progress > 0 && progress < 1 && origin && origin.bottom > 0)

      for (const position of positions) {
        const { scene, bounds, origin, progress } = position
        if (position === traveling && origin && bounds.width && bounds.height) {
          const distance = clamp((progress - 0.018) / 0.982)
          const expansion = 1 - (1 - distance) ** 1.55
          const x = mix(origin.left, bounds.left, expansion)
          const y = mix(origin.top, bounds.top, expansion)
          const scaleX = mix(origin.width, bounds.width, expansion) / bounds.width
          const scaleY = mix(origin.height, bounds.height, expansion) / bounds.height
          scene.dataset.flight = 'expanding'
          scene.style.setProperty('--flight-x', `${x - bounds.left}px`)
          scene.style.setProperty('--flight-y', `${y - bounds.top}px`)
          scene.style.setProperty('--flight-scale-x', String(scaleX))
          scene.style.setProperty('--flight-scale-y', String(scaleY))
        } else if (progress === 0) {
          scene.dataset.flight = 'queued'
        } else {
          delete scene.dataset.flight
        }
      }

      const movingProject = traveling?.scene.dataset.projectScene
      setCurrent(projectLinks, '#' + (movingProject ?? currentProject.id))
      for (const link of projectLinks) {
        link.toggleAttribute('data-flight-source', link.dataset.projectLink === movingProject)
      }

      if (!walkthrough.hasAttribute('data-pinned')) return
      const bounds = walkthrough.getBoundingClientRect()
      const travel = Math.max(1, bounds.height - caseFrame.offsetHeight)
      const position = clamp((pinTop - bounds.top) / travel) * steps.length
      const step = Math.min(steps.length - 1, Math.floor(position))
      const scan = ease(0.025, 1.01, position)
      const translate = ease(1.01, 1.74, position)
      const settle = ease(1.75, 2.45, position)

      walkthrough.style.setProperty('--case-scan', String(scan))
      walkthrough.style.setProperty('--case-scan-opacity', String(ease(0.02, 0.22, position) * (1 - ease(0.83, 1.1, position))))
      walkthrough.style.setProperty('--case-translate', String(translate))
      walkthrough.style.setProperty('--paper-x', `${19 - scan * 13 - settle * 6}deg`)
      walkthrough.style.setProperty('--paper-turn', `${-21 + scan * 27 - settle * 6}deg`)
      walkthrough.style.setProperty('--paper-rotate', `${-10 + scan * 12 - settle * 2}deg`)
      walkthrough.style.setProperty('--paper-y', `${Math.sin(translate * Math.PI) * -9 - settle * 3}px`)

      if (step !== activeStep) {
        activeStep = step
        walkthrough.dataset.stage = String(step)
        steps.forEach((element, index) => element.classList.toggle('is-active', index === step))
      }
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(updateScroll)
    }

    function measure() {
      if (!work || !dock || !walkthrough || !caseFrame) return
      const navClearance = parseFloat(getComputedStyle(root).getPropertyValue('--nav-clearance'))
      const dockTop = parseFloat(getComputedStyle(dock).top)
      pinTop = Math.max(navClearance, dockTop + dock.offsetHeight + 10)
      work.style.setProperty('--project-scroll-offset', `${pinTop - navClearance}px`)

      const motionAllowed = !reducedMotion.matches && window.innerHeight >= 510
      walkthrough.toggleAttribute('data-pinned', motionAllowed)
      const height = caseFrame.offsetHeight
      const pinned = motionAllowed && window.innerHeight >= pinTop + height + 10
      walkthrough.toggleAttribute('data-pinned', pinned)
      if (pinned) {
        walkthrough.style.setProperty('--case-frame-height', `${height}px`)
        walkthrough.style.setProperty('--case-frame-top', `${pinTop}px`)
      } else {
        walkthrough.removeAttribute('style')
        delete walkthrough.dataset.stage
        steps.forEach((step) => step.classList.remove('is-active'))
        activeStep = -1
      }
      schedule()
    }

    function syncMotion() {
      root.classList.toggle('has-scroll-motion', !reducedMotion.matches)
      if (reducedMotion.matches) {
        for (const scene of scenes) delete scene.dataset.flight
        for (const link of projectLinks) link.removeAttribute('data-flight-source')
      }
      measure()
    }

    const reveals = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        reveals.unobserve(entry.target)
        if (reducedMotion.matches) continue
        entry.target.animate(
          [{ opacity: 0.35, transform: 'translateY(22px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 540, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        )
      }
    }, { threshold: 0.16 })

    for (const element of document.querySelectorAll('[data-reveal]')) {
      if (element.getBoundingClientRect().top >= window.innerHeight) reveals.observe(element)
    }
    const resize = new ResizeObserver(measure)
    resize.observe(document.body)
    resize.observe(dock)
    resize.observe(caseFrame)
    syncMotion()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    window.addEventListener('hashchange', schedule)
    reducedMotion.addEventListener('change', syncMotion)

    return () => {
      window.cancelAnimationFrame(frame)
      reveals.disconnect()
      resize.disconnect()
      root.classList.remove('has-scroll-motion')
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      window.removeEventListener('hashchange', schedule)
      reducedMotion.removeEventListener('change', syncMotion)
    }
  }, [])

  return null
}
