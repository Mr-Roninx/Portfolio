// Single source of truth for all three designs. Every fact comes from Sanjay_N_Resume.pdf.

export const person = {
  name: "Sanjay N",
  role: "AI Engineer",
  email: "nsanjay4246@gmail.com",
  linkedin: "https://linkedin.com/in/sanjayn4246",
  github: "https://github.com/Mr-Roninx",
  resume: "/Sanjay_N_Resume.pdf",
};

export type ProjectId = "skinnet" | "ctrl" | "odoox" | "esc";

export type Project = {
  id: ProjectId;
  name: string;
  field: string;
  summary: string;
  points: string[];
  stack: string[];
  link?: { href: string; label: string };
};

export const projects: Project[] = [
  {
    id: "skinnet",
    name: "NS-SkinNet",
    field: "Healthcare AI",
    summary:
      "A skin cancer classifier that explains itself in the terms a clinician already uses.",
    points: [
      "Joins a SwinV2 Transformer to a fuzzy logic system of 34 rules, so image features map to the clinical ABCD criteria.",
      "Reports its own uncertainty in a single pass with evidential deep learning, and marks the tissue it relied on with Grad-CAM++.",
      "Reached 75.21% balanced accuracy and 0.923 macro-AUC on the HAM10000 benchmark, with 88.4% Pointing Game saliency alignment.",
    ],
    stack: ["SwinV2 Transformer", "Fuzzy logic", "Grad-CAM++", "Evidential deep learning", "PyTorch", "OpenCV"],
    link: { href: "https://github.com/Mr-Roninx/NS-SkinNet", label: "View NS-SkinNet code" },
  },
  {
    id: "ctrl",
    name: "CTRL",
    field: "Payments",
    summary:
      "Decides which failed payments are worth retrying when the gateway only allows so many attempts.",
    points: [
      "Estimates the extra value of each retry against the chance the payment recovers by itself, using Bayesian Beta calibration.",
      "Puts every action through a fixed 5-check compliance gate and records it in a SHA-256 double-entry ledger.",
      "Decides in under 50 ms. The language model stays off the payment path and only helps with compliance reports.",
    ],
    stack: ["Bayesian calibration", "Knapsack optimization", "SHA-256 ledger", "Policy gate", "PostgreSQL"],
    link: { href: "https://ctrl-recovery.vercel.app", label: "Open CTRL" },
  },
  {
    id: "odoox",
    name: "OdooX",
    field: "Enterprise AI",
    summary: "Lets Claude work safely inside Odoo ERP through an asynchronous MCP server.",
    points: [
      "Turns ERP workflows into typed tools, with circuit breakers per tenant, mTLS, repeat-safe writes and rollback isolation.",
      "Protects credentials with AES-256 envelope encryption and role-based policies, across Odoo v14 to v18.",
      "Includes factory analytics for process drift, equipment effectiveness and material planning.",
    ],
    stack: ["MCP", "Claude", "Async XML-RPC", "OpenTelemetry", "KMS encryption"],
    link: { href: "https://odoox.recognate.in", label: "Open OdooX" },
  },
  {
    id: "esc",
    name: "Esc",
    field: "Developer tools",
    summary: "Gives AI coding assistants a memory of the codebase, and shows what an edit will break.",
    points: [
      "Traces dependencies from a button through the API to the database, so you see the reach of an edit before saving it.",
      "Runs locally and works with Cursor, Claude Code and VS Code.",
      "Tested on real monorepos: 2,200+ files and 18,000+ graph nodes, synced in under 50 ms on save.",
    ],
    stack: ["TypeScript", "React", "SQLite", "Node.js", "MCP"],
    link: { href: "https://esc-engine.vercel.app", label: "Open Esc" },
  },
];

export const project = (id: ProjectId) => projects.find((p) => p.id === id)!;

export const roles = [
  {
    company: "QINOC AI Solutions",
    title: "Full Stack Application Development Engineer",
    place: "Remote / Bangalore",
    dates: "Sept 2026 to present",
    from: [2026, 9] as const,
    to: null,
    points: [
      "Own full stack development of an enterprise SaaS product, from interface to production.",
      "Build FastAPI and Next.js microservices with schema validation and tuned response times.",
      "Integrate LLM agent workflows that automate critical business procedures.",
      "Build third-party integrations with retry backoff, circuit breakers and zero-trust authentication.",
      "Design relational schemas and automated test pipelines.",
    ],
  },
  {
    company: "New Technology Career Solutions",
    title: "AI Engineer",
    place: "Coimbatore",
    dates: "Jan 2026 to present",
    from: [2026, 1] as const,
    to: null,
    points: [
      "Build and deploy machine learning solutions for industrial and research use.",
      "Design model architectures, inference pipelines and real-time data streams.",
      "Give guest lectures, seminars and workshops at academic institutions.",
      "Mentor engineers and interns through project guidance and code reviews.",
    ],
  },
  {
    company: "New Technology Career Solutions",
    title: "Trainee and Student Mentor, part-time",
    place: "Coimbatore",
    dates: "Jan 2025 to Dec 2025",
    from: [2025, 1] as const,
    to: [2025, 12] as const,
    points: [
      "Mentored 1,000+ internship students through complete projects.",
      "Designed and ran 15+ technical workshops at colleges.",
      "Wrote curricula that combine theory, live coding and capstone projects.",
    ],
  },
];

export const education = {
  school: "RVS Technical Campus",
  degree: "Bachelor of Engineering, Computer Science (AI and Machine Learning)",
  dates: "2023 to 2027",
};

// Where each skill was used, taken from the project stacks and descriptions.
export const skills: { name: string; used: ProjectId[] }[] = [
  { name: "Computer vision", used: ["skinnet"] },
  { name: "Explainable AI", used: ["skinnet"] },
  { name: "Deep learning", used: ["skinnet"] },
  { name: "Optimization", used: ["ctrl"] },
  { name: "Large language models", used: ["ctrl", "odoox"] },
  { name: "Model Context Protocol", used: ["odoox", "esc"] },
  { name: "PostgreSQL", used: ["ctrl"] },
  { name: "SHA-256 audit and safety", used: ["ctrl", "odoox"] },
  { name: "Dependency graphs", used: ["esc"] },
];

export const about = {
  lead: "I build and test AI applications end to end: the models, the backend services and the interface.",
  more: "I also handle system design and product design, so what I build is reliable and easy to use.",
};

export const toolkit = [
  { group: "AI and models", items: ["AI agents", "MCP", "RAG", "Large language models", "Machine learning", "Deep learning", "Computer vision", "Explainable AI", "PyTorch", "OpenCV"] },
  { group: "Backend and data", items: ["FastAPI", "Node.js", "PostgreSQL", "pgvector", "SQLite", "XML-RPC"] },
  { group: "Interface", items: ["Next.js", "React", "TypeScript", "GSAP", "Web Speech API"] },
  { group: "Reliability and security", items: ["OpenTelemetry", "Circuit breakers", "Envelope encryption", "mTLS", "Automated testing"] },
];
