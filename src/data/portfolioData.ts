export interface PersonalInfo {
  name: string;
  handle: string;
  title: string;
  eyebrow: string;
  yearsOfExperience: string;
  yearsLabel: string;
  focus: string;
  headlinePrefix: string;
  headlineAccent1: string;
  headlineMiddle: string;
  headlineAccent2: string;
  location: string;
  timeZone: string;
  bio: string;
  aboutHeadline: string;
  aboutText: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  github: string;
  githubHandle: string;
  linkedin: string;
  twitter: string;
  instagram: string;
}

export interface ProjectItem {
  id: string;
  folderSlug: string;
  title: string;
  year: string;
  category: '0 → 1' | 'RESEARCH' | 'GROWTH';
  tagline: string;
  description: string;
  highlights: string[];
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  awardBadge?: string;
  imageUrl: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issueDate: string;
  badge: 'CERTIFICATION' | 'COURSE' | 'CERTIFICATE' | 'BOOTCAMP';
  imageUrl: string;
  issuer: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  date: string;
  readTime: string;
  category: string;
  summary: string;
  link: string;
}

export interface TechnologyItem {
  name: string;
  badge: string;
  color: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  points: string[];
}

export interface AccomplishmentItem {
  title: string;
  description: string;
}

export interface ResumeData {
  summary: string;
  cvUrl: string;
  cvFilename: string;
  experience: ExperienceItem[];
  accomplishments: AccomplishmentItem[];
}

export interface SkillCategoryItem {
  id: 'frontend' | 'backend' | 'infrastructure';
  title: string;
  shortLabel: string;
  color: string;
  bgColor: string;
  borderColor: string;
  skills: string[];
}

export const PORTFOLIO_DATA: {
  personal: PersonalInfo;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  articles: ArticleItem[];
  technologies: TechnologyItem[];
  skillCategories: SkillCategoryItem[];
  resume: ResumeData;
} = {
  personal: {
    name: "Hiram Karomo",
    handle: "hiram",
    title: "Software Engineer · Full Stack & Systems Developer",
    eyebrow: "SOFTWARE ENGINEER · NAIROBI, KENYA",
    yearsOfExperience: "3+ years",
    yearsLabel: "3+ Years of experience",
    focus: "Go, systems programming, database internals, system & app development, automations",
    headlinePrefix: "I turn ideas into ",
    headlineAccent1: "clear custom direction",
    headlineMiddle: " & ship with cross-functional teams software that ",
    headlineAccent2: "scales.",
    location: "Nairobi, Kenya",
    timeZone: "Africa/Nairobi",
    bio: "Full stack engineer who ships fast and digs deep into systems. Specializing in modern web applications, AI integration, and sleek interactive frontends.",
    aboutHeadline: "High-Converting Websites, Mobile Apps & Digital Growth",
    aboutText: "I'm Hiram Karomo — Full Stack & Systems Engineer and Founder of Ascendancy Solutions. We engineer high-converting custom websites, powerful cross-platform mobile apps, bespoke visual branding, and AI-driven workflow automations that transform ideas into scalable revenue.",
    phoneDisplay: "+254 715 641 618",
    phoneHref: "+254715641618",
    whatsappNumber: "254715641618",
    whatsappMessage: "Hello Hiram, From your portfolio, Let's talk business",
    email: "hiramkaromo139@gmail.com",
    github: "https://github.com/hiramka",
    githubHandle: "github.com/hiramka",
    linkedin: "https://linkedin.com/in/hiramkaromo",
    twitter: "https://x.com/hiramkaromo",
    instagram: "https://www.instagram.com/ascendancysolutions/",
  },

  projects: [
    {
      id: 'sportsman',
      folderSlug: 'sportsman-ke/',
      title: 'Sportsman.ke',
      year: '2025',
      category: '0 → 1',
      tagline: 'Full-Stack Sports E-Commerce & Logistics Platform',
      description: 'Developed a full-stack monorepo sports e-commerce application featuring a React frontend and NestJS backend. Built a Safaricom Daraja M-Pesa STK Push payment pipeline, a role-based access control (RBAC) portal for Admins, Warehouse Staff, and Delivery Agents, automated PDF receipt generation, and real-time order fulfillment tracking from warehouse packing to courier delivery.',
      highlights: [
        'Safaricom Daraja M-Pesa STK Push automated payment pipeline',
        'Multi-role RBAC portal for Admins, Warehouse Staff & Couriers',
        'Real-time order fulfillment tracking & automated PDF receipt generator',
      ],
      techStack: ['React 19', 'Vite', 'Tailwind CSS', 'NestJS', 'TypeScript', 'TypeORM', 'PostgreSQL', 'M-Pesa API'],
      githubUrl: 'https://github.com/hiramka/sportsman',
      liveUrl: 'https://sportsman.ke/',
      imageUrl: '/images/cs/covers/sportsman-cover.png',
    },
    {
      id: 'citycare',
      folderSlug: 'citycare-pos/',
      title: 'CityCare Hospital POS & Outpatient Billing System',
      year: '2025',
      category: 'RESEARCH',
      tagline: 'Enterprise Healthcare POS & Outpatient Management',
      description: 'A full-stack, enterprise-grade healthcare POS and outpatient management system tailored for Kenyan medical centers. Features FEFO (First Expiry, First Out) inventory management, automated stock movement reconciliation, multi-role RBAC (Doctor, Pharmacist, Cashier, Receptionist), M-Pesa/Cash payment processing, and real-time audit logging.',
      highlights: [
        'FEFO (First Expiry, First Out) pharmacy inventory & stock reconciliation',
        'Multi-role RBAC (Doctor, Pharmacist, Cashier, Receptionist)',
        'M-Pesa & Cash payment processing with real-time audit logging',
      ],
      techStack: ['Python', 'Flask', 'React', 'Vite', 'PostgreSQL', 'MySQL', 'Flask-SQLAlchemy', 'Alembic', 'JWT Auth', 'Docker'],
      githubUrl: 'https://github.com/hiramka/citycare-pos',
      imageUrl: '/images/cs/covers/citycare-cover.png',
    },
    {
      id: 'ascendancy-agency',
      folderSlug: 'ascendancy-solutions/',
      title: 'Ascendancy Solutions Digital Agency App',
      year: '2025',
      category: 'GROWTH',
      tagline: 'High-Converting Digital Agency & Case Study Engine',
      description: 'A high-converting, ultra-fast digital agency portfolio web application built with React 19 and Vite. Features modern glassmorphic design, hardware-accelerated animations, interactive case study popups, live lead capture integration, and production-grade SEO optimizations.',
      highlights: [
        'Hardware-accelerated animations & glassmorphic UI design system',
        'Interactive case study popups & live lead capture integration',
        'Production-grade SEO optimizations & high-converting funnel layout',
      ],
      techStack: ['React 19', 'Vite', 'Tailwind CSS', 'Framer Motion', 'TypeScript', 'Node.js', 'Vercel'],
      githubUrl: 'https://github.com/hiramka/ascendancy-solutions',
      liveUrl: 'https://ascendancy-solutions.app/',
      imageUrl: '/images/cs/covers/ascendancy-cover.png',
    },
    {
      id: 'pastlens',
      folderSlug: 'pastlens-v2.0/',
      title: 'PastLens AI Digital Museum',
      year: '2025',
      category: '0 → 1',
      tagline: 'Building an AI-powered digital museum, 1st Runner-Up at KeMU',
      description: 'An interactive digital museum experience bringing African heritage and historical artifacts to life using generative AI contextualization and smooth WebGL renderings.',
      highlights: [
        'AI-generated historical/cultural context per artifact (Google Gemini API)',
        'Contribution flow for uploading and cataloguing artifacts',
        'Smooth-scroll, animated UI (Lenis + Framer Motion + WebGL via OGL)',
      ],
      techStack: [
        'React', 'Vite', 'TypeScript', 'Tailwind CSS', 'Framer Motion',
        'Lenis', 'OGL (WebGL)', 'Express', 'MongoDB', 'Google Gemini API', 'Redis',
      ],
      githubUrl: 'https://github.com/Past-Lens/past_lens',
      liveUrl: 'https://pastlens.vercel.app/',
      awardBadge: '🏆 1st Runner-Up @ KeMU',
      imageUrl: '/images/cs/covers/pastlens-cover.png',
    },
  ],

  certifications: [
    {
      id: 'cisco-ethical-hacker',
      title: 'Ethical Hacker',
      issueDate: 'Issued 02 Dec 2025',
      badge: 'CERTIFICATION',
      imageUrl: '/images/education/cisco-ethical-hacker.png',
      issuer: 'Cisco Networking Academy',
    },
    {
      id: 'cisco-networking-essentials',
      title: 'Networking Essentials',
      issueDate: 'Issued 23 Apr 2024',
      badge: 'CERTIFICATION',
      imageUrl: '/images/education/cisco-networking-essentials.png',
      issuer: 'Cisco Networking Academy',
    },
    {
      id: 'cisco-cpp-essentials',
      title: 'Partner: CPA - Programming Essentials in C++',
      issueDate: 'Issued 23 Nov 2023',
      badge: 'CERTIFICATION',
      imageUrl: '/images/education/cisco-cpp-essentials.png',
      issuer: 'Cisco Networking Academy',
    },
  ],

  articles: [
    {
      id: 'art-1',
      title: 'Everyday Git — A Beginner\'s Complete Guide',
      date: 'Mar 2025',
      readTime: '5 min read',
      category: 'DEVOPS',
      summary: 'Essential Git workflow patterns, branching strategies, and interactive rebase tips for software engineers.',
      link: 'https://dev.to/waithaka_dev',
    },
    {
      id: 'art-2',
      title: 'React Performance Optimization Techniques ⚡',
      date: 'Feb 2025',
      readTime: '7 min read',
      category: 'REACT',
      summary: 'How to diagnose component re-renders, leverage memoization, virtualize large lists, and optimize WebGL shaders.',
      link: 'https://medium.com/@waithakaoffices/react-performance-optimization-techniques-3e57b944aa4b',
    },
    {
      id: 'art-3',
      title: 'TypeScript Best Practices for Production Code 🛡️',
      date: 'Jan 2025',
      readTime: '6 min read',
      category: 'DEVELOPMENT',
      summary: 'Strict type patterns, utility types, and schema validation with Zod to eliminate runtime bugs.',
      link: 'https://medium.com/@waithakaoffices/typescript-best-practices-for-production-code-%EF%B8%8F-920c7838bfa8',
    },
  ],

  technologies: [
    { name: 'JAVASCRIPT', color: 'text-yellow-400', badge: 'JS' },
    { name: 'NEXT.JS', color: 'text-white', badge: 'N' },
    { name: 'PYTHON', color: 'text-blue-400', badge: '🐍' },
    { name: 'NODE.JS', color: 'text-emerald-500', badge: '⬢' },
    { name: 'TYPESCRIPT', color: 'text-blue-500', badge: 'TS' },
    { name: 'GOLANG', color: 'text-cyan-400', badge: 'Go' },
    { name: 'MYSQL', color: 'text-blue-400', badge: '🐬' },
    { name: 'DJANGO', color: 'text-emerald-600', badge: 'dj' },
    { name: 'TAILWIND', color: 'text-sky-400', badge: '≈' },
    { name: 'PRISMA', color: 'text-[#5a67d8]', badge: '◬' },
    { name: 'POSTGRES', color: 'text-blue-400', badge: '🐘' },
    { name: 'MONGODB', color: 'text-emerald-400', badge: '🍃' },
    { name: 'GIT', color: 'text-orange-500', badge: '⌥' },
    { name: 'TENSORFLOW', color: 'text-orange-400', badge: '⚙' },
    { name: 'HTML5', color: 'text-orange-600', badge: '5' },
    { name: 'LARAVEL', color: 'text-red-500', badge: 'L' },
    { name: 'GITHUB', color: 'text-slate-200', badge: '🐙' },
    { name: 'PHP', color: 'text-indigo-400', badge: 'ele' },
    { name: 'REACT', color: 'text-cyan-400', badge: '⚛' },
    { name: 'C++', color: 'text-blue-500', badge: 'C++' },
  ],

  skillCategories: [
    {
      id: 'frontend',
      title: 'Frontend & UI Engineering',
      shortLabel: 'Frontend',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'WebGL', 'Zustand', 'HTML5/CSS3', 'Responsive Design', 'PWA'],
    },
    {
      id: 'backend',
      title: 'Backend & AI Systems',
      shortLabel: 'Backend & AI',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      skills: ['Node.js', 'Express', 'NestJS', 'Python', 'Flask', 'FastAPI', 'Google Gemini API', 'RESTful APIs', 'WebSockets', 'JWT Auth'],
    },
    {
      id: 'infrastructure',
      title: 'Databases & Infrastructure',
      shortLabel: 'Databases & Infra',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/30',
      skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Prisma ORM', 'TypeORM', 'Redis', 'Docker', 'Vercel', 'Git & GitHub', 'Linux / Bash'],
    },
  ],

  resume: {
    summary:
      'IT professional with practical experience in ICT support, network operations and software engineering, with hands-on exposure gained at Kenya Pipeline Company and in software development environments. Skilled in application support and maintenance, Microsoft 365 administration, database support, network troubleshooting, and cybersecurity monitoring fundamentals.',
    cvUrl: '/Hiram_Karomo_CV.pdf',
    cvFilename: 'Hiram_Karomo_CV.pdf',
    experience: [
      {
        role: 'Network Support & ICT Operations (Attaché)',
        company: 'Kenya Pipeline Company (KPC), Nakuru Station',
        period: 'Attaché',
        points: [
          'Provided first-line network support and troubleshooting for the ICT department, contributing to a 3-month uninterrupted uptime record across critical pipeline operations systems.',
          'Diagnosed and resolved over 15 LAN/WAN connectivity incidents, applying TCP/IP, DNS, DHCP, and IP addressing knowledge in a live enterprise environment.',
          "Assisted in the configuration and maintenance of routers, switches, and network devices across KPC's Nakuru station infrastructure.",
          'Supported real-time network performance monitoring, identifying and escalating faults to reduce average fault resolution time within the ICT team.',
        ],
      },
      {
        role: 'Project Manager',
        company: 'KEMU Students Research Center, Meru, Kenya',
        period: 'Academic Period',
        points: [
          'Led a team of 4 students, coordinating activities and delivering 3 academic projects on time within a 7-month period.',
          'Managed end-to-end documentation and task delegation, improving team output consistency across concurrent projects.',
          'Successfully incubated 2 student-led projects from ideation through to full maturity and stakeholder presentation.',
        ],
      },
      {
        role: 'Lead Full Stack Engineer & Founder',
        company: 'Ascendancy Solutions, Nairobi, Kenya',
        period: '2024 — Present',
        points: [
          'Architecting production React 19 & NestJS web applications, Safaricom Daraja M-Pesa STK Push pipelines, and RESTful microservices.',
          'Delivering healthcare POS systems, sports logistics portals, and high-converting enterprise digital applications.',
        ],
      },
    ],
    accomplishments: [
      {
        title: '🏆 1st Runner-Up @ National AI Hackathon',
        description: 'Built PastLens — AI digital museum & cultural heritage archiving platform with WebGL artifacts & Gemini AI.',
      },
      {
        title: '🛡️ Cisco Certified Security & Network Specialist',
        description: 'Completed Cisco Ethical Hacker, Cisco Networking Essentials, and Cisco CPA Programming in C++ certifications.',
      },
      {
        title: '🚀 Founder & Lead Developer @ Ascendancy Solutions',
        description: 'Building enterprise full-stack healthcare POS, e-commerce monorepos, and speech AI integrations for clients.',
      },
    ],
  },
};
