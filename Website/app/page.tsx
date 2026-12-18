import Image from 'next/image'
import { ArrowDownRight, ArrowUpRight, ChevronDown, Github, Linkedin, Mail } from 'lucide-react'
import { PageMotion } from './page-motion'
import { DocumentDemo } from './portfolio-interactions'
import { NeuralNetwork } from './neural-network'
import { projects } from './project-data'

const github = 'https://github.com/mitulkhemani2005'
const linkedin = 'https://www.linkedin.com/in/mitul-khemani/'
const email = 'mailto:khemanimitul@gmail.com'

const disciplines = [
  'AI engineering',
  'Agentic AI',
  'Generative AI',
  'Data science',
  'Data analysis',
  'NLP',
  'Computer vision',
]

const experience = [
  {
    title: 'AI Avatar Learning Platform',
    description:
      'Designed, developed and deployed an AI avatar learning platform, building and testing REST APIs and resolving integration issues across conversational AI, tutoring and voice interaction.',
  },
  {
    title: 'Indian-accented voice synthesis',
    description:
      'Fine-tuned and deployed the F5-TTS voice model for natural Indian-accented speech, integrating it into the AI tutoring system for localized, human-like voice interactions.',
  },
  {
    title: 'Multimodal RAG for NCERT',
    description:
      'Built a multimodal retrieval-augmented generation system for NCERT textbooks, retrieving relevant text and images to ground responses and reduce hallucinations.',
  },
  {
    title: 'Smart Question Paper Generator',
    description:
      'Developed an LLM-powered generator for customized question papers with appropriate structure and study-material context, while optimizing the backend and system reliability.',
  },
]

function ResourceLink({
  href,
  children,
  label,
}: {
  href: string
  children: React.ReactNode
  label?: string
}) {
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer" aria-label={label}>
      <span>{children}</span>
      <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
    </a>
  )
}

function ProjectIndex() {
  return (
    <nav className="project-index" aria-label="Project index">
      {projects.map((project) => (
        <a href={`#${project.id}`} key={project.id} data-project-link={project.id}>
          {project.indexLabel}
        </a>
      ))}
    </nav>
  )
}

function ProjectCaseStudy({
  project,
  index,
}: {
  project: (typeof projects)[number]
  index: number
}) {
  return (
    <article
      id={project.id}
      className="project-case"
      data-project
      aria-labelledby={`${project.id}-name`}
      data-reveal
    >
      <details className="project-disclosure" data-project-details>
        <summary className={`project-summary${index % 2 ? ' project-summary-reverse' : ''}`}>
          <span className="project-summary-media">
            <Image
              src={project.image}
              alt={project.alt}
              width={1440}
              height={project.id === 'bharatdocs' ? 822 : 810}
              sizes="(max-width: 739px) 90vw, (max-width: 1440px) 56vw, 800px"
            />
          </span>
          <span className="project-summary-copy">
            <span className="project-category">{project.type}</span>
            <span className="project-name" id={`${project.id}-name`}>
              {project.title}
            </span>
            <span className="project-tagline">{project.tagline}</span>
            <span className="project-summary-action">
              <span className="case-open-label">View case study</span>
              <span className="case-close-label">Close case study</span>
              <ChevronDown size={17} strokeWidth={1.6} aria-hidden="true" />
            </span>
          </span>
        </summary>
        <div className="project-detail">
          <div className="project-overview">
            <h3>What I built</h3>
            <div>
              <p className="section-copy">{project.description}</p>
              {project.id === 'bharatdocs' && (
                <div className="case-facts">
                  <strong>
                    10 <span>pages/sec</span>
                  </strong>
                </div>
              )}
              <p className="project-stack">{project.stack}</p>
              <div className="project-actions">
                {'demo' in project && (
                  <ResourceLink href={project.demo.href}>{project.demo.label}</ResourceLink>
                )}
                <ResourceLink
                  href={`${github}/${project.repo}`}
                  label={`View code for ${project.title} on GitHub`}
                >
                  View code
                </ResourceLink>
              </div>
            </div>
          </div>
          <div className="project-implementation">
            <h3>How it works</h3>
            <ol
              className="implementation-flow"
              aria-label={`${project.title} implementation workflow`}
            >
              {project.steps.map((step, stepIndex) => (
                <li key={step.title}>
                  <span className="implementation-number" aria-hidden="true">
                    {String(stepIndex + 1).padStart(2, '0')}
                  </span>
                  <h4>{step.title}</h4>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
          {project.id === 'bharatdocs' && <DocumentDemo />}
        </div>
      </details>
    </article>
  )
}

function SocialLinks() {
  return (
    <div className="social-links">
      <ResourceLink href={github}>
        <Github size={17} strokeWidth={1.6} aria-hidden="true" /> GitHub
      </ResourceLink>
      <ResourceLink href={linkedin}>
        <Linkedin size={17} strokeWidth={1.6} aria-hidden="true" /> LinkedIn
      </ResourceLink>
      <a className="text-link" href={email}>
        <span>
          <Mail size={17} strokeWidth={1.6} aria-hidden="true" /> Email
        </span>
        <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
      </a>
    </div>
  )
}

export default function Portfolio() {
  return (
    <>
      <PageMotion />
      <section id="home" className="hero shell" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">
            <span>Mitul</span> <em>Khemani</em>
          </h1>
          <p className="hero-role">AI Engineer &amp; Data Scientist</p>
          <p className="hero-description">
            I build AI products for documents, commerce and learning, from the first dataset to
            deployment
          </p>
          <div className="hero-actions">
            <a className="text-link" href="#projects">
              <span>Explore selected work</span>
              <ArrowDownRight size={15} strokeWidth={1.6} aria-hidden="true" />
            </a>
            <a className="quiet-link" href="#contact">
              Get in touch
            </a>
          </div>
        </div>
        <NeuralNetwork />
      </section>

      <section id="projects" className="work shell" aria-labelledby="work-title">
        <div className="section-heading work-heading" data-reveal>
          <h2 id="work-title">Selected work</h2>
          <ResourceLink href={github}>GitHub</ResourceLink>
        </div>
        <ProjectIndex />
        <div className="project-list">
          {projects.map((project, index) => (
            <ProjectCaseStudy key={project.id} project={project} index={index} />
          ))}
        </div>
      </section>

      <section id="experience" className="experience shell" aria-labelledby="experience-title">
        <div className="section-heading" data-reveal>
          <h2 id="experience-title">Experience</h2>
        </div>
        <article className="experience-feature" aria-labelledby="learningbix" data-reveal>
          <header className="experience-intro">
            <p className="experience-date">April–July 2026 · Hybrid</p>
            <h3 id="learningbix">LearningBIX</h3>
            <p>Artificial Intelligence Intern</p>
          </header>
          <ul className="experience-list">
            {experience.map(({ title, description }) => (
              <li key={title}>
                <h4>{title}</h4>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section id="about" className="about shell" aria-labelledby="about-title">
        <div className="section-heading" data-reveal>
          <h2 id="about-title">About me</h2>
        </div>
        <div className="about-layout" data-reveal>
          <div className="about-copy">
            <p className="section-copy about-lead">
              I’m a final-year Electronics and Communication Engineering student at LNMIIT
            </p>
            <p className="section-copy">
              I enjoy taking an idea from the first question or dataset through to a tool someone
              can use
            </p>
            <div className="about-skills" aria-labelledby="skills-title">
              <h3 id="skills-title">Skills</h3>
              <ul aria-label="Skills">
                {disciplines.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
            <ul className="milestones" aria-label="Achievements">
              <li>
                <strong>AMD Slingshot</strong>
                <span>Regional finalist · Top 100 teams nationally</span>
              </li>
              <li>
                <strong>NIT Delhi Hackathon</strong>
                <span>Finalist · Top 65 of 400+ submissions</span>
              </li>
              <li>
                <ResourceLink href="https://leetcode.com/u/khemanimitul/">
                  LeetCode Knight
                </ResourceLink>
                <span>500+ DSA problems solved</span>
              </li>
            </ul>
          </div>
          <figure className="about-photo">
            <Image
              src="/mitulkhemani.webp"
              alt="Original portrait of Mitul Khemani"
              width={900}
              height={900}
              sizes="(max-width: 739px) 90vw, 38vw"
            />
          </figure>
        </div>
      </section>

      <section id="contact" className="contact shell" aria-labelledby="contact-title">
        <div className="contact-layout" data-reveal>
          <div className="contact-copy">
            <h2 id="contact-title">
              Let’s <em>connect.</em>
            </h2>
            <p>I’m open to internships, graduate roles and projects across data science and AI</p>
          </div>
          <div className="contact-links">
            <div id="resume" className="project-actions">
              <a href={email} className="text-link">
                <span>Email me</span>
                <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
              </a>
              <ResourceLink href="/resume.pdf">Résumé</ResourceLink>
            </div>
            <SocialLinks />
          </div>
        </div>
      </section>
    </>
  )
}
