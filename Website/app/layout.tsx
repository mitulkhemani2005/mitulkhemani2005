import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { NeuralBackground } from './neural-background'
import { SiteNavigation } from './site-navigation'
import './globals.css'
import './portfolio.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const instrument = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument' })

const title = 'Mitul Khemani | Data Science & AI Engineering'
const description = 'Mitul Khemani’s portfolio across AI engineering, agentic AI, generative AI, data science, NLP and computer vision'

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: 'Mitul Khemani' }],
  openGraph: { title, description, type: 'website' },
}

export const viewport: Viewport = { themeColor: '#060609' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`}>
        <div className="portfolio">
          <a href="#main-content" className="skip-link">Skip to content</a>
          <NeuralBackground />
          <SiteNavigation />
          <main id="main-content">{children}</main>
          <footer className="site-footer shell"><p>© 2026 Mitul Khemani</p></footer>
        </div>
        <Analytics />
      </body>
    </html>
  )
}
