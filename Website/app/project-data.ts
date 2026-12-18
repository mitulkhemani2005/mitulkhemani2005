export const projects = [
  {
    id: 'nova',
    title: 'Nova',
    indexLabel: 'Nova',
    type: 'Agentic commerce',
    tagline: 'AI-powered shopping and store operations',
    description:
      'I built a conversational shopping assistant with tools for search, carts, payments, tracking and refunds, plus seven specialist agents for store operations. The platform brings the customer storefront and owner-facing dashboard into one agentic commerce system.',
    stack: 'React / FastAPI / SQL / Ollama / Multi-agent systems',
    repo: 'AI-Growth-Commerce-Agentic-Store',
    image: '/projects/nova.webp',
    alt: 'Nova’s public storefront with its shopping assistant entry point',
    demo: { href: 'https://novaai.mitulkhemani.com/', label: 'View storefront' },
    steps: [
      {
        title: 'Storefront & owner dashboard',
        description:
          'A React frontend connects customer shopping and owner operations to a shared FastAPI backend.',
      },
      {
        title: 'Customer agent',
        description:
          'Nova interprets a conversation and uses five or more function-calling tools for product search, carts, payments, order tracking and refunds.',
      },
      {
        title: 'Seven specialist agents',
        description:
          'Independent Price, Inventory, Order, Refund, Dispatcher, Review/Feedback and CEO agents coordinate owner-side operations.',
      },
      {
        title: 'Persistent application state',
        description:
          'FastAPI services and SQL-backed data keep business state available to the agents and interfaces, while Ollama provides local model inference.',
      },
    ],
  },
  {
    id: 'origin',
    title: 'Origin: AI World',
    indexLabel: 'Origin',
    type: 'Generational simulation',
    tagline: 'A world that unfolds through autonomous decisions',
    description:
      'I built a simulated world where agents make survival and social decisions over generations, powered by FastAPI and rendered as an explorable 3D globe. The local playable prototype explores how separate AI minds interact with physical needs, resources, relationships and a changing environment.',
    stack: 'FastAPI / Ollama / Three.js / SQLite',
    repo: 'Origin-AI_World',
    image: '/projects/origin.webp',
    alt: 'Origin’s Three.js terrain and simulation interface',
    steps: [
      {
        title: 'Simulated world',
        description:
          'The backend advances time, weather, resources and biological needs in a generated world with distinct terrain and habitats.',
      },
      {
        title: 'Individual decisions',
        description:
          'Each agent receives its own observations, memories and feasible actions. A local Ollama model selects an intention.',
      },
      {
        title: 'World rules',
        description:
          'The simulation validates and resolves intentions against shared rules for movement, survival and social interactions. A recorded fallback handles unavailable or invalid model responses.',
      },
      {
        title: 'Interactive 3D globe',
        description:
          'SQLite stores world snapshots and state. The Three.js frontend renders the globe and lets a spectator inspect agents and their life records.',
      },
    ],
  },
  {
    id: 'ek-manch',
    title: 'Ek Manch',
    indexLabel: 'Ek Manch',
    type: 'AI event operating system',
    tagline: 'From event requirements to digital experiences',
    description:
      'I led the team and helped build the website builder and automated app pipeline, which turn event briefs into websites, native apps and promotional content. Ek Manch integrates the tools for an event organizer in one AI-powered system.',
    stack: 'FastAPI / Supabase / Agentic AI / React Native / Expo / AWS',
    repo: 'EkManch',
    image: '/projects/ek-manch.webp',
    alt: 'Ek Manch website builder dashboard from the project’s recorded demo',
    demo: {
      href: 'https://github.com/mitulkhemani2005/EkManch#-experience-the-ecosystem-in-action',
      label: 'Watch demos',
    },
    steps: [
      {
        title: 'Natural-language brief',
        description:
          'The organizer describes the event requirements, providing the starting context for the event system and AI builders.',
      },
      {
        title: 'Multi-agent web builder',
        description:
          'Specialized generation agents turn prompts into responsive event websites with an automated deployment workflow.',
      },
      {
        title: 'AI content studio',
        description:
          'Generative models produce posters and promotional videos that can be used in the event experience.',
      },
      {
        title: 'Mobile app forge',
        description:
          'Generated event configurations feed dynamic feature and navigation registries, then React Native, Expo, GitHub Actions and EAS build deployable mobile apps.',
      },
    ],
  },
  {
    id: 'bharatdocs',
    title: 'BharatDocs',
    indexLabel: 'BharatDocs',
    type: 'Document AI',
    tagline: 'English-to-Hindi PDF field translation',
    description:
      'I shipped an offline Windows app for distributors that translates selected invoice fields from English to Hindi while keeping the original layout. Its reusable configurations let users select the same fields on similar documents, including scanned PDFs.',
    stack: 'FastAPI / Local OCR / IndicXlit / Transliteration',
    repo: 'BharatDocs',
    image: '/projects/bharatdocs.webp',
    alt: 'BharatDocs interface for uploading and reviewing PDFs before Hindi conversion',
    demo: { href: 'https://bharatdocs.mitulkhemani.com/', label: 'Open web app' },
    steps: [
      {
        title: 'Reusable field layouts',
        description:
          'Users mark names, addresses or invoice fields as rectangular regions and save the layout for repeated documents.',
      },
      {
        title: 'Text extraction',
        description:
          'The backend uses the PDF text layer when available and falls back to local OCR for selected scanned regions.',
      },
      {
        title: 'Hindi conversion',
        description:
          'A glossary and IndicXlit transliterate the selected text on-device into readable Devanagari.',
      },
      {
        title: 'Preserve the document',
        description:
          'The output fits Hindi into the original field using the bundled Devanagari font, retaining the remaining layout, formatting and numbers.',
      },
    ],
  },
] as const
