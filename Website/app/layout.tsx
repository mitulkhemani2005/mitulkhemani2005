import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ArrowUp } from 'lucide-react'
import { SiteNavigation } from './site-navigation'
import './globals.css'
import './portfolio.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})
const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })

const title = 'Mitul Khemani | Data Science & AI Engineering'
const description =
  'Mitul Khemani’s portfolio across AI engineering, agentic AI, generative AI, data science, NLP and computer vision'

export const metadata: Metadata = {
  metadataBase: new URL('https://mitulkhemani.com'),
  title,
  description,
  authors: [{ name: 'Mitul Khemani' }],
  icons: { icon: '/favicon.ico' },
  alternates: { canonical: '/' },
  openGraph: { title, description, type: 'website', url: '/' },
}

export const viewport: Viewport = { themeColor: '#f8f5ee' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${cormorant.variable} ${inter.variable}`}>
        <div className="portfolio">
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <SiteNavigation />
          <main id="main-content">{children}</main>
          <footer className="site-footer shell">
            <p>© 2026 Mitul Khemani</p>
            <a href="#home">
              Back to top <ArrowUp size={13} strokeWidth={1.6} aria-hidden="true" />
            </a>
          </footer>
        </div>
        <Analytics />
      </body>
    </html>
  )
}
