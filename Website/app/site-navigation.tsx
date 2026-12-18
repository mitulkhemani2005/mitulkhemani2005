'use client'

import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

const links = [
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
]

export function SiteNavigation() {
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sections = ['home', ...links.map(({ id }) => id), 'contact'].map((id) =>
      document.getElementById(id),
    )
    let frame = 0

    function update() {
      frame = 0
      const section = sections.findLast(
        (element) =>
          element && element.getBoundingClientRect().top < Math.min(170, innerHeight * 0.28),
      )
      setActive(section?.id ?? 'home')
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 740px)')
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false)
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    desktop.addEventListener('change', closeOnDesktop)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      desktop.removeEventListener('change', closeOnDesktop)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <header className="site-header">
      <div className="header-inner shell">
        <Link
          className="wordmark"
          href="/#home"
          onClick={() => setOpen(false)}
          aria-label="MK — Mitul Khemani, home"
        >
          MK
        </Link>
        <div className="header-actions">
          <div className="mobile-header-actions">
            <Link href="/#projects" onClick={() => setOpen(false)}>
              Work
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="menu-toggle"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="main-navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? 'Close' : 'Menu'}
              <span className="menu-indicator" aria-hidden="true" />
            </button>
          </div>
          <nav
            id="main-navigation"
            className={`main-nav${open ? ' is-open' : ''}`}
            aria-label="Main navigation"
          >
            {links.map(({ id, label }) => (
              <Link
                key={id}
                href={`/#${id}`}
                onClick={() => setOpen(false)}
                aria-current={id === active ? 'location' : undefined}
              >
                {label}
              </Link>
            ))}
            <a
              className="header-resume"
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
            >
              Résumé <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </div>
    </header>
  )
}
