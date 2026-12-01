export const summary =
  "Fullstack developer with 4+ years building and shipping web, mobile, and backend products end to end with TypeScript, React, Next.js, React Native, Node.js, and NestJS. I own products from database design and APIs to deployment and app store releases, and I build AI-powered features and LLM automation. I work daily with Claude Code, have led a development team, and adapt quickly to new stacks and domains.";

export const experiences = [
  {
    company: "Diptravel",
    position: "Fullstack Developer (Freelance)",
    date: "Feb 2024 - Present",
    current: true,
    bullets: [
      "Sole developer of a B2B travel booking platform (frontend, backend, database, auth, AWS, deployment) built with React, Next.js, NestJS, and GraphQL; now at 10 active agents and ~100 bookings per month.",
      "Designed and built a quote generator from scratch, cutting quote creation from 30-60 minutes to about 5 minutes.",
      "Integrated 2 hotel provider APIs behind one NestJS layer that normalizes their data into a common format.",
      "Made booking reliable: agents still see results when one provider is down, and before checkout the price and room are re-confirmed and held for 15 minutes, preventing outdated prices and double bookings.",
      "Migrated provider data into our database for faster search: a hotel dataset from a provider's TSV file (search by name) and an autocomplete of hotels, ports, train stations, and airports.",
      "Own CI/CD deployment of all three apps on Render and consolidated services to cut monthly hosting costs.",
    ],
    stack: ["React", "Next.js", "NestJS", "GraphQL", "AWS S3", "Render"],
  },
  {
    company: "Zelity",
    position: "Fullstack Developer",
    date: "Feb 2025 - Nov 2026",
    bullets: [
      "Nocta (AI workspace for LatAm SMEs): designed and built Flows, an n8n-style automation engine, end to end with NestJS, GraphQL, Prisma/PostgreSQL, and BullMQ/Redis workers: event, schedule, and webhook triggers, retries with failure branches, human approvals, and runs that resume after restarts.",
      "Built LLM features in Nocta: users describe a workflow in plain language and the AI generates or edits it, previewing changes before applying them; an AI step summarizes, classifies, and extracts data with prompt-injection safeguards.",
      "Integrated 49 services (Gmail, Slack, HubSpot, Stripe, Shopify, WhatsApp, and more) with encrypted OAuth and SSRF protection; built a visual node editor, Playwright/Vitest suites, and the macOS desktop app (Rust native audio recorder, code signing).",
      "Built an AI-powered growth platform for Instagram businesses (recommendations, AI-generated captions) and a generator of fully branded e-commerce sites from a merchant's Instagram data.",
      "Fixed a critical Medusa defect in under 4 days, after the team was blocked a week, with a multi-agent Claude Code workflow.",
      "Owned the Android and iOS release pipeline: building, signing, and publishing to Google Play and the App Store.",
      "Client OptimalTech (Database Developer, May 2025 - Nov 2026): stored procedures, schema design, benchmarking, and an ETL pipeline with structured logs.",
    ],
    stack: [
      "NestJS",
      "GraphQL",
      "Prisma",
      "PostgreSQL",
      "BullMQ",
      "Redis",
      "React Native",
      "Rust",
      "Playwright",
      "Vitest",
    ],
  },
  {
    company: "Inner Consulting",
    position: "Front-end Developer",
    date: "Jul 2024 - Jul 2025",
    bullets: [
      "Developed a Next.js + TypeScript app for Panama's national social security fund (Caja de Seguro Social).",
      "Built configurable custom components from scratch, reducing third-party dependencies and improving security.",
    ],
    stack: ["Next.js", "TypeScript"],
  },
  {
    company: "AlleyCorp Sur",
    position: "Front-end Developer",
    date: "Jun 2024 - Feb 2025",
    bullets: [
      "Built a React + TypeScript creator platform with revenue analytics and shipped Stripe payments to production.",
      "Built an iOS dating app in React Native; translated detailed Figma designs into pixel-perfect code.",
    ],
    stack: ["React", "TypeScript", "React Native", "Stripe"],
  },
  {
    company: "WiCup",
    position: "Front-end Developer",
    date: "May 2024 - Dec 2024",
    bullets: [
      "Built an Angular 14+ tournament platform with real-time match tracking and live scores.",
    ],
    stack: ["Angular"],
  },
  {
    company: "Dissau",
    position: "Fullstack Developer",
    date: "Aug 2023 - Jul 2024",
    bullets: [
      "Built a React web app, React Native mobile app, C#/.NET REST APIs, and PostgreSQL database letting Colombian universities store student data and third parties verify academic achievements.",
      "Led a 4-person team as the owner's single point of contact, assigning work by strengths and running weekly reviews; delivered all committed scope plus extra improvements.",
      "Proposed dynamic, auto-refreshing QR codes for students' virtual access cards, preventing screenshot impersonation and class attendance fraud.",
    ],
    stack: ["React", "React Native", "C#/.NET", "PostgreSQL"],
  },
  {
    company: "Universidad ICESI",
    position: "Backend Developer",
    date: "Jan 2022 - Jun 2022",
    bullets: [
      "Built Spring Boot microservices for student retention monitoring with 85%+ test coverage (JUnit, Mockito) in Scrum sprints.",
    ],
    stack: ["Spring Boot", "Java", "JUnit", "Mockito"],
  },
  {
    company: "Self-employed",
    position: "Programming Instructor (Freelance)",
    date: "Nov 2021 - Nov 2023",
    bullets: [
      "Taught object-oriented programming and software development fundamentals in JavaScript and TypeScript.",
    ],
    stack: ["JavaScript", "TypeScript"],
  },
];

export const projects = [
  {
    name: "SQL Visualizer",
    description:
      "Parses SQL/T-SQL scripts (stored procedures, triggers, transactions) and renders them as interactive flow diagrams, surfacing parameters, control flow, and error handling at a glance.",
    image: "sql-visualizer",
    demo: "https://samsattas.github.io/sql-visualizer/",
    repo: "https://github.com/samsattas/sql-visualizer",
    tags: ["React", "TypeScript", "SQL Parsing"],
  },
  {
    name: "Charakas",
    description:
      "Party-game web app with three modes (Mimicas, Charadas, Encadenados) for playing charades-style games with friends directly in the browser, no install required.",
    image: "charakas",
    demo: "https://samsattas.github.io/charakas/",
    repo: "https://github.com/samsattas/charakas",
    tags: ["React", "Game UI"],
  },
  {
    name: "UML Class Designer",
    description:
      "Drag-and-drop UML class diagram editor: add classes, attributes, and methods, define associations, and export or generate code directly from the canvas.",
    image: "uml-class-designer",
    demo: "https://samsattas.github.io/uml-class-designer/",
    repo: "https://github.com/samsattas/uml-class-designer",
    tags: ["React", "Canvas", "Code Generation"],
  },
];

export const apps = [
  {
    name: "Diptravel Agents Portal",
    short: "Diptravel",
    context: "Diptravel",
    description:
      "B2B travel booking platform for agents, which I build and run as the sole developer. It now serves 10 active agents and ~100 bookings per month.",
    image: "diptravel-agents",
    link: "https://agents.diptravel.com/",
  },
  {
    name: "Nocta AI",
    short: "Nocta",
    context: "Zelity",
    description:
      "AI workspace for LatAm SMEs. I designed and built Flows, its n8n-style automation engine, plus the natural-language workflow generation and 49 service integrations.",
    image: "nocta",
    link: "https://www.nocta.ai/",
  },
  {
    name: "Laila: First Date App",
    short: "Laila",
    context: "AlleyCorp Sur",
    description:
      "iOS dating app built in React Native where users share a planned date instead of swiping. Others apply, and the host picks who joins. Live on the App Store.",
    image: "laila",
    link: "https://apps.apple.com/co/app/laila-first-date-app/id6670228423",
  },
  {
    name: "Teachly AI",
    short: "Teachly AI",
    context: "AlleyCorp Sur",
    description:
      "Creator operating system with funnels, courses, and storefronts to build, launch, and scale a creator business from a single platform.",
    image: "teachly",
    link: "https://www.teachly.ai/",
  },
  {
    name: "DigiSignCol",
    short: "DigiSignCol",
    context: "Dissau",
    description:
      "Platform that turns verified academic achievements into professional identity and employability data for higher-education institutions in Colombia.",
    image: "digisigncol",
    link: "https://digisigncol.com/",
  },
  {
    name: "EMCALI",
    short: "EMCALI",
    context: "Zelity",
    description:
      "Official digital platform for EMCALI, Cali's public energy, water, and telecom utility, serving account management and bill payment for the city.",
    image: "emcali",
    link: "https://www.emcali.com.co/",
  },
];

export const skillGroups = [
  {
    title: "Frontend & Mobile",
    items: [
      "React",
      "Next.js",
      "Angular",
      "TypeScript",
      "Tailwind CSS",
      "Zustand",
      "React Native",
      "App Store & Google Play releases",
      "Figma-to-code",
    ],
  },
  {
    title: "Backend & APIs",
    items: [
      "Node.js",
      "NestJS",
      "GraphQL (Apollo)",
      "REST",
      "C#/.NET",
      "Java / Spring Boot",
      "Booking provider APIs",
      "Stripe",
      "Google Maps",
    ],
  },
  {
    title: "AI & Agentic Development",
    highlight: true,
    items: [
      "LLM features in production",
      "Natural-language workflow generation",
      "AI classify / extract steps",
      "AI recommendations",
      "Claude Code (daily)",
      "Multi-agent workflows",
    ],
  },
  {
    title: "Data & DevOps",
    items: [
      "PostgreSQL",
      "Prisma",
      "Redis",
      "BullMQ",
      "Stored procedures",
      "ETL",
      "Docker",
      "CI/CD",
      "GitHub Actions",
      "AWS S3",
      "Render",
      "Playwright",
      "Vitest",
    ],
  },
  {
    title: "Leadership & Delivery",
    items: [
      "Led a 4-person team",
      "Sole developer of a production platform",
      "Agile Scrum",
    ],
  },
];

export const softSkills = [
  "Creativity",
  "Analytical thinking",
  "Adaptability",
  "Resourcefulness",
  "Teamwork",
  "Critical thinking",
];

export const languages = ["Spanish: Native", "English: C1"];

export const interests = ["Origami", "Specialty coffee", "Recreational coding"];

export const education = [
  {
    title: "B.S. in Software Engineering",
    institution: "ICESI University",
    short: "ICESI University",
    location: "Cali, Colombia",
    date: "Jun 2018 - Jun 2023",
    note: "Dean's List, Semesters I, V, VI, and VIII",
  },
  {
    title: "React - The Complete Guide (incl. Next.js, Redux)",
    institution: "Udemy, Maximilian Schwarzmüller",
    short: "Udemy",
    location: "Online",
    date: "Feb 2026",
    note: "71.5 hours",
  },
  {
    title: "Study Abroad",
    institution: "Stratford High School",
    short: "Stratford High School",
    location: "Goose Creek, SC, United States",
    date: "Aug 2017 - Jun 2018",
  },
];
