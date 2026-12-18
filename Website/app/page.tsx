import Image from 'next/image'
import {
  Braces, FileText, Github, Linkedin, Mail, ScanText, ShieldCheck,
} from 'lucide-react'
import { PageMotion } from './page-motion'

const github = 'https://github.com/mitulkhemani2005'
const linkedin = 'https://www.linkedin.com/in/mitul-khemani/'
const email = 'mailto:khemanimitul@gmail.com'

const disciplines = [
  'AI engineering', 'Agentic AI', 'Generative AI', 'Data science', 'Data analysis', 'NLP', 'Computer vision',
]

const bharatDocs = {
  id: 'bharatdocs',
  title: 'BharatDocs',
  image: '/projects/bharatdocs.webp',
  alt: 'BharatDocs interface for uploading and reviewing PDFs before Hindi conversion',
}

const projects = [
  {
    id: 'nova',
    title: 'Nova',
    type: 'Agentic commerce',
    description: 'I built a conversational shopping assistant with tools for search, carts, payments, tracking and refunds, plus seven specialist agents for store operations',
    stack: 'FastAPI / Agent orchestration / Ollama',
    repo: 'AI-Growth-Commerce-Agentic-Store',
    image: '/projects/nova.webp',
    alt: 'Nova’s public storefront with its shopping assistant entry point',
    demo: { href: 'https://ai-growth-commerce-agentic-store.vercel.app/', label: 'View storefront' },
  },
  {
    id: 'ek-manch',
    title: 'Ek Manch',
    type: 'AI event operating system',
    description: 'I led the team and helped build the website builder and automated app pipeline, which turn event briefs into websites, native apps and promotional content',
    stack: 'FastAPI / Supabase / Expo',
    repo: 'EkManch',
    image: '/projects/ek-manch.webp',
    alt: 'Ek Manch website builder dashboard from the project’s recorded demo',
    demo: { href: 'https://github.com/mitulkhemani2005/EkManch#-experience-the-ecosystem-in-action', label: 'Watch demos' },
  },
  {
    id: 'origin',
    title: 'Origin: AI World',
    indexLabel: 'Origin',
    type: 'Generational simulation',
    description: 'I built a simulated world where agents make survival and social decisions over generations, powered by FastAPI and rendered as an explorable 3D globe',
    stack: 'Ollama / 3D rendering / SQLite',
    repo: 'Origin-AI_World',
    image: '/projects/origin.webp',
    alt: 'Origin’s Three.js terrain and simulation interface',
  },
] as const

const pipeline = [
  { icon: ScanText, title: 'Extract the bill details', stage: 'Extract', description: 'Read the PDF text layer and fall back to local OCR for scanned bills' },
  { icon: Braces, title: 'Transliterate selected fields', stage: 'Transliterate', description: 'Apply reusable templates to convert the selected English text to Hindi on-device' },
  { icon: ShieldCheck, title: 'Preserve the original invoice', stage: 'Preserve', description: 'Keep the layout, formatting and numbers intact in the output PDF' },
]

const invoice = [
  { en: 'Air filter', hi: 'एयर फ़िल्टर', quantity: '12', price: '1,680' },
  { en: 'Drive belt', hi: 'ड्राइव बेल्ट', quantity: '06', price: '2,700' },
  { en: 'Oil seal', hi: 'ऑयल सील', quantity: '24', price: '1,200' },
]

const experience = [
  { title: 'AI learning platform', description: 'Built and deployed an avatar-based tutor, tested its REST APIs and resolved integration issues between conversational tutoring and voice' },
  { title: 'Multimodal retrieval', description: 'Built retrieval over NCERT textbook text and illustrations so the tutor could ground its answers in the source material' },
  { title: 'Voice synthesis', description: 'Fine-tuned and deployed F5-TTS for spoken tutoring responses and maintained the inference service' },
  { title: 'Question generation', description: 'Debugged inconsistent model outputs and resolved backend bottlenecks in the Smart Question Paper Generator' },
]

function ResumeLink({ className }: { className: string }) {
  return <a className={className} href="/resume.pdf" target="_blank" rel="noreferrer"><FileText aria-hidden="true" size={15} /> Resume</a>
}

function ProjectIndex() {
  return (
    <div className="project-dock">
      <nav className="project-index shell" aria-label="Project index">
        {[bharatDocs, ...projects].map((project) => (
          <a href={'#' + project.id} key={project.id} data-project-link={project.id}>
            <span className="project-thumbnail"><Image src={project.image} alt="" fill sizes="(max-width: 720px) 78px, 135px" /></span>
            <span>{'indexLabel' in project ? project.indexLabel : project.title}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}

function ProjectImage({ id, image, alt }: { id: string; image: string; alt: string }) {
  return (
    <figure className="project-visual" data-project-scene={id}>
      <div className="media-frame"><Image src={image} alt={alt} fill sizes="(max-width: 720px) 90vw, 960px" /></div>
    </figure>
  )
}

function SocialLinks() {
  return (
    <div className="social-links">
      <a aria-label="GitHub" href={github} target="_blank" rel="noreferrer"><Github aria-hidden="true" size={19} /></a>
      <a aria-label="LinkedIn" href={linkedin} target="_blank" rel="noreferrer"><Linkedin aria-hidden="true" size={19} /></a>
      <a aria-label="Email Mitul" href={email}><Mail aria-hidden="true" size={19} /></a>
    </div>
  )
}

function InvoiceArt() {
  return (
    <div className="case-viewport" aria-hidden="true">
      <div className="case-window-bar">
        <span><FileText size={15} /> BharatDocs</span>
        <span className="case-status"><i /> Offline</span>
      </div>
      <div className="invoice-space">
        <div className="invoice-shadow" />
        <div className="invoice-sheet">
          <div className="invoice-heading">
            <div><small>Invoice 001</small><strong>Parts invoice</strong></div>
            <div className="invoice-language"><span className="invoice-en">EN</span><span className="invoice-hi">HI</span></div>
          </div>
          <div className="invoice-table">
            <div className="invoice-row invoice-table-head"><span>Description</span><span>Qty</span><span>Amount</span></div>
            {invoice.map((row) => (
              <div className="invoice-row" key={row.en}>
                <span className="invoice-value">
                  <span className="invoice-en">{row.en}</span>
                  <span className="invoice-hi" lang="hi">{row.hi}</span>
                </span>
                <span>{row.quantity}</span><span>₹{row.price}</span>
              </div>
            ))}
          </div>
          <div className="invoice-total"><span>Total</span><strong>₹5,580</strong></div>
          <div className="invoice-scan" />
        </div>
      </div>
      <div className="case-window-footer">
        <span>Illustrative invoice</span>
        <div className="case-indicators">
          {pipeline.map(({ stage }, index) => (
            <span className="case-indicator" data-indicator={index} key={stage}>{stage}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Portfolio() {
  return (
    <>
      <PageMotion />
      <section id="home" className="hero shell" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow hero-role"><span /> AI engineering & data science</p>
          <h1 id="hero-title">Mitul <em>Khemani</em></h1>
          <p className="hero-description">I build AI products for documents, commerce and learning, from the first dataset to deployment</p>
          <div className="hero-actions">
            <a className="button button-solid" href="#projects">Explore projects</a>
            <a className="button button-glass" href="#contact">Get in touch</a>
          </div>
        </div>
      </section>

      <section id="projects" className="work" aria-labelledby="work-title">
        <div className="section-heading work-heading shell" data-reveal>
          <h2 id="work-title">Selected <em>work</em></h2>
          <a className="button button-glass" href={github} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" /> GitHub</a>
        </div>
        <ProjectIndex />

        <div className="project-list shell">
          <article id={bharatDocs.id} className="case-study project-card" data-project aria-labelledby="case-title">
            <div className="case-intro" data-reveal>
              <div>
                <p className="eyebrow">Featured case study</p>
                <h3 id="case-title">BharatDocs</h3>
                <p className="section-copy">I shipped an offline Windows app for distributors that translates selected invoice fields from English to Hindi while keeping the original layout</p>
              </div>
              <div className="case-facts">
                <strong>10 <span>pages/sec</span></strong>
                <span>FastAPI · Local OCR · Transliteration</span>
              </div>
            </div>
            <div className="case-walkthrough">
              <div className="case-frame">
                <InvoiceArt />
                <ol className="case-steps" aria-label="How BharatDocs processes a PDF">
                  {pipeline.map(({ icon: Icon, title, description }, index) => (
                    <li className="case-step" data-step={index} key={title}>
                      <h4><Icon aria-hidden="true" size={19} /> {title}</h4>
                      <p>{description}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <ProjectImage {...bharatDocs} />
            <div className="project-actions">
              <a className="button button-glass" href="https://bharatdocs-lyart.vercel.app/" target="_blank" rel="noreferrer">Open web app</a>
              <a className="text-link" href={github + '/BharatDocs'} target="_blank" rel="noreferrer"><Github aria-hidden="true" size={16} /> View code</a>
            </div>
          </article>

          {projects.map((project, index) => (
            <article id={project.id} className={index % 2 ? 'project-card project-story project-story-reverse' : 'project-card project-story'} key={project.repo} data-project aria-label={project.title}>
              <ProjectImage id={project.id} image={project.image} alt={project.alt} />
              <div className="project-copy" data-reveal>
                <p className="eyebrow">{project.type}</p>
                <h3>{project.title}</h3>
                <p className="section-copy">{project.description}</p>
                <p className="project-stack">{project.stack}</p>
                <div className="project-actions">
                  {'demo' in project && <a className="button button-glass" href={project.demo.href} target="_blank" rel="noreferrer">{project.demo.label}</a>}
                  <a className="text-link" href={github + '/' + project.repo} target="_blank" rel="noreferrer" aria-label={`View ${project.title} source on GitHub`}>
                    <Github aria-hidden="true" size={16} /> View code
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="experience" className="experience shell" aria-labelledby="experience-title">
        <div className="section-heading" data-reveal><h2 id="experience-title">Experience</h2></div>
        <article className="experience-feature" aria-labelledby="learningbix">
          <header data-reveal>
            <p className="eyebrow">April–July 2026 · Hybrid</p>
            <h3 id="learningbix">LearningBIX</h3>
            <p>Artificial Intelligence Intern</p>
          </header>
          <ul className="experience-list">
            {experience.map(({ title, description }) => <li key={title} data-reveal><h4>{title}</h4><p>{description}</p></li>)}
          </ul>
        </article>
      </section>

      <section id="about" className="about shell" aria-labelledby="about-title">
        <div className="about-copy" data-reveal>
          <div className="section-heading"><h2 id="about-title">About <em>me</em></h2></div>
          <p className="section-copy">I’m a final-year Electronics and Communication Engineering student at LNMIIT</p>
          <p className="section-copy">I enjoy taking an idea from the first question or dataset through to a tool someone can use</p>
          <div className="about-skills" aria-labelledby="skills-title">
            <h3 id="skills-title">Skills</h3>
            <ul aria-label="Skills">
              {disciplines.map((name) => <li key={name}>{name}</li>)}
            </ul>
          </div>
          <ul className="milestones" aria-label="Achievements">
            <li><strong>AMD Slingshot</strong><span>Regional finalist · Top 100 teams nationally</span></li>
            <li><strong>NIT Delhi Hackathon</strong><span>Finalist · Top 65 of 400+ submissions</span></li>
            <li><a href="https://leetcode.com/u/khemanimitul/" target="_blank" rel="noreferrer"><strong>LeetCode Knight</strong></a><span>500+ DSA problems solved</span></li>
          </ul>
        </div>
        <figure className="about-photo" data-reveal>
          <Image src="/mitulkhemani.png" alt="Original portrait of Mitul Khemani" fill sizes="(max-width: 720px) 90vw, 430px" />
        </figure>
      </section>

      <section id="contact" className="contact shell" aria-labelledby="contact-title">
        <div className="contact-layout" data-reveal>
          <div className="section-heading">
            <h2 id="contact-title">Let’s <em>connect</em></h2>
            <p className="section-copy">I’m open to internships, graduate roles and projects across data science and AI</p>
          </div>
          <div className="contact-links">
            <div className="project-actions" id="resume">
              <a href={email} className="button button-solid"><Mail aria-hidden="true" size={16} /> Email me</a>
              <ResumeLink className="button button-glass" />
            </div>
            <SocialLinks />
          </div>
        </div>
      </section>
    </>
  )
}
