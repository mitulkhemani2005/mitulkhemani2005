'use client'

import { FileText } from 'lucide-react'
import { useEffect, useState } from 'react'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
]

export function SiteNavigation() {
  const [active, setActive] = useState('home')

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id))
    let frame = 0

    function update() {
      frame = 0
      const section = sections.findLast((element) =>
        element && element.getBoundingClientRect().top < Math.min(170, window.innerHeight * 0.3),
      )
      setActive(section?.id ?? 'home')
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [])

  return (
    <header className="site-header">
      <div className="header-inner">
        <nav className="main-nav" aria-label="Main navigation">
          {links.map(({ id, label }) => (
            <a key={id} href={`/#${id}`} aria-current={id === active ? 'location' : undefined}>{label}</a>
          ))}
        </nav>
        <a className="header-resume" href="/resume.pdf" target="_blank" rel="noreferrer">
          <FileText size={15} aria-hidden="true" /> Resume
        </a>
      </div>
    </header>
  )
}
