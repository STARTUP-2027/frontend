"use client";

import { useState, useEffect, useRef, Suspense, type ReactNode } from "react";
import LoggedInSidebar from "./components/LoggedInSidebar";
import { Link, useNavigate } from "react-router";
import { usePathname } from "next/navigation";
import { useTheme } from "./app/theme";
import { useAuth } from "./app/context/AuthContext";
import { useCourses, type Course } from "./app/context/CourseContext";
import { astraApi } from "./lib/api";
import StudentDashboardPage from "./app/dashboard/StudentDashboardPage";
import AdminCreatorHub from "./app/admin/AdminCreatorHub";
import HomePageView from "./app/HomePageView";
import HeroInteractiveGraph from "./app/components/HeroInteractiveGraph";
import AlumniMarquee from "./app/components/AlumniMarquee";
import CourseCard from "./app/courses/CourseCard";
import CoursePreviewModal from "./app/courses/CoursePreviewModal";
import AstraLogoMark from "./app/components/AstraLogoMark";

type IconName =
  | "arrow"
  | "award"
  | "bell"
  | "bolt"
  | "book"
  | "braces"
  | "chart"
  | "check"
  | "chevron"
  | "clock"
  | "close"
  | "code"
  | "compass"
  | "file"
  | "globe"
  | "graduation"
  | "grid"
  | "layers"
  | "lock"
  | "moon"
  | "pencil"
  | "play"
  | "plus"
  | "sparkles"
  | "sun"
  | "tag"
  | "terminal"
  | "trophy"
  | "users"
  | "wrench";

const iconPaths: Record<IconName, ReactNode> = {
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  award: <><circle cx="12" cy="8" r="5" /><path d="M9 12.8 7.5 21l4.5-2.5L16.5 21 15 12.8" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  bolt: <path d="m13 2-8 11h7l-1 9 8-12h-7l1-8Z" />,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
  braces: <><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" /><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" /></>,
  chart: <><path d="M4 19V9m6 10V5m6 14v-7m4 7H2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m8 10 4 4 4-4" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  code: <><path d="m8 9-3 3 3 3m8-6 3 3-3 3m-3-8-2 10" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><polygon points="15.5 8.5 13.8 13.8 8.5 15.5 10.2 10.2 15.5 8.5" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
  graduation: <><path d="m2 10 10-5 10 5-10 5-10-5Z" /><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  layers: <><path d="m12 3-9 5 9 5 9-5-9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  moon: <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />,
  pencil: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
  play: <path d="m9 7 8 5-8 5V7Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  sparkles: <><path d="m12 3 1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3L12 3Z" /><path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14ZM5 14l.7 1.3L7 16l-1.3.7L5 18l-.7-1.3L3 16l1.3-.7L5 14Z" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  tag: <><path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l9 9a2 2 0 0 0 2.82 0l7.17-7.17a2 2 0 0 0 0-2.82l-9-9Z" /><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" /></>,
  terminal: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m7 9 3 3-3 3M13 15h4" /></>,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M6 4h12v6a6 6 0 0 1-12 0V4Z" /><path d="M12 16v4M8 20h8" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  wrench: <path d="M14.7 6.3a4.5 4.5 0 0 0-6 6l-5.4 5.4a1.5 1.5 0 0 0 2.1 2.1l5.4-5.4a4.5 4.5 0 0 0 6-6l-2.3 2.3-2.1-2.1 2.3-2.3Z" />,
};

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 block" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  );
}

const PUBLIC_NOTIFICATIONS = [
  {
    title: "Today's coding challenge is ready",
    description: "Take on a fresh problem and keep your practice streak going.",
    time: "Just now",
    icon: "trophy" as IconName,
    href: "/arena",
    tone: "bg-amber-50 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300",
  },
  {
    title: "Explore a new learning path",
    description: "Follow a guided roadmap and build skills one step at a time.",
    time: "2 hours ago",
    icon: "layers" as IconName,
    href: "/learning-paths",
    tone: "bg-violet-50 text-violet-600 dark:bg-violet-400/10 dark:text-violet-300",
  },
  {
    title: "Your next course is waiting",
    description: "Discover practical engineering courses picked for curious builders.",
    time: "Yesterday",
    icon: "book" as IconName,
    href: "/courses",
    tone: "bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300",
  },
];

const courseTabs = [
  { id: "ai", label: "AI & Machine Learning", icon: "sparkles" as IconName },
  { id: "fullstack", label: "Full-Stack Web & Systems", icon: "code" as IconName },
  { id: "security", label: "Zero Trust Cybersecurity", icon: "lock" as IconName },
  { id: "devops", label: "Cloud & Kubernetes", icon: "grid" as IconName },
];

const domainShowcaseData: Record<
  string,
  {
    id: string;
    label: string;
    icon: IconName;
    pill: string;
    title: string;
    description: string;
    points: string[];
    ctaLabel: string;
    categoryQuery: string;
    roadmapTitle: string;
    statsText: string;
    techTags: string[];
    modules: Array<{
      title: string;
      duration: string;
      tag: string;
      tagClass: string;
    }>;
  }
> = {
  ai: {
    id: "ai",
    label: "AI & Machine Learning",
    icon: "sparkles",
    pill: "AGENTIC AI & RAG ARCHITECTURE",
    title: "Build autonomous multi-agent swarms with LangGraph & Vector Stores.",
    description:
      "Master multi-agent orchestration, stateful graph evaluation, tool execution, and hybrid BM25 + dense embedding retrieval systems.",
    points: [
      "Production-grade multi-agent cyclic loops & memory checkpoints",
      "Hybrid RAG with Qdrant, Milvus & semantic reranking",
      "Automated benchmark evaluation & prompt optimization",
    ],
    ctaLabel: "Browse AI & ML Masterclasses",
    categoryQuery: "ai",
    roadmapTitle: "Agentic AI Engineering Roadmap",
    statsText: "4 Masterclasses • 2,400+ Active Engineers",
    techTags: ["LangGraph", "Python 3.12", "Qdrant", "Claude 3.7", "FastAPI"],
    modules: [
      {
        title: "1. Vector Embedding Pipelines & Dense Search",
        duration: "4.5 Hours",
        tag: "Included",
        tagClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
      },
      {
        title: "2. Multi-Agent Swarms with LangGraph & Tool Calling",
        duration: "6.0 Hours",
        tag: "Interactive Lab",
        tagClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      },
      {
        title: "3. Production RAG Benchmarking & Evaluators",
        duration: "5.5 Hours",
        tag: "Hands-on",
        tagClass: "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20",
      },
      {
        title: "4. Capstone: Autonomous Code Synthesis Engine",
        duration: "8.0 Hours",
        tag: "Verified Certificate",
        tagClass: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
      },
    ],
  },
  fullstack: {
    id: "fullstack",
    label: "Full-Stack Web & Systems",
    icon: "code",
    pill: "REACT 19 & DISTRIBUTED SYSTEMS",
    title: "Ship zero-bundle React 19 apps with edge streaming & microservices.",
    description:
      "Master Server Components, optimistic mutations, distributed PostgreSQL sharding, and edge hydration for ultra-fast web platforms.",
    points: [
      "React 19 Server Actions & Suspense streaming architecture",
      "High-throughput edge caching with Cloudflare Workers",
      "Distributed database sharding & real-time WebSocket sync",
    ],
    ctaLabel: "Browse Full-Stack Masterclasses",
    categoryQuery: "fullstack",
    roadmapTitle: "Full-Stack Systems Roadmap",
    statsText: "6 Masterclasses • 3,800+ Active Engineers",
    techTags: ["React 19", "Next.js 15", "PostgreSQL", "Redis", "TypeScript"],
    modules: [
      {
        title: "1. Modern React 19 Architecture & RSC Internals",
        duration: "5.0 Hours",
        tag: "Included",
        tagClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
      },
      {
        title: "2. Edge Streaming & Real-time WebSocket Hubs",
        duration: "6.5 Hours",
        tag: "Interactive Lab",
        tagClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      },
      {
        title: "3. Distributed Database Indexing & Caching Shards",
        duration: "4.5 Hours",
        tag: "Hands-on",
        tagClass: "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20",
      },
      {
        title: "4. Capstone: Real-time Multi-tenant SaaS Engine",
        duration: "9.0 Hours",
        tag: "Verified Certificate",
        tagClass: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
      },
    ],
  },
  security: {
    id: "security",
    label: "Zero Trust Cybersecurity",
    icon: "lock",
    pill: "ZERO TRUST & RUST SYSTEMS",
    title: "Architect memory-safe microservices with Rust and cryptographic guards.",
    description:
      "Build bulletproof enterprise security layers with compile-time memory safety, mTLS token handshakes, and automated vulnerability scanning.",
    points: [
      "Memory-safe asynchronous microservices with Rust & Tokio",
      "mTLS & cryptographic RS256 token verification guards",
      "Automated AST vulnerability auditing & invariant testing",
    ],
    ctaLabel: "Browse Cybersecurity Masterclasses",
    categoryQuery: "security",
    roadmapTitle: "Zero-Trust Security Roadmap",
    statsText: "4 Masterclasses • 1,900+ Active Engineers",
    techTags: ["Rust 2024", "Tokio", "Ring Crypto", "mTLS", "Linux eBPF"],
    modules: [
      {
        title: "1. Rust Systems Programming & Memory Safety",
        duration: "6.0 Hours",
        tag: "Included",
        tagClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
      },
      {
        title: "2. Zero-Trust Identity & mTLS Authentication",
        duration: "5.5 Hours",
        tag: "Interactive Lab",
        tagClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      },
      {
        title: "3. Cryptographic Token Guards & Tenant Isolation",
        duration: "4.5 Hours",
        tag: "Hands-on",
        tagClass: "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20",
      },
      {
        title: "4. Capstone: Production Zero-Trust Security Gateway",
        duration: "7.5 Hours",
        tag: "Verified Certificate",
        tagClass: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
      },
    ],
  },
  devops: {
    id: "devops",
    label: "Cloud & Kubernetes",
    icon: "grid",
    pill: "KUBERNETES & CLOUD GITOPS",
    title: "Automate multi-cluster cloud deployments with GitOps & ArgoCD.",
    description:
      "Deploy, scale, and orchestrate production Kubernetes clusters with infrastructure as code, automated zero-downtime rollouts, and observability.",
    points: [
      "GitOps pipelines with ArgoCD & declarative Kubernetes Helm",
      "Infrastructure as Code with Terraform & AWS multi-region",
      "Distributed OpenTelemetry tracing & Prometheus monitoring",
    ],
    ctaLabel: "Browse Cloud & DevOps Masterclasses",
    categoryQuery: "devops",
    roadmapTitle: "Cloud & Kubernetes Roadmap",
    statsText: "5 Masterclasses • 2,100+ Active Engineers",
    techTags: ["Kubernetes", "Docker", "Terraform", "ArgoCD", "AWS", "Helm"],
    modules: [
      {
        title: "1. Containerization & Multi-Stage Docker Builds",
        duration: "4.0 Hours",
        tag: "Included",
        tagClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
      },
      {
        title: "2. Kubernetes Cluster Orchestration & Ingress Routing",
        duration: "7.0 Hours",
        tag: "Interactive Lab",
        tagClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
      },
      {
        title: "3. ArgoCD GitOps Continuous Delivery Pipelines",
        duration: "5.0 Hours",
        tag: "Hands-on",
        tagClass: "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20",
      },
      {
        title: "4. Capstone: High-Availability Cloud Infrastructure",
        duration: "8.5 Hours",
        tag: "Verified Certificate",
        tagClass: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
      },
    ],
  },
};

const testimonials = [
  { quote: "Astra Academy is the gold standard for engineering masterclasses. The hands-on capstone projects and RAG architecture modules helped our team build production agents in 2 weeks.", name: "Aris Vance", role: "Staff AI Researcher at Anthropic Alumni", initials: "AV", company: "ANTHROPIC" },
  { quote: "The hands-on curriculum is miles ahead of generic video courses. I went from junior full-stack to leading systems architecture within 9 months.", name: "Jordan Bell", role: "Principal Engineer at Arc Cloud", initials: "JB", company: "ARC SYSTEMS" },
  { quote: "We upskilled our entire backend team on Rust and Zero-Trust networks. The visual course creation studio also lets our senior staff publish internal masterclasses easily.", name: "Priya Shah", role: "VP Engineering at Northstar", initials: "PS", company: "NORTHSTAR" },
];

const pricing = [
  { name: "Starter Pass", copy: "For self-paced developers starting their tech journey.", monthly: 19, features: ["Access to 10 foundational courses", "Curated Pattern-Wise DSA Sheets", "Community Discord access", "Course completion certificates"] },
  { name: "Pro All-Access", copy: "For ambitious engineers advancing to Senior/Staff roles.", monthly: 49, popular: true, features: ["Unlimited access to all 50+ masterclasses", "Full 380+ DSA problem solutions", "Verified industry certificates", "Direct mentor feedback & office hours", "Private GitHub starter repositories"] },
  { name: "Team & Enterprise", copy: "For engineering orgs scaling technical excellence.", monthly: 99, features: ["Everything in Pro All-Access", "Custom internal Course Creator Studio", "Team skill analytics & progress reports", "SSO & corporate billing", "Dedicated curriculum advisor"] },
];

export function Logo() {
  return (
    <div className="logo" aria-label="Astra Academy">
      <AstraLogoMark size={34} />
      <span className="tracking-tight">
        Astra{" "}
        <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
          Academy
        </span>
      </span>
    </div>
  );
}

export function SiteNav() {
  const { user, isLoggedIn, logout } = useAuth();
  const { courses } = useCourses();
  const { dark, setDark } = useTheme();
  const navigate = useNavigate();
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [mounted, setMounted] = useState(false);
  const notificationButtonRef = useRef<HTMLButtonElement>(null);
  const notificationDrawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNotificationsOpen(false);
    };

    document.body.style.overflow = "hidden";
    notificationDrawerRef.current?.focus();
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      notificationButtonRef.current?.focus();
    };
  }, [notificationsOpen]);

  const effectiveIsLoggedIn = mounted && isLoggedIn;
  const effectiveUser = mounted ? user : null;
  const isActivePath = (path: string) =>
    pathname === path || (path !== "/" && pathname.startsWith(path));

  if (effectiveIsLoggedIn) {
    return (
      <Suspense fallback={null}>
        <LoggedInSidebar />
      </Suspense>
    );
  }

  return (
    <header className="nav-wrap">
      <nav className="nav">
        <div className="flex items-center gap-3 shrink-0">
          <Link to="/" aria-label="Astra Academy home" className="hover:opacity-90 transition-opacity">
            <Logo />
          </Link>
        </div>

        {/* Navigation Links */}
        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          {!effectiveIsLoggedIn ? (
            <>
              <div className="nav-item">
                <button
                  type="button"
                  className={`nav-trigger ${isActivePath("/courses") ? "nav-link-active" : ""}`}
                >
                  <Icon name="compass" size={15} />
                  <span>Course Domains</span>
                  <span className="nav-chevron inline-flex">
                    <Icon name="chevron" size={13} />
                  </span>
                </button>
                <div className="mega-menu">
                  <div className="mega-main">
                    <span className="mega-label">Explore Domains</span>
                    <Link to="/courses?category=ai"><i><Icon name="sparkles" size={16} /></i><span><b>AI & Machine Learning</b><small>Autonomous Agents, RAG & LLMs</small></span></Link>
                    <Link to="/courses?category=fullstack"><i><Icon name="code" size={16} /></i><span><b>Full-Stack & Systems</b><small>React 19, Next.js & Distributed DBs</small></span></Link>
                    <Link to="/courses?category=security"><i><Icon name="lock" size={16} /></i><span><b>Cybersecurity & Zero Trust</b><small>Offensive Security & Rust Systems</small></span></Link>
                    <Link to="/courses?category=devops"><i><Icon name="grid" size={16} /></i><span><b>DevOps & Cloud</b><small>Kubernetes, Docker & GitOps</small></span></Link>
                    <Link to="/courses" className="mega-main-footer">
                      <span>Browse all engineering masterclasses</span>
                      <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                  <div className="mega-aside">
                    <span className="mega-label">Featured Masterclass</span>
                    <div className="mega-feature">
                      <div className="mega-feature-head">
                        <span className="mega-feature-icon"><Icon name="sparkles" size={18} /></span>
                        <span className="mega-feature-badge">2026 Track</span>
                      </div>
                      <b>AI Agents &amp; Multi-Agent Graphs</b>
                      <p>Master LangGraph, vector search, and production tool execution.</p>
                      <div className="mega-feature-meta">
                        <span>14h</span>
                        <span>9 Lessons</span>
                        <span>Certificate</span>
                      </div>
                      <Link to="/courses?category=ai">Explore Catalog <Icon name="arrow" size={14} /></Link>
                    </div>
                  </div>
                </div>
              </div>

              <div className="nav-item">
                <button type="button" className="nav-trigger">
                  <Icon name="terminal" size={15} />
                  <span>Interactive Hubs</span>
                  <span className="nav-chevron inline-flex">
                    <Icon name="chevron" size={13} />
                  </span>
                </button>
                <div className="mega-menu solutions-menu">
                  <div className="mega-main">
                    <span className="mega-label">Developer &amp; Study Hubs</span>
                    <Link to="/playground"><i><Icon name="code" size={16} /></i><span><b>Coding Playground</b><small>Interactive multi-preset browser code sandbox</small></span></Link>
                    <Link to="/learning-paths"><i><Icon name="layers" size={16} /></i><span><b>Career Learning Paths</b><small>Guided roadmaps for Backend, AI &amp; Systems</small></span></Link>
                    <Link to="/verify"><i><Icon name="check" size={16} /></i><span><b>Credential Verification</b><small>Public verified certificates &amp; LinkedIn badges</small></span></Link>
                    <Link to="/notes"><i><Icon name="file" size={16} /></i><span><b>Notes &amp; Flashcards</b><small>Saved code snippets &amp; study decks</small></span></Link>
                  </div>
                  <div className="mega-links">
                    <span className="mega-label">Explore</span>
                    <Link to="/playground">Try Live Playground <Icon name="arrow" size={14} /></Link>
                    <Link to="/learning-paths">View Career Roadmaps <Icon name="arrow" size={14} /></Link>
                    <Link to="/verify">Verify a Credential <Icon name="arrow" size={14} /></Link>
                  </div>
                </div>
              </div>

              <Link to="/courses" className={`nav-pill-link ${isActivePath("/courses") ? "nav-link-active" : ""}`}>
                <Icon name="graduation" size={15} />
                <span>Courses</span>
                <span className="nav-chevron inline-flex"><Icon name="chevron" size={13} /></span>
              </Link>
              <Link to="/dsa-sheet" className={`nav-pill-link ${isActivePath("/dsa-sheet") ? "nav-link-active" : ""}`}>
                <Icon name="braces" size={15} />
                <span>DSA Sheets</span>
                <span className="nav-chevron inline-flex"><Icon name="chevron" size={13} /></span>
              </Link>
              <div className="nav-item">
                <button
                  type="button"
                  className={`nav-trigger ${
                    isActivePath("/quizzes") || isActivePath("/hackathons") || isActivePath("/battle") || isActivePath("/contests")
                      ? "nav-link-active"
                      : ""
                  }`}
                >
                  <Icon name="trophy" size={15} />
                  <span>Arena</span>
                  <span className="nav-chevron inline-flex">
                    <Icon name="chevron" size={13} />
                  </span>
                </button>
                <div className="mega-menu solutions-menu">
                  <div className="mega-main">
                    <span className="mega-label">Compete &amp; Practice</span>
                    <Link to="/quizzes">
                      <i><Icon name="check" size={16} /></i>
                      <span><b>Quizzes &amp; Benchmarks</b><small>Daily architectural &amp; coding quizzes</small></span>
                    </Link>
                    <Link to="/hackathons">
                      <i><Icon name="award" size={16} /></i>
                      <span><b>Speed Hackathons</b><small>Timed coding sprints &amp; scoreboard</small></span>
                    </Link>
                    <Link to="/battle">
                      <i><Icon name="bolt" size={16} /></i>
                      <span><b>1v1 Battle Arena</b><small>Real-time 1v1 AI &amp; peer code duels</small></span>
                    </Link>
                    <Link to="/playground">
                      <i><Icon name="code" size={16} /></i>
                      <span><b>Coding Playground</b><small>Interactive browser code sandbox</small></span>
                    </Link>
                  </div>
                  <div className="mega-links">
                    <span className="mega-label">Quick Jump</span>
                    <Link to="/quizzes">Daily Quizzes <Icon name="arrow" size={14} /></Link>
                    <Link to="/hackathons">Active Hackathons <Icon name="arrow" size={14} /></Link>
                    <Link to="/battle">Start 1v1 Duel <Icon name="arrow" size={14} /></Link>
                  </div>
                </div>
              </div>
              <Link to="/pricing" className={`nav-pill-link ${isActivePath("/pricing") ? "nav-link-active" : ""}`}>
                <Icon name="tag" size={15} />
                <span>Pricing</span>
                <span className="nav-chevron inline-flex"><Icon name="chevron" size={13} /></span>
              </Link>
            </>
          ) : effectiveUser?.role === "admin" ? (
            <>
              <Link to="/admin" className={`nav-pill-link ${isActivePath("/admin") ? "nav-link-active" : ""}`}>
                <Icon name="wrench" size={15} />
                <span>Creator Studio</span>
              </Link>
              <Link to="/dsa-sheet" className={`nav-pill-link ${isActivePath("/dsa-sheet") ? "nav-link-active" : ""}`}>
                <Icon name="code" size={15} />
                <span>DSA Sheet</span>
              </Link>
              <div className="nav-item">
                <button
                  type="button"
                  className={`nav-trigger ${
                    isActivePath("/quizzes") || isActivePath("/hackathons") || isActivePath("/battle") || isActivePath("/contests")
                      ? "nav-link-active"
                      : ""
                  }`}
                >
                  <Icon name="bolt" size={15} />
                  <span>Arena</span>
                  <span className="nav-chevron inline-flex">
                    <Icon name="chevron" size={13} />
                  </span>
                </button>
                <div className="mega-menu solutions-menu">
                  <div className="mega-main">
                    <span className="mega-label">Compete &amp; Practice</span>
                    <Link to="/quizzes">
                      <i><Icon name="check" size={16} /></i>
                      <span><b>Quizzes &amp; Benchmarks</b><small>Daily architectural &amp; coding quizzes</small></span>
                    </Link>
                    <Link to="/hackathons">
                      <i><Icon name="award" size={16} /></i>
                      <span><b>Speed Hackathons</b><small>Timed coding sprints &amp; scoreboard</small></span>
                    </Link>
                    <Link to="/battle">
                      <i><Icon name="bolt" size={16} /></i>
                      <span><b>1v1 Battle Arena</b><small>Real-time 1v1 AI &amp; peer code duels</small></span>
                    </Link>
                    <Link to="/playground">
                      <i><Icon name="code" size={16} /></i>
                      <span><b>Coding Playground</b><small>Interactive browser code sandbox</small></span>
                    </Link>
                  </div>
                  <div className="mega-links">
                    <span className="mega-label">Quick Jump</span>
                    <Link to="/quizzes">Daily Quizzes <Icon name="arrow" size={14} /></Link>
                    <Link to="/hackathons">Active Hackathons <Icon name="arrow" size={14} /></Link>
                    <Link to="/battle">Start 1v1 Duel <Icon name="arrow" size={14} /></Link>
                  </div>
                </div>
              </div>
              <Link to="/courses" className={`nav-pill-link ${isActivePath("/courses") ? "nav-link-active" : ""}`}>
                <Icon name="file" size={15} />
                <span>Catalog</span>
              </Link>
              <Link to="/dashboard" className={`nav-pill-link ${isActivePath("/dashboard") ? "nav-link-active" : ""}`}>
                <Icon name="graduation" size={15} />
                <span>Student View</span>
              </Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" className={`nav-pill-link ${isActivePath("/dashboard") ? "nav-link-active" : ""}`}>
                <Icon name="graduation" size={15} />
                <span>My Learning</span>
              </Link>
              <Link to="/dsa-sheet" className={`nav-pill-link ${isActivePath("/dsa-sheet") ? "nav-link-active" : ""}`}>
                <Icon name="code" size={15} />
                <span>DSA Sheet</span>
              </Link>
              <div className="nav-item">
                <button
                  type="button"
                  className={`nav-trigger ${
                    isActivePath("/quizzes") || isActivePath("/hackathons") || isActivePath("/battle") || isActivePath("/contests")
                      ? "nav-link-active"
                      : ""
                  }`}
                >
                  <Icon name="bolt" size={15} />
                  <span>Arena</span>
                  <span className="nav-chevron inline-flex">
                    <Icon name="chevron" size={13} />
                  </span>
                </button>
                <div className="mega-menu solutions-menu">
                  <div className="mega-main">
                    <span className="mega-label">Compete &amp; Practice</span>
                    <Link to="/quizzes">
                      <i><Icon name="check" size={16} /></i>
                      <span><b>Quizzes &amp; Benchmarks</b><small>Daily architectural &amp; coding quizzes</small></span>
                    </Link>
                    <Link to="/hackathons">
                      <i><Icon name="award" size={16} /></i>
                      <span><b>Speed Hackathons</b><small>Timed coding sprints &amp; scoreboard</small></span>
                    </Link>
                    <Link to="/battle">
                      <i><Icon name="bolt" size={16} /></i>
                      <span><b>1v1 Battle Arena</b><small>Real-time 1v1 AI &amp; peer code duels</small></span>
                    </Link>
                    <Link to="/playground">
                      <i><Icon name="code" size={16} /></i>
                      <span><b>Coding Playground</b><small>Interactive browser code sandbox</small></span>
                    </Link>
                  </div>
                  <div className="mega-links">
                    <span className="mega-label">Quick Jump</span>
                    <Link to="/quizzes">Daily Quizzes <Icon name="arrow" size={14} /></Link>
                    <Link to="/hackathons">Active Hackathons <Icon name="arrow" size={14} /></Link>
                    <Link to="/battle">Start 1v1 Duel <Icon name="arrow" size={14} /></Link>
                  </div>
                </div>
              </div>
              <Link to="/notes" className={`nav-pill-link ${isActivePath("/notes") ? "nav-link-active" : ""}`}>
                <Icon name="file" size={15} />
                <span>Notes</span>
              </Link>
              <Link to="/courses" className={`nav-pill-link ${isActivePath("/courses") ? "nav-link-active" : ""}`}>
                <Icon name="grid" size={15} />
                <span>Catalog</span>
              </Link>
            </>
          )}
        </div>

        {/* Navigation Actions */}
        <div className="nav-actions">
          {!effectiveIsLoggedIn && (
            <>
              <button
                ref={notificationButtonRef}
                type="button"
                className="theme-icon-btn "
                // notification-icon-btn relative
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                aria-controls="site-notifications-drawer"
                title="Notifications"
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Icon name="bell" size={16} />
                {!notificationsRead && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setDark(!dark)}
                className="theme-icon-btn"
                aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                title={dark ? "Switch to light mode" : "Switch to dark mode"}
              >
                <Icon name={dark ? "sun" : "moon"} size={16} />
              </button>
            </>
          )}

          {!effectiveIsLoggedIn ? (
            <button type="button" className="nav-cta-pill" onClick={() => navigate("/signup")}>
              <span>Enroll Free</span>
              <span className="nav-cta-arrow inline-flex">
                <Icon name="arrow" size={15} />
              </span>
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-[var(--surface-soft)] border border-[var(--border-soft)] hover:border-[var(--accent)] transition-all"
              >
                <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center">
                  {effectiveUser?.avatar || "AM"}
                </span>
                <span className="text-xs font-bold hidden sm:inline-block truncate max-w-[120px]">
                  {effectiveUser?.name}
                </span>
                <Icon name="chevron" size={14} />
              </button>

              {/* Profile Dropdown */}
              {profileOpen && (
                <div className="absolute right-0 mt-3 w-64 p-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl z-50 space-y-2 animate-fade-in text-xs">
                  <div className="p-2 border-b border-[var(--border-soft)]">
                    <p className="font-extrabold truncate">{effectiveUser?.name}</p>
                    <p className="text-[10px] text-[var(--muted)] truncate">{effectiveUser?.email}</p>
                    <span className="mt-1 inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 uppercase">
                      {effectiveUser?.role === "admin"
                        ? "Platform Admin / Creator"
                        : `${(effectiveUser?.subscriptionTier || "free").toUpperCase()} PLAN`}
                    </span>
                  </div>

                  {/* Admin Specific Studio Options (Moved from horizontal bar) */}
                  {effectiveUser?.role === "admin" ? (
                    <div className="space-y-1">
                      <div className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                        Admin &amp; Curriculum Studio
                      </div>
                      <Link
                        to="/admin?tab=studio"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--surface-soft)] font-semibold text-[var(--foreground)] transition-colors"
                      >
                        <Icon name="pencil" size={16} /> Dynamic Course Studio
                      </Link>
                      <Link
                        to="/admin?tab=courses"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--surface-soft)] font-semibold text-[var(--foreground)] transition-colors"
                      >
                        <Icon name="book" size={16} /> Manage Catalog ({courses.length})
                      </Link>
                      <Link
                        to="/admin?tab=students"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--surface-soft)] font-semibold text-[var(--foreground)] transition-colors"
                      >
                        <Icon name="users" size={16} /> Manage All Students
                      </Link>
                      <Link
                        to="/admin?tab=analytics"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--surface-soft)] font-semibold text-[var(--foreground)] transition-colors"
                      >
                        <Icon name="chart" size={16} /> Customizable Analytics Dashboard
                      </Link>
                      <Link
                        to="/admin?tab=hackathons"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--surface-soft)] font-semibold text-[var(--foreground)] transition-colors"
                      >
                        <Icon name="trophy" size={16} /> Hackathons &amp; Arenas
                      </Link>
                    </div>
                  ) : null}

                  {/* Non-duplicated utility items */}
                  <div className="pt-2 border-t border-[var(--border-soft)] space-y-1">
                    <Link
                      to="/notes"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--surface-soft)] font-semibold text-[var(--foreground)]"
                    >
                      <Icon name="file" size={16} /> Saved Notes &amp; Flashcards
                    </Link>
                    <Link
                      to="/verify"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-xl hover:bg-[var(--surface-soft)] font-semibold text-[var(--foreground)]"
                    >
                      <Icon name="award" size={16} /> Verified Credentials
                    </Link>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-soft)]">
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                        navigate("/");
                      }}
                      className="w-full text-left p-2 rounded-xl hover:bg-rose-500/10 text-rose-500 font-bold"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><i /><i /></button>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-[100] transition-opacity duration-300 ${
          notificationsOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
        }`}
        aria-hidden={!notificationsOpen}
      >
        <button
          type="button"
          tabIndex={notificationsOpen ? 0 : -1}
          aria-label="Close notifications"
          className="absolute inset-0 cursor-default bg-slate-950/40 backdrop-blur-[2px]"
          onClick={() => setNotificationsOpen(false)}
        />
        <aside
          ref={notificationDrawerRef}
          id="site-notifications-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="site-notifications-title"
          tabIndex={-1}
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[420px] flex-col border-l border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-2xl outline-none transition-transform duration-300 ease-out ${
            notificationsOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="border-b border-[var(--border-soft)] bg-gradient-to-br from-[var(--surface)] to-[var(--elevated)] px-5 pb-5 pt-6 sm:px-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--primary)]">
                  <Icon name="bell" size={12} /> YOUR UPDATES
                </span>
                <h2 id="site-notifications-title" className="mt-3 text-xl font-extrabold tracking-tight">
                  Notifications
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Stay up to date with what&apos;s happening at Astra.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setNotificationsOpen(false)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs font-bold">
                Recent updates
                {!notificationsRead && (
                  <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                    {PUBLIC_NOTIFICATIONS.length} new
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => setNotificationsRead(true)}
                disabled={notificationsRead}
                className="text-[11px] font-semibold text-[var(--primary)] transition hover:underline disabled:cursor-default disabled:text-[var(--muted)] disabled:no-underline"
              >
                Mark all as read
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            {PUBLIC_NOTIFICATIONS.map((notification) => (
              <button
                key={notification.title}
                type="button"
                onClick={() => {
                  setNotificationsOpen(false);
                  navigate(notification.href);
                }}
                className={`group flex w-full gap-3 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--primary)] hover:shadow-md ${
                  notificationsRead
                    ? "border-[var(--border-soft)] bg-[var(--surface)]"
                    : "border-[var(--border)] bg-[var(--elevated)]"
                }`}
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${notification.tone}`}>
                  <Icon name={notification.icon} size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-bold leading-5 group-hover:text-[var(--primary)]">
                      {notification.title}
                    </span>
                    {!notificationsRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />}
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                    {notification.description}
                  </span>
                  <span className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-[var(--muted)]">
                    <Icon name="clock" size={12} /> {notification.time}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="border-t border-[var(--border-soft)] p-4 sm:p-5">
            <div className="flex items-center gap-3 rounded-2xl bg-[var(--accent-soft)] p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-[var(--primary)]">
                <Icon name="graduation" size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold">Make it personal</p>
                <p className="mt-0.5 text-[10px] leading-4 text-[var(--muted)]">
                  Sign in to keep track of your learning progress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(false);
                  navigate("/signin");
                }}
                className="shrink-0 rounded-full bg-[var(--primary)] px-3 py-2 text-[10px] font-bold text-white transition hover:opacity-90"
              >
                Sign in
              </button>
            </div>
          </div>
        </aside>
      </div>
    </header>
  );
}

export function SiteFooter({ flushTop = false }: { flushTop?: boolean } = {}) {
  const { isLoggedIn } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (mounted && isLoggedIn) return null;

  const footerGroups = [
    {
      title: "Learn",
      links: [
        { label: "All Courses", to: "/courses" },
        { label: "Learning Paths", to: "/learning-paths" },
        { label: "AI & Machine Learning", to: "/courses?category=ai" },
        { label: "Full-Stack Development", to: "/courses?category=fullstack" },
      ],
    },
    {
      title: "Practice",
      links: [
        { label: "DSA Sheet", to: "/dsa-sheet" },
        { label: "Coding Playground", to: "/playground" },
        { label: "Practice Arena", to: "/arena" },
        { label: "Quizzes", to: "/quizzes" },
      ],
    },
    {
      title: "Academy",
      links: [
        { label: "Pricing", to: "/pricing" },
        { label: "Enterprise Learning", to: "/enterprise" },
        { label: "Verify Certificate", to: "/verify" },
        { label: "Create Free Account", to: "/signup" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Help Center", to: "mailto:support@astra.edu" },
        { label: "Sign In", to: "/signin" },
        { label: "Course Catalog", to: "/courses" },
      ],
    },
  ];

  const featuredCourses = [
    {
      title: "Full-Stack React & Next.js",
      meta: "42 Lessons • Hands-on Projects",
      badge: "Bestseller",
      to: "/courses?q=React",
      accent:
        "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/20 dark:text-cyan-200",
    },
    {
      title: "System Design & Scalability",
      meta: "36 Lessons • Architecture Labs",
      badge: "Popular",
      to: "/courses?q=System%20Design",
      accent:
        "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/20 dark:text-violet-200",
    },
    {
      title: "GenAI, LLMs & RAG Pipelines",
      meta: "28 Lessons • Production AI",
      badge: "Trending",
      to: "/courses?category=ai",
      accent:
        "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-emerald-200",
    },
    {
      title: "DSA & Coding Interview Sheet",
      meta: "190+ Problems • Step-by-Step",
      badge: "Free Track",
      to: "/dsa-sheet",
      accent:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-amber-300/30 dark:bg-amber-500/20 dark:text-amber-200",
    },
  ];

  return (
    <footer
      className={`relative isolate overflow-hidden border-t border-indigo-100/90 bg-gradient-to-b from-[#faf9ff] via-white to-[#f4f2ff] text-slate-900 dark:border-white/10 dark:bg-gradient-to-b dark:from-[#0b1024] dark:via-[#080d1c] dark:to-[#050814] dark:text-white ${
        flushTop ? "mt-0" : "mt-8"
      }`}
    >
      {/* Subtle decorative ambient glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden">
        <div className="absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-[#4f35e5]/10 blur-3xl dark:bg-[#4f35e5]/20" />
        <div className="absolute -top-20 right-1/4 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl dark:bg-cyan-500/15" />
      </div>

      <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-10 sm:px-6 sm:pt-12 lg:px-8">
        {/* Top Student CTA Banner */}
        <div className="relative mb-12 overflow-hidden rounded-[24px] border border-indigo-200/80 bg-gradient-to-br from-[#f6f4ff] via-white to-[#eef6ff] px-6 py-8 shadow-[0_16px_42px_-16px_rgba(79,53,229,0.16)] dark:border-indigo-400/20 dark:bg-gradient-to-br dark:from-[#121936] dark:via-[#0f172a] dark:to-[#131f3b] dark:shadow-[0_20px_50px_-16px_rgba(0,0,0,0.65)] sm:px-8 sm:py-9 lg:flex lg:items-center lg:justify-between lg:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#4f35e5]/10 blur-3xl dark:bg-[#4f35e5]/25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-sky-400/10 blur-3xl dark:bg-cyan-400/15"
          />

          <div className="relative z-10 max-w-2xl text-center lg:text-left">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-200/90 bg-indigo-50/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4f35e5] dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Start Building Today
            </span>
            <h2 className="text-[22px] font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-[30px]">
              Turn what you learn into what you can build.
            </h2>
            <p className="mt-2 text-[13px] leading-6 text-slate-600 dark:text-slate-300 sm:text-sm">
              Pick a course, practice in live coding sandboxes, and ship portfolio-ready projects that move your engineering career forward.
            </p>
          </div>

          <div className="relative z-10 mt-6 flex shrink-0 flex-col justify-center gap-3 sm:flex-row lg:mt-0">
            <Link
              to="/courses"
              style={{ color: "#ffffff" }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4f35e5] to-[#6366f1] px-5 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(79,53,229,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#432bc9] hover:to-[#4f35e5]"
            >
              <span style={{ color: "#ffffff" }}>Explore courses</span>
              <span className="inline-flex" style={{ color: "#ffffff" }}><Icon name="arrow" size={16} /></span>
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4f35e5] hover:text-[#4f35e5] dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              <span className="text-slate-900 dark:text-white">Start learning free</span>
            </Link>
          </div>
        </div>

        {/* Popular Student Courses Strip inside Footer */}
        <div className="mb-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#4f35e5] to-sky-500" />
              <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-base">
                Popular Courses &amp; Student Tracks
              </h3>
            </div>
            <Link
              to="/courses"
              className="group inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white px-3.5 py-1.5 text-xs font-bold text-[#4f35e5] shadow-xs transition-all hover:border-[#4f35e5] hover:bg-indigo-50/70 dark:border-white/15 dark:bg-white/[0.06] dark:text-cyan-200 dark:hover:border-cyan-300/45"
            >
              <span>Browse all 500+ courses</span>
              <span className="inline-flex transition-transform duration-200 group-hover:translate-x-0.5"><Icon name="arrow" size={13} /></span>
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => (
              <Link
                key={course.title}
                to={course.to}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-xs backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#4f35e5]/45 hover:shadow-[0_14px_30px_-10px_rgba(79,53,229,0.2)] dark:border-white/12 dark:bg-white/[0.04] dark:hover:border-cyan-300/45 dark:hover:bg-white/[0.07]"
              >
                <div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${course.accent}`}
                  >
                    {course.badge}
                  </span>
                  <h4 className="mt-3 text-sm font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#4f35e5] dark:text-white dark:group-hover:text-cyan-200">
                    {course.title}
                  </h4>
                  <p className="mt-1 text-[11.5px] text-slate-500 dark:text-indigo-100/70">{course.meta}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#4f35e5] dark:text-cyan-300">
                  <span>Start learning</span>
                  <span className="inline-flex transition-transform duration-200 group-hover:translate-x-1"><Icon name="arrow" size={13} /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 border-b border-slate-200/80 pb-10 dark:border-white/10 sm:gap-x-6 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="col-span-2 flex flex-col items-center text-center md:items-start md:text-left lg:col-span-4">
            <Link to="/" className="mb-4 inline-flex items-center gap-3" aria-label="Astra Academy home">
              <AstraLogoMark size={44} />
              <span>
                <span className="block text-xl font-black tracking-tight text-slate-900 dark:text-white">Astra Academy</span>
                <span className="block text-xs font-bold tracking-wide text-[#4f35e5] dark:text-cyan-300">Learn. Practice. Build.</span>
              </span>
            </Link>
            <p className="max-w-md text-[13.5px] leading-6 text-slate-600 dark:text-white/75">
              Designed for students and lifelong learners: master real-world engineering through structured learning paths, hands-on coding challenges, guided projects, and verified certificates—all in one place.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.2)]" />
              All learning sandboxes operational
            </div>
          </div>

          {footerGroups.map((group) => (
            <nav
              key={group.title}
              aria-label={`${group.title} footer links`}
              className="flex min-w-0 flex-col items-start rounded-2xl border border-slate-200/80 bg-white/70 p-4 sm:border-0 sm:bg-transparent sm:p-0 lg:col-span-2 dark:border-white/10 dark:bg-white/[0.03] dark:sm:bg-transparent"
            >
              <h3 className="mb-3.5 flex items-center gap-2 text-[13px] font-extrabold tracking-tight text-slate-900 dark:text-white sm:mb-4 sm:text-sm">
                <span className="h-4 w-1 rounded-full bg-gradient-to-b from-[#4f35e5] to-sky-500" />
                {group.title}
              </h3>
              <ul className="w-full space-y-2.5 text-left">
                {group.links.map((item) => (
                  <li key={`${item.label}-${item.to}`}>
                    {item.to.startsWith("mailto:") ? (
                      <a
                        href={item.to}
                        className="inline-block break-words text-[12px] font-medium leading-5 text-slate-600 transition-all duration-150 hover:translate-x-0.5 hover:text-[#4f35e5] dark:text-white/70 dark:hover:text-cyan-200 sm:text-[13px]"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        className="inline-block break-words text-[12px] font-medium leading-5 text-slate-600 transition-all duration-150 hover:translate-x-0.5 hover:text-[#4f35e5] dark:text-white/70 dark:hover:text-cyan-200 sm:text-[13px]"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom Copyright & Quick Links */}
        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-medium text-slate-500 dark:text-white/60 sm:text-[13px]">
            © {new Date().getFullYear()} Astra Academy. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-white/70">
            <Link to="/courses" className="font-semibold transition-colors hover:text-[#4f35e5] dark:hover:text-white">Catalog</Link>
            <Link to="/pricing" className="font-semibold transition-colors hover:text-[#4f35e5] dark:hover:text-white">Pricing</Link>
            <Link to="/verify" className="font-semibold transition-colors hover:text-[#4f35e5] dark:hover:text-white">Certificates</Link>
            <a href="mailto:support@astra.edu" className="font-semibold transition-colors hover:text-[#4f35e5] dark:hover:text-white">Contact support</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Pill({ children, tone = "violet" }: { children: ReactNode; tone?: "violet" | "green" }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

function SectionHeader({ eyebrow, title, copy }: { eyebrow: string; title: ReactNode; copy: string }) {
  return (
    <div className="section-header">
      <Pill><Icon name="sparkles" size={14} /> {eyebrow}</Pill>
      <h2>{title}</h2>
      <p>{copy}</p>
    </div>
  );
}

export default function App() {
  return <HomePageView />;
}

function LegacyLandingBackup() {
  const navigate = useNavigate();
  const { dark } = useTheme();
  const { user, isLoggedIn } = useAuth();
  const { courses, enrollInCourse, isEnrolled } = useCourses();
  const [activeTab, setActiveTab] = useState("ai");
  const [annual, setAnnual] = useState(true);
  const [testimonial, setTestimonial] = useState(0);
  const [heroSearch, setHeroSearch] = useState("");
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);

  // If logged in, automatically show the appropriate dashboard view!
  if (isLoggedIn) {
    if (user?.role === "admin") {
      return <AdminCreatorHub />;
    }
    return <StudentDashboardPage />;
  }

  // Otherwise, render the public high-converting Astra Academy platform!
  return (
    <div className={`app ${dark ? "dark" : ""}`}>
      <div className="noise" />
      <SiteNav />

      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
          <div className="hero-copy">
            <Pill><span className="live-dot" /> Learn. Practice. Build. Grow. <Icon name="arrow" size={14} /></Pill>
            <h1>Don&apos;t just learn technology. <span>Build with it.</span></h1>
            <p>Master in-demand skills through interactive lessons, practical projects, coding challenges, and structured learning paths.</p>

            {/* Technology Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(heroSearch.trim() ? `/courses?q=${encodeURIComponent(heroSearch.trim())}` : "/courses");
              }}
              className="max-w-xl mx-auto mt-4 flex items-center gap-2 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm"
            >
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search DSA, System Design, AI, Java, React, English..."
                className="flex-1 px-3 py-2 bg-transparent text-xs sm:text-sm outline-none text-[var(--text)]"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#2863F2] text-white text-xs font-bold cursor-pointer">
                Search
              </button>
            </form>

            {/* Popular Technology Tags */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs">
              {["DSA", "System Design", "AI & LLMs", "Java 21", "React 19", "Technical English"].map((tag) => (
                <Link
                  key={tag}
                  to={`/courses?q=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] hover:border-[#2863F2] text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--text)] transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>

            <div className="hero-actions">
              <button className="button button-lg" onClick={() => navigate("/courses")}>Explore Courses <Icon name="arrow" /></button>
              <button className="button-secondary button-lg" onClick={() => navigate("/playground")}><span className="play"><Icon name="play" size={15} /></span> Try Playground</button>
            </div>
            <div className="micro-proof"><span><Icon name="check" size={14} /> Free Starter Courses</span><span><Icon name="check" size={14} /> Pattern-Wise DSA Sheet</span><span><Icon name="check" size={14} /> Verified Certificates</span></div>
          </div>

          {/* Interactive Classroom Hero Sandbox Preview */}
          <div className="w-full max-w-6xl mx-auto px-4 mt-8 relative">
            <HeroInteractiveGraph />

            {/* Subtle Floating Stat Badges Positioned Cleanly Beneath & Around */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
              <div className="px-4 py-2 rounded-2xl bg-[var(--surface)] border border-[var(--border-soft)] shadow-md flex items-center gap-2.5 text-xs">
                <span className="text-base">🔥</span>
                <span><strong>14-Day Streak</strong> <span className="text-[var(--muted)]">• +450 XP this week</span></span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-[var(--surface)] border border-[var(--border-soft)] shadow-md flex items-center gap-2.5 text-xs">
                <span className="text-base">🏆</span>
                <span><strong>Verified Certificate</strong> <span className="text-[var(--muted)]">• AI Systems Architect</span></span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-[var(--surface)] border border-[var(--border-soft)] shadow-md flex items-center gap-2.5 text-xs">
                <div className="avatar-stack flex -space-x-1.5">
                  <i className="w-5 h-5 rounded-full bg-blue-600 text-[9px] text-white flex items-center justify-center">AV</i>
                  <i className="w-5 h-5 rounded-full bg-sky-600 text-[9px] text-white flex items-center justify-center">JB</i>
                  <i className="w-5 h-5 rounded-full bg-emerald-500 text-[9px] text-white flex items-center justify-center">MS</i>
                </div>
                <span><strong>15,000+ Engineers</strong> <span className="text-[var(--muted)]">building now</span></span>
              </div>
            </div>
          </div>

          {/* Continuous Sliding Alumni Marquee */}
          <AlumniMarquee />
        </section>

        {/* Technology Categories & Career Learning Paths */}
        <section className="max-w-7xl mx-auto px-4 py-12 space-y-12">
          {/* Categories */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#2863F2]">Technology Categories</span>
                <h2 className="text-2xl font-black tracking-tight">Choose your engineering track</h2>
              </div>
              <Link to="/courses" className="text-xs font-bold text-[#2863F2] hover:underline">
                View All Categories →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: "DSA & Algorithms", icon: "🧩", q: "DSA" },
                { label: "System Design", icon: "🏗️", q: "System Design" },
                { label: "AI & ML", icon: "🤖", q: "AI" },
                { label: "Java Backend", icon: "☕", q: "Java" },
                { label: "React & Web", icon: "⚛️", q: "React" },
                { label: "Tech English", icon: "🗣️", q: "English" },
              ].map((cat) => (
                <Link
                  key={cat.label}
                  to={`/courses?q=${encodeURIComponent(cat.q)}`}
                  className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#2863F2] transition-all space-y-1.5"
                >
                  <div className="text-2xl">{cat.icon}</div>
                  <div className="text-xs font-extrabold">{cat.label}</div>
                </Link>
              ))}
            </div>
          </div>

          {/* Astra for Business */}
          <div className="p-6 sm:p-10 rounded-3xl bg-[var(--surface)] border border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#8466F5]/15 text-[#8466F5]">
                Astra for Business &amp; Enterprise
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Build stronger teams through continuous learning.
              </h2>
              <p className="text-sm text-[var(--muted)] max-w-2xl">
                Onboard engineers faster, assign tailored technical courses per employee, track module completion, and evaluate team readiness from one Enterprise Console.
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-semibold pt-1">
                <span className="px-3 py-1 rounded-lg bg-[var(--surface-soft)]">👥 Up to 50 Team Seats</span>
                <span className="px-3 py-1 rounded-lg bg-[var(--surface-soft)]">🎯 Per-Employee Course Assignment</span>
                <span className="px-3 py-1 rounded-lg bg-[var(--surface-soft)]">📊 Progress Analytics</span>
              </div>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                to="/pricing"
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#2863F2] to-[#8466F5] text-white text-xs font-extrabold shadow-lg"
              >
                Explore Business Plans →
              </Link>
            </div>
          </div>
        </section>

        {/* Featured Masterclasses Grid */}
        <section className="section features" id="features">
          <SectionHeader eyebrow="Curated Masterclasses" title={<>Built by industry leaders. <span className="gradient-text">Mastered by you.</span></>} copy="Every course is packed with architectural diagrams, production-grade projects, and portfolio-ready capstones." />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4 max-w-7xl mx-auto">
            {courses.slice(0, 4).map((c) => (
              <CourseCard
                key={c.id}
                course={c}
                isEnrolled={isEnrolled(c.id)}
                onPreview={(course) => setPreviewCourse(course)}
                onStartLearning={(course) => {
                  if (isEnrolled(course.id)) {
                    navigate(`/learn/${course.id}`);
                  } else {
                    setPreviewCourse(course);
                  }
                }}
              />
            ))}
          </div>
        </section>

        {/* Interactive Domain Showcase */}
        <section className="section showcase" id="solutions">
          <SectionHeader
            eyebrow="Domain Specializations"
            title={<>Deep dive into <span className="gradient-text">cutting-edge tech.</span></>}
            copy="Select a specialization to see hands-on curriculum breakdowns, module roadmaps, and production projects."
          />
          <div className="tabs" role="tablist">
            {courseTabs.map((tab) => (
              <button
                key={tab.id}
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon name={tab.icon} /> {tab.label}
              </button>
            ))}
          </div>

          {(() => {
            const domain = domainShowcaseData[activeTab] || domainShowcaseData.ai;
            return (
              <div className="showcase-shell">
                <div className="showcase-top">
                  <span className="font-bold">{domain.label} Masterclass Track</span>
                  <small className="font-bold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
                    Interactive Syllabus & Capstones
                  </small>
                </div>

                <div className="showcase-content" key={activeTab}>
                  {/* Left Column: Domain Details & Bullet Points */}
                  <div className="showcase-copy">
                    <Pill>
                      <Icon name={domain.icon} size={13} /> {domain.pill}
                    </Pill>
                    <h3>{domain.title}</h3>
                    <p>{domain.description}</p>
                    <ul>
                      {domain.points.map((point, idx) => (
                        <li key={idx}>
                          <Icon name="check" /> {point}
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => navigate(`/courses?category=${domain.categoryQuery}`)}
                      className="inline-link mt-2"
                    >
                      {domain.ctaLabel} <Icon name="arrow" />
                    </button>
                  </div>

                  {/* Right Column: Dynamic Module Roadmap & Tech Stack */}
                  <div className="showcase-dashboard flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4 pb-2 border-b border-[var(--border-soft)]">
                        <h4 className="text-xs font-black uppercase text-[var(--accent)] tracking-wider">
                          {domain.roadmapTitle}
                        </h4>
                        <span className="text-[11px] font-semibold text-[var(--muted)]">
                          {domain.statsText}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {domain.modules.map((mod, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border-soft)] hover:border-[var(--accent)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-bold text-[var(--text)]">
                              {mod.title}
                            </span>
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                              <span className="text-[10px] text-[var(--muted)] font-mono">
                                ⏱ {mod.duration}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${mod.tagClass}`}
                              >
                                {mod.tag}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tech Stack Badges */}
                    <div className="pt-3 border-t border-[var(--border-soft)] flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] text-[var(--muted)] font-bold uppercase mr-1">
                        Core Tech:
                      </span>
                      {domain.techTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border-soft)] text-[10px] font-mono text-[var(--text)] shadow-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* Testimonials */}
        <section className="section testimonials">
          <SectionHeader eyebrow="Alumni Success" title={<>Engineers who refuse to stand still <span className="gradient-text">choose Astra.</span></>} copy="Join thousands of developers advancing their careers with our project-driven curriculum." />
          <div className="testimonial-stage">
            <button className="carousel-button prev" onClick={() => setTestimonial((testimonial + testimonials.length - 1) % testimonials.length)} aria-label="Previous testimonial"><Icon name="arrow" /></button>
            <article className="quote-card" key={testimonial}>
              <div className="quote-mark">“</div>
              <div className="stars">★★★★★</div>
              <blockquote>{testimonials[testimonial].quote}</blockquote>
              <div className="quote-person"><span>{testimonials[testimonial].initials}</span><div><b>{testimonials[testimonial].name}</b><small>{testimonials[testimonial].role}</small></div><em>{testimonials[testimonial].company}</em></div>
            </article>
            <button className="carousel-button next" onClick={() => setTestimonial((testimonial + 1) % testimonials.length)} aria-label="Next testimonial"><Icon name="arrow" /></button>
          </div>
          <div className="carousel-dots">{testimonials.map((_, index) => <button key={index} className={testimonial === index ? "active" : ""} onClick={() => setTestimonial(index)} aria-label={`Show testimonial ${index + 1}`} />)}</div>
        </section>

        {/* Pricing */}
        <section className="section pricing" id="pricing">
          <SectionHeader eyebrow="Membership Plans" title={<>Invest in your career. <span className="gradient-text">Scale your impact.</span></>} copy="Start free or unlock the full library with an All-Access Pass." />
          <div className="billing-toggle"><span className={!annual ? "active" : ""}>Monthly</span><button onClick={() => setAnnual(!annual)} className={annual ? "on" : ""} aria-label="Toggle annual billing"><i /></button><span className={annual ? "active" : ""}>Annually</span><Pill tone="green">SAVE 20%</Pill></div>
          <div className="pricing-grid">
            {pricing.map((plan) => {
              const price = annual ? Math.round(plan.monthly * 0.8) : plan.monthly;
              return (
                <article className={`price-card ${plan.popular ? "popular" : ""}`} key={plan.name}>
                  {plan.popular && <span className="popular-tag"><Icon name="sparkles" size={13} /> MOST POPULAR</span>}
                  <div>
                    <span className="plan-icon"><Icon name={plan.name === "Starter Pass" ? "bolt" : plan.name === "Pro All-Access" ? "sparkles" : "globe"} /></span>
                    <h3>{plan.name}</h3>
                    <p>{plan.copy}</p>
                    <div className="price">
                      <sup>$</sup><b>{price}</b>
                      <span>/ month<br />billed {annual ? "annually" : "monthly"}</span>
                    </div>
                    <button
                      className={`w-full h-11 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer mt-5 shadow-xs ${plan.popular
                        ? "bg-blue-600 hover:bg-blue-700 text-white font-extrabold shadow-md shadow-blue-500/25 hover:scale-[1.01] active:scale-[0.99]"
                        : plan.name === "Team & Enterprise"
                          ? "bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/80 font-extrabold"
                          : "bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white"
                        }`}
                      onClick={() => navigate("/signup")}
                    >
                      <span>
                        {plan.name === "Team & Enterprise"
                          ? "Enroll Engineering Team"
                          : plan.popular
                            ? "Get Pro All-Access"
                            : "Start Free Trial"}
                      </span>
                      <Icon name="arrow" />
                    </button>
                  </div>
                  <div className="mt-6 pt-6 border-t border-[var(--border-soft)]">
                    <small className="feature-header">WHAT’S INCLUDED</small>
                    <ul>
                      {plan.features.map((feature) => (
                        <li key={feature}>
                          <span><Icon name="check" size={13} /></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Call to Action */}
        <section className="cta-section">
          <div className="cta-card">
            <div className="cta-grid" /><div className="cta-orb cta-orb-one" /><div className="cta-orb cta-orb-two" />
            <div className="cta-content">
              <Pill>ACCELERATE YOUR LEARNING</Pill>
              <h2>Your next tech breakthrough<br />starts today.</h2>
              <p>Join 150,000+ ambitious developers mastering AI and cloud engineering.<br />Start learning with free starter courses.</p>
              <form className="signup" onSubmit={(event) => { event.preventDefault(); navigate("/signup"); }}>
                <input type="email" placeholder="Enter your email address" aria-label="Email" required />
                <button className="button">Enroll Free <Icon name="arrow" /></button>
              </form>
              <div className="cta-proof"><span><Icon name="check" /> 3-Day Free Trial</span><span><Icon name="check" /> No credit card</span><span><Icon name="check" /> Full DSA Sheets</span></div>
            </div>
            <div className="cta-float"><span className="ai-mark"><Icon name="sparkles" /></span><div><b>Certificate Unlocked</b><small>AI Agent Systems Architect</small></div><span className="done"><Icon name="check" size={13} /></span></div>
          </div>
        </section>
      </main>

      {/* Course Preview Modal for Unenrolled Users */}
      <CoursePreviewModal
        course={previewCourse}
        isOpen={!!previewCourse}
        onClose={() => setPreviewCourse(null)}
        onEnroll={(courseId) => {
          enrollInCourse(courseId);
          navigate(`/learn/${courseId}`);
        }}
      />

      <SiteFooter />
    </div>
  );
}
