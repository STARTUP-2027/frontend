"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Braces,
  Check,
  Cloud,
  Code2,
  Copy,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  GraduationCap,
  Layers3,
  Leaf,
  LockKeyhole,
  Network,
  Palette,
  Play,
  Server,
  Shield,
  Sparkles,
  Star,
  Terminal,
  Trophy,
  Workflow,
  Zap,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { useCourses, type Course } from "./context/CourseContext";
import { SiteFooter, SiteNav } from "../App";
import CourseAdventureBanner from "./components/CourseAdventureBanner";
import CareerSkillsSection from "./components/CareerSkillsSection";
import HomeHeroSection from "./components/HomeHeroSection";
import PromoShowcaseBanner from "./components/PromoShowcaseBanner";
import UpcomingCoursesFallback from "./components/UpcomingCoursesFallback";

const TECHNOLOGIES = [
  { label: "Java", icon: CoffeeIcon, to: "/courses?q=Java", className: "bg-rose-50 text-rose-600" },
  { label: "Python", icon: Braces, to: "/courses?q=Python", className: "bg-indigo-50 text-indigo-600" },
  { label: "JavaScript", icon: Code2, to: "/courses?q=JavaScript", className: "bg-amber-50 text-amber-700" },
  { label: "React", icon: Zap, to: "/courses?q=React", className: "bg-violet-50 text-violet-600" },
  { label: "Angular", icon: Shield, to: "/courses?q=Angular", className: "bg-red-50 text-red-600" },
  { label: "Spring Boot", icon: Leaf, to: "/courses?q=Spring%20Boot", className: "bg-emerald-50 text-emerald-700" },
  { label: "Docker", icon: Layers3, to: "/courses?q=Docker", className: "bg-blue-50 text-blue-600" },
  { label: "Kubernetes", icon: Network, to: "/courses?q=Kubernetes", className: "bg-indigo-50 text-indigo-600" },
  { label: "AI/ML", icon: Cpu, to: "/courses?category=ai", className: "bg-violet-50 text-violet-600" },
  { label: "Cloud", icon: Cloud, to: "/courses?category=devops", className: "bg-sky-50 text-sky-600" },
  { label: "TypeScript", icon: FileCode2, to: "/courses?q=TypeScript", className: "bg-blue-50 text-blue-700" },
  { label: "Next.js", icon: Globe, to: "/courses?q=Next.js", className: "bg-slate-100 text-slate-800" },
  { label: "Node.js", icon: Server, to: "/courses?q=Node.js", className: "bg-lime-50 text-lime-700" },
  { label: "Go", icon: Terminal, to: "/courses?q=Go", className: "bg-cyan-50 text-cyan-700" },
  { label: "PostgreSQL", icon: Database, to: "/courses?q=PostgreSQL", className: "bg-sky-50 text-sky-700" },
  { label: "System Design", icon: Workflow, to: "/courses?q=System%20Design", className: "bg-purple-50 text-purple-600" },
  { label: "DSA", icon: GitBranch, to: "/courses?q=DSA", className: "bg-emerald-50 text-emerald-700" },
  { label: "Cybersecurity", icon: LockKeyhole, to: "/courses?category=security", className: "bg-rose-50 text-rose-600" },
  { label: "GenAI & LLMs", icon: Sparkles, to: "/courses?q=LLM", className: "bg-fuchsia-50 text-fuchsia-600" },
  { label: "UI/UX Design", icon: Palette, to: "/courses?category=design", className: "bg-pink-50 text-pink-600" },
];

const ENTERPRISE_SLIDES = [
  {
    badge: "Astra for Teams",
    title: "Upskill your engineering team with Astra Academy",
    desc: "Track cohort progress, run role-based skill assessments, and close critical architecture gaps faster.",
    statLabel: "94% Completion",
    statSub: "Across 120+ orgs",
    cta: "Explore Enterprise Solutions",
    to: "/enterprise",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80",
  },
  {
    badge: "Live Assessments",
    title: "Benchmark React, System Design & AI readiness",
    desc: "Auto-graded coding sandboxes and interview scorecards built for fast-scaling engineering teams.",
    statLabel: "10K+ Labs",
    statSub: "Real-world scenarios",
    cta: "View Assessment Suite",
    to: "/enterprise",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80",
  },
  {
    badge: "Dedicated Mentors",
    title: "Custom AI, Cloud & Kubernetes bootcamps",
    desc: "Tailored 6-week sprint tracks with live code reviews and verified enterprise certifications.",
    statLabel: "24/7 Support",
    statSub: "Dedicated solutions team",
    cta: "Book Team Demo",
    to: "/enterprise",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
  },
];

const LEARNER_REVIEWS = [
  {
    quote: "Astra Academy helped me crack FAANG interviews. The content is amazing!",
    name: "Aman Sharma",
    role: "SDE @ Google",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&h=240&q=80",
  },
  {
    quote: "The React and system design courses took my skills to the next level.",
    name: "Priya Verma",
    role: "Full Stack Engineer",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&h=240&q=80",
  },
  {
    quote: "Structured learning paths and daily practice made preparation simple.",
    name: "Rohan Mehta",
    role: "SDE @ Microsoft",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=80",
  },
  {
    quote: "Hands-on coding labs and mock sheets gave me real interview confidence.",
    name: "Neha Kapoor",
    role: "Frontend Lead @ Razorpay",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=80",
  },
];

interface CodeLine {
  num: string;
  parts: Array<{ text: string; cls: string }>;
}

const PLAYGROUND_SNIPPETS: Record<
  "java" | "python" | "js",
  {
    label: string;
    runtime: string;
    file: string;
    command: string;
    plainCode: string;
    lines: CodeLine[];
    output: string[];
    time: string;
  }
> = {
  java: {
    label: "Java",
    runtime: "JDK 21",
    file: "CourseTracker.java",
    command: "java CourseTracker.java",
    plainCode: `public class CourseTracker {\n  public static void main(String[] args) {\n    int done = 10, total = 12;\n    int pct = (done * 100) / total;\n    System.out.println("DSA Track: " + pct + "%");\n  }\n}`,
    lines: [
      { num: "1", parts: [{ text: "public class ", cls: "text-violet-300" }, { text: "CourseTracker", cls: "text-cyan-300" }, { text: " {", cls: "text-slate-300" }] },
      { num: "2", parts: [{ text: "  public static void ", cls: "text-violet-300" }, { text: "main", cls: "text-amber-200" }, { text: "(String[] args) {", cls: "text-slate-300" }] },
      { num: "3", parts: [{ text: "    int ", cls: "text-violet-300" }, { text: "done = ", cls: "text-slate-200" }, { text: "10", cls: "text-emerald-300" }, { text: ", total = ", cls: "text-slate-200" }, { text: "12", cls: "text-emerald-300" }, { text: ";", cls: "text-slate-300" }] },
      { num: "4", parts: [{ text: "    int ", cls: "text-violet-300" }, { text: "pct = (done * ", cls: "text-slate-200" }, { text: "100", cls: "text-emerald-300" }, { text: ") / total;", cls: "text-slate-200" }] },
      { num: "5", parts: [{ text: "    System.out.", cls: "text-slate-200" }, { text: "println", cls: "text-cyan-300" }, { text: '("DSA: " + pct + "%");', cls: "text-amber-200" }] },
      { num: "6", parts: [{ text: "  }", cls: "text-slate-300" }] },
      { num: "7", parts: [{ text: "}", cls: "text-slate-300" }] },
    ],
    output: ["DSA: 83% Complete", "2 lessons left to Certificate"],
    time: "14ms",
  },
  python: {
    label: "Python",
    runtime: "Python 3.12",
    file: "ai_course_eval.py",
    command: "python3 ai_course_eval.py",
    plainCode: `modules = ["Vectors", "RAG", "Agents"]\nscores = [96, 94, 98]\navg = sum(scores) // len(modules)\nprint(f"AI & ML: {avg}% Mastery")\nprint("Status: Capstone Ready")`,
    lines: [
      { num: "1", parts: [{ text: "modules", cls: "text-slate-200" }, { text: " = [", cls: "text-slate-300" }, { text: '"Vectors", "RAG", "Agents"', cls: "text-amber-200" }, { text: "]", cls: "text-slate-300" }] },
      { num: "2", parts: [{ text: "scores", cls: "text-slate-200" }, { text: " = [", cls: "text-slate-300" }, { text: "96, 94, 98", cls: "text-emerald-300" }, { text: "]", cls: "text-slate-300" }] },
      { num: "3", parts: [{ text: "avg", cls: "text-slate-200" }, { text: " = ", cls: "text-slate-300" }, { text: "sum", cls: "text-cyan-300" }, { text: "(scores) // ", cls: "text-slate-200" }, { text: "len", cls: "text-cyan-300" }, { text: "(modules)", cls: "text-slate-200" }] },
      { num: "4", parts: [{ text: "print", cls: "text-cyan-300" }, { text: '(f"AI & ML: {avg}% Mastery")', cls: "text-amber-200" }] },
      { num: "5", parts: [{ text: "print", cls: "text-cyan-300" }, { text: '("Status: Capstone Ready")', cls: "text-amber-200" }] },
    ],
    output: ["AI & ML: 96% Mastery", "Status: Capstone Ready"],
    time: "11ms",
  },
  js: {
    label: "JavaScript",
    runtime: "Node 22",
    file: "roadmapProgress.js",
    command: "node roadmapProgress.js",
    plainCode: `const courses = ["React", "Next", "Node"];\nconst xp = courses.length * 150;\nconst rank = xp >= 400 ? "Pro" : "Core";\nconsole.log(\`Full-Stack XP: \${xp}\`);\nconsole.log(\`Rank: \${rank} • 3/3 Done\`);`,
    lines: [
      { num: "1", parts: [{ text: "const ", cls: "text-violet-300" }, { text: "courses = [", cls: "text-slate-200" }, { text: '"React", "Next", "Node"', cls: "text-amber-200" }, { text: "];", cls: "text-slate-300" }] },
      { num: "2", parts: [{ text: "const ", cls: "text-violet-300" }, { text: "xp = courses.length * ", cls: "text-slate-200" }, { text: "150", cls: "text-emerald-300" }, { text: ";", cls: "text-slate-300" }] },
      { num: "3", parts: [{ text: "const ", cls: "text-violet-300" }, { text: "rank = xp >= ", cls: "text-slate-200" }, { text: "400", cls: "text-emerald-300" }, { text: ' ? "Pro" : "Core"', cls: "text-amber-200" }, { text: ";", cls: "text-slate-300" }] },
      { num: "4", parts: [{ text: "console.", cls: "text-slate-200" }, { text: "log", cls: "text-cyan-300" }, { text: "(`Full-Stack XP: ${xp}`);", cls: "text-amber-200" }] },
      { num: "5", parts: [{ text: "console.", cls: "text-slate-200" }, { text: "log", cls: "text-cyan-300" }, { text: "(`Rank: ${rank} • 3/3 Done`);", cls: "text-amber-200" }] },
    ],
    output: ["Full-Stack XP: 450", "Rank: Pro • 3/3 Done"],
    time: "8ms",
  },
};

const LEARNING_ROADMAPS = [
  {
    id: "fullstack",
    title: "Full-Stack Developer Roadmap",
    meta: "12 courses • 8 projects",
    badge: "Full-Stack",
    nodes: ["UI", "<>", "{}", "⚡"],
    icon: Layers3,
    to: "/learning-paths",
  },
  {
    id: "ai",
    title: "AI & Machine Learning Roadmap",
    meta: "10 courses • 6 projects",
    badge: "AI & ML",
    nodes: ["py", "ML", "RAG", "⚡"],
    icon: Sparkles,
    to: "/learning-paths",
  },
  {
    id: "devops",
    title: "DevOps Engineer Roadmap",
    meta: "9 courses • 5 projects",
    badge: "DevOps",
    nodes: ["sh", "🐳", "K8s", "⚡"],
    icon: Cloud,
    to: "/learning-paths",
  },
] as const;

function CourseRoadmapJourney({ activeRoadmap }: { activeRoadmap: (typeof LEARNING_ROADMAPS)[number] }) {
  const [n1, n2, n3, n4] = activeRoadmap.nodes;
  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <svg
        viewBox="0 0 260 150"
        className="h-[138px] w-[238px] overflow-visible drop-shadow-sm sm:h-[154px] sm:w-[264px]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="lpMeadowMist" cx="50%" cy="56%" r="50%">
            <stop offset="0%" stopColor="#86EFAC" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#22C55E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lpPadTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="55%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
          <linearGradient id="lpRoadPath" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="50%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#86EFAC" />
          </linearGradient>
          <linearGradient id="lpPeakLit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BBF7D0" />
            <stop offset="45%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id="lpPeakShade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>

        <ellipse cx="132" cy="84" rx="116" ry="56" fill="url(#lpMeadowMist)" />

        <path
          d="M 48 104 C 14 70, 32 34, 92 26"
          fill="none"
          stroke="#166534"
          strokeOpacity="0.35"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />
        <path
          d="M 116 66 C 174 52, 226 84, 212 118 C 194 140, 118 140, 74 126"
          fill="none"
          stroke="#166534"
          strokeOpacity="0.35"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />
        <path
          d="M 96 92 C 138 112, 198 110, 224 88"
          fill="none"
          stroke="#15803D"
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeDasharray="2.5 3.5"
        />

        {/* 3D Sculpted Summit Peak & Waving Flag */}
        <g transform="translate(0, 2)">
          <ellipse cx="198" cy="64" rx="34" ry="8" fill="rgba(20,83,45,0.22)" />
          <path d="M 164 62 Q 186 52 198 20 L 201 66 Q 182 67 164 62 Z" fill="url(#lpPeakLit)" />
          <path d="M 198 20 Q 212 52 234 62 Q 216 68 201 66 Z" fill="url(#lpPeakShade)" />
          <path
            d="M 198 20 L 194 42 L 201 58"
            fill="none"
            stroke="#ECFDF5"
            strokeOpacity="0.6"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <rect x="197" y="4" width="2.2" height="17" rx="1" fill="#14532D" />
          <circle cx="198.1" cy="20" r="2.6" fill="#4ADE80" stroke="#14532D" strokeWidth="1" />
          <path
            className="course-flag-wave"
            d="M 199 4.5 Q 210 2.5 220 5.5 L 214 9.5 L 220 13.5 Q 210 11 199 13 Z"
            fill="#22C55E"
            stroke="#14532D"
            strokeWidth="0.9"
          />
        </g>

        {/* Smooth S-Curve Winding Course Path */}
        <path
          d="M 68 119 C 122 126, 178 116, 166 93 C 154 71, 68 74, 82 54 C 95 36, 152 38, 180 56"
          fill="none"
          stroke="#14532D"
          strokeWidth="13"
          strokeLinecap="round"
          transform="translate(0, 3.5)"
        />
        <path
          d="M 68 119 C 122 126, 178 116, 166 93 C 154 71, 68 74, 82 54 C 95 36, 152 38, 180 56"
          fill="none"
          stroke="url(#lpRoadPath)"
          strokeWidth="10.5"
          strokeLinecap="round"
        />
        <path
          className="course-route-pulse"
          d="M 68 119 C 122 126, 178 116, 166 93 C 154 71, 68 74, 82 54 C 95 36, 152 38, 180 56"
          fill="none"
          stroke="#ECFDF5"
          strokeOpacity="0.88"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 14"
        />

        {/* Course Milestone Nodes */}
        {[
          { cx: 42, cy: 56, tag: n1 },
          { cx: 83, cy: 55, tag: n2 },
          { cx: 165, cy: 96, tag: n3 },
          { cx: 212, cy: 112, tag: n4 },
        ].map((node, idx) => (
          <g key={idx}>
            <circle cx={node.cx} cy={node.cy} r="8" fill="#DCFCE7" stroke="#22C55E" strokeWidth="1.6" />
            <text
              x={node.cx}
              y={node.cy + 2.3}
              textAnchor="middle"
              fontSize="6"
              fontWeight="800"
              fontFamily="monospace"
              fill="#14532D"
            >
              {node.tag}
            </text>
          </g>
        ))}

        {/* Bottom-Left 3D Launch Pad */}
        <g transform="translate(48, 114)">
          <ellipse cx="0" cy="6" rx="30" ry="13.5" fill="rgba(20,83,45,0.25)" />
          <ellipse cx="0" cy="4" rx="28" ry="12.5" fill="#14532D" />
          <ellipse cx="0" cy="0" rx="28" ry="12.5" fill="url(#lpPadTop)" stroke="#BBF7D0" strokeWidth="1.1" />
          <ellipse cx="0" cy="0" rx="19" ry="8" fill="#052E16" fillOpacity="0.35" />
          <g className="course-pad-float">
            <rect x="-11" y="-9" width="22" height="13" rx="3.5" fill="#ECFDF5" stroke="#16A34A" strokeWidth="1.5" />
            <text x="0" y="0.5" textAnchor="middle" fontSize="7.8" fontWeight="900" fontFamily="monospace" fill="#15803D">
              &lt;/&gt;
            </text>
          </g>
        </g>
      </svg>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[10px] font-bold text-emerald-700 shadow-xs dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        {activeRoadmap.badge} Track • {activeRoadmap.meta}
      </span>
    </div>
  );
}

function CoffeeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M5 8h11v7a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8Z" />
      <path d="M16 10h2a3 3 0 0 1 0 6h-3M8 3v2M12 3v2" />
    </svg>
  );
}

function SectionHeading({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle: string;
  href?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-6 w-1 rounded-full bg-[#4f35e5]" />
          <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[var(--text)]">{title}</h2>
        </div>
        <p className="mt-1 pl-[14px] text-[12px] text-[var(--muted)]">{subtitle}</p>
      </div>
      {href && (
        <Link to={href} className="mb-0.5 inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#4f35e5] hover:underline">
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

const COURSE_HOVER_PREVIEWS = [
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=900&q=80",
];

function CourseCard({ course, owned, index = 0 }: { course: Course; owned: boolean; index?: number }) {
  const primaryImage = course.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=700";
  const hoverImage = COURSE_HOVER_PREVIEWS[index % COURSE_HOVER_PREVIEWS.length];

  return (
    <Link
      to={owned ? `/learn/${course.id}` : `/courses/${course.id}`}
      className="group isolate flex min-w-[245px] flex-col justify-between overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-all duration-300 sm:min-w-0 hover:-translate-y-1 hover:border-[#7c6ef2] hover:shadow-[0_14px_32px_rgba(79,53,229,0.12)]"
    >
      <div>
        <div className="relative isolate h-[168px] overflow-hidden rounded-t-[15px] bg-slate-950 [transform:translateZ(0)]">
          <img
            src={primaryImage}
            alt={course.title}
            className="h-full w-full object-cover transition-all duration-500 ease-out group-hover:-translate-x-3 group-hover:-translate-y-1 group-hover:scale-105"
          />
          {/* Secondary preview image sliding in from bottom to left on hover */}
          <img
            src={hoverImage}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full translate-x-6 translate-y-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
          {course.featured && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-100/95 px-2.5 py-1 text-[9.5px] font-bold text-amber-900 shadow-sm">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> Bestseller
            </span>
          )}
          <span className="absolute bottom-3 left-3 rounded-full bg-white/15 px-2.5 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-md opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Preview Course
          </span>
          <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-[9.5px] font-bold text-white backdrop-blur-sm">
            {course.duration}
          </span>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <b>{course.rating}</b>
              <span className="text-[var(--muted)]">({course.studentsCount.toLocaleString()})</span>
            </span>
            <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-[#4f35e5] dark:bg-indigo-500/15 dark:text-indigo-300">
              {course.level}
            </span>
          </div>
          <h3 className="mt-2 line-clamp-2 min-h-[40px] text-[14px] font-bold leading-[20px] text-[var(--text)] transition-colors group-hover:text-[#4f35e5]">
            {course.title}
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {course.skills.slice(0, 3).map((skill) => (
              <span key={skill} className="rounded-full border border-[var(--border)] bg-[var(--elevated)] px-2.5 py-0.5 text-[9.5px] font-medium text-[var(--muted)]">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3">
        <span
          style={{ color: "#ffffff" }}
          className="rounded-full bg-[#4f35e5] px-3.5 py-1.5 text-[11px] font-bold text-white transition group-hover:bg-[#4029c7]"
        >
          {owned ? "Continue" : "Enroll Now"}
        </span>
        <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--text)] transition-colors group-hover:text-[#4f35e5]">
          View Details <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export default function HomePageView() {
  const { isLoggedIn } = useAuth();
  const { courses, isEnrolled } = useCourses();
  const testimonialTrackRef = useRef<HTMLDivElement>(null);
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [enterpriseSlide, setEnterpriseSlide] = useState(0);
  const activeEnterprise = ENTERPRISE_SLIDES[enterpriseSlide];

  useEffect(() => {
    const id = window.setInterval(() => {
      setEnterpriseSlide((s) => (s + 1) % ENTERPRISE_SLIDES.length);
    }, 10000);
    return () => window.clearInterval(id);
  }, []);
  const [activeRoadmapId, setActiveRoadmapId] = useState<(typeof LEARNING_ROADMAPS)[number]["id"]>("fullstack");
  const [language, setLanguage] = useState<keyof typeof PLAYGROUND_SNIPPETS>("js");
  const [outputLines, setOutputLines] = useState<string[]>(PLAYGROUND_SNIPPETS.js.output);
  const [execTime, setExecTime] = useState<string>(PLAYGROUND_SNIPPETS.js.time);
  const [runCount, setRunCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const popularCourses = useMemo(
    () => [...courses].sort((a, b) => b.studentsCount - a.studentsCount).slice(0, 4),
    [courses],
  );

  const activeRoadmap = LEARNING_ROADMAPS.find((r) => r.id === activeRoadmapId) ?? LEARNING_ROADMAPS[0];
  const currentSnippet = PLAYGROUND_SNIPPETS[language];

  const scrollToReview = (index: number) => {
    const track = testimonialTrackRef.current;
    const card = track?.querySelector<HTMLElement>("[data-review-card]");

    if (!track || !card) return;

    track.scrollTo({
      left: index * (card.offsetWidth + 16),
      behavior: "smooth",
    });
    setActiveReviewIndex(index);
  };

  const handleLanguageChange = (nextLang: keyof typeof PLAYGROUND_SNIPPETS) => {
    setLanguage(nextLang);
    setOutputLines(PLAYGROUND_SNIPPETS[nextLang].output);
    setExecTime(PLAYGROUND_SNIPPETS[nextLang].time);
    setCopiedCode(false);
  };

  const runCode = () => {
    setIsRunning(true);
    window.setTimeout(() => {
      setOutputLines(currentSnippet.output);
      setExecTime(currentSnippet.time);
      setRunCount((c) => c + 1);
      setIsRunning(false);
    }, 180);
  };

  const copySnippet = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(currentSnippet.plainCode).catch(() => { });
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1400);
  };

  return (
    <div className="home-page min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SiteNav />

      <div className="w-full pt-[72px]">
        <HomeHeroSection seamless />
        <PromoShowcaseBanner />
      </div>

      <main className="mx-auto flex w-full max-w-[1340px] flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">

        {/* Technology grid */}
        <section id="technologies" className="flex flex-col gap-4">
          <SectionHeading title="Explore by Technology" subtitle="" href="/courses" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {TECHNOLOGIES.map(({ label, icon: TechIcon, to, className }) => (
              <Link key={label} to={to} className="flex h-[94px] flex-col items-center justify-center gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] text-center shadow-sm transition hover:-translate-y-0.5 hover:border-[#9b91ef]">
                <span className={`grid h-10 w-10 place-items-center rounded-[10px] ${className}`}>
                  <TechIcon className="h-5 w-5" />
                </span>
                <span className="text-[11px] font-bold">{label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular courses */}
        <section id="courses" className="flex flex-col gap-4">
          <SectionHeading title="Popular Courses" subtitle="Most loved courses by our learners" href="/courses?sort=popular" />
          {popularCourses.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
              {popularCourses.map((course, idx) => (
                <CourseCard key={course.id} course={course} owned={isLoggedIn && isEnrolled(course.id)} index={idx} />
              ))}
            </div>
          ) : (
            <UpcomingCoursesFallback
              browseHref="/courses?sort=popular"
              heading="Popular courses are loading soon"
              subtext="Preview our upcoming flagship tracks or explore the full Astra Academy catalog."
            />
          )}
        </section>

        {/* Learning paths and playground */}
        <section id="playground" className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Learning Paths" subtitle="Structured learning journeys to master skills" href="/learning-paths" />
            <div className="grid h-full grid-cols-12 items-center gap-4 rounded-[16px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] via-[#f8fafc] to-[#ecfdf5] p-4 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
              <div className="col-span-12 flex flex-col gap-2.5 sm:col-span-7">
                {LEARNING_ROADMAPS.map((roadmap) => {
                  const PathIcon = roadmap.icon;
                  const isActive = roadmap.id === activeRoadmapId;
                  return (
                    <Link
                      key={roadmap.id}
                      to={roadmap.to}
                      onMouseEnter={() => setActiveRoadmapId(roadmap.id)}
                      onFocus={() => setActiveRoadmapId(roadmap.id)}
                      className={`group flex items-center justify-between gap-3 rounded-[12px] border bg-[var(--surface)] p-3 shadow-xs transition ${isActive
                        ? "border-[#4f35e5] ring-2 ring-[#4f35e5]/10"
                        : "border-[var(--border)] hover:border-[#9b91ef]"
                        }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] transition ${isActive
                            ? "bg-[#4f35e5] text-white"
                            : "bg-[#eeecff] text-[#4f35e5] dark:bg-indigo-500/20 dark:text-indigo-300"
                            }`}
                        >
                          <PathIcon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <b className="block truncate text-[12.5px] text-[var(--text)]">{roadmap.title}</b>
                          <small className="text-[10.5px] text-[var(--muted)]">{roadmap.meta}</small>
                        </span>
                      </span>
                      <ArrowRight
                        className={`h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${isActive ? "text-[#4f35e5]" : "text-[var(--muted)]"
                          }`}
                      />
                    </Link>
                  );
                })}
              </div>
              <div className="hidden items-center justify-center sm:col-span-5 sm:flex">
                <CourseRoadmapJourney activeRoadmap={activeRoadmap} />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5"><span className="h-6 w-1 rounded-full bg-[#4f35e5]" /><h2 className="text-[20px] font-bold">Hands-on Coding Playground</h2></div>
                <p className="mt-1 pl-[14px] text-[12px] text-[var(--muted)]">Code, practice and get instant feedback</p>
              </div>
              <Link
                to="/playground"
                style={{ color: "#ffffff" }}
                className="mb-0.5 inline-flex items-center gap-1.5 rounded-full bg-[#4f35e5] px-4 py-2 text-[11px] font-bold shadow-xs transition hover:bg-[#432bc9]"
              >
                <span className="text-white">Try Playground</span>
                <ArrowRight className="h-3.5 w-3.5 text-white" />
              </Link>
            </div>
            <div className="grid h-full min-h-[246px] overflow-hidden rounded-[18px] border border-[var(--border)] bg-[var(--surface)] shadow-[0_10px_30px_rgba(15,23,42,0.06)] dark:shadow-none sm:grid-cols-12">
              {/* Left IDE Code Pane */}
              <div className="flex flex-col justify-between bg-[#0f1224] text-slate-100 sm:col-span-7">
                {/* Top IDE Tab & Language Switcher Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#161a33] px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-300/90" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                    </span>
                    <div className="ml-1 flex items-center rounded-lg bg-[#0b0e1d] p-0.5" role="tablist" aria-label="Playground language">
                      {(["java", "python", "js"] as const).map((langKey) => {
                        const active = language === langKey;
                        return (
                          <button
                            key={langKey}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => handleLanguageChange(langKey)}
                            className={`rounded-md px-2.5 py-1 text-[10.5px] font-bold transition ${active
                              ? "bg-[#4f35e5] text-white shadow-xs"
                              : "text-slate-400 hover:text-white"
                              }`}
                          >
                            {PLAYGROUND_SNIPPETS[langKey].label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden font-mono text-[10.5px] text-slate-300 xl:inline">
                      {currentSnippet.file}
                    </span>
                    <button
                      type="button"
                      onClick={copySnippet}
                      aria-label="Copy code snippet"
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Syntax-Highlighted Code Body */}
                <div className="flex-1 px-3.5 py-3.5 font-mono text-[11px] leading-6 sm:text-[11.5px]">
                  {currentSnippet.lines.map((line) => (
                    <div key={line.num} className="flex items-center gap-3 rounded px-1 hover:bg-white/[0.03]">
                      <span className="w-4 shrink-0 select-none border-r border-white/10 pr-2.5 text-right text-[10px] text-slate-500">
                        {line.num}
                      </span>
                      <span className="min-w-0 overflow-x-auto whitespace-nowrap">
                        {line.parts.map((part, idx) => (
                          <span key={idx} className={part.cls}>
                            {part.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom Action Footer */}
                <div className="flex items-center justify-between border-t border-white/10 bg-[#14182e]/80 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-[10.5px] text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="font-mono">{currentSnippet.runtime}</span>
                    <span className="hidden text-slate-600 sm:inline">•</span>
                    <span className="hidden sm:inline">{currentSnippet.file}</span>
                  </div>
                  <button
                    type="button"
                    onClick={runCode}
                    disabled={isRunning}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#4f35e5] to-[#6366f1] px-4 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98] disabled:opacity-75"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    {isRunning ? "Running..." : "Run Code"}
                  </button>
                </div>
              </div>

              {/* Right Console / Test Output Pane */}
              <div className="flex flex-col justify-between border-t border-[var(--border)] bg-[var(--surface)] p-4 sm:col-span-5 sm:border-l sm:border-t-0">
                <div>
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                      <Terminal className="h-3.5 w-3.5 text-[#4f35e5]" aria-hidden="true" />
                      Console
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9.5px] font-extrabold text-emerald-600 dark:text-emerald-400">
                        PASSED
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-[var(--elevated)] px-2 py-0.5 font-mono text-[9.5px] font-bold text-[var(--text)]">
                        {execTime}
                      </span>
                    </div>
                  </div>

                  {/* Terminal Output Box */}
                  <div
                    key={`${language}-${runCount}`}
                    className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--elevated)]/70 p-3 font-mono text-[11px] leading-5"
                  >
                    <div className="mb-2 flex items-center gap-1.5 text-[10px] text-[var(--muted)]">
                      <span className="font-bold text-[#4f35e5]">$</span>
                      <span className="truncate">{currentSnippet.command}</span>
                    </div>
                    <div className="space-y-1.5">
                      {outputLines.map((line) => (
                        <div key={line} className="flex items-start gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
                          <span className="shrink-0 text-emerald-500">&gt;</span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Check Status */}
                <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-[10.5px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    2/2 checks passed
                  </span>
                  <span className="font-mono text-[10px] text-[var(--muted)]">Exit 0</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CareerSkillsSection />

        {/* Projects and arena */}
        <section id="arena" className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Build Real-World Projects" subtitle="Apply what you learn by building production apps" href="/courses" />
            <div className="grid h-full grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { title: "E-Commerce Website", stack: "React · Stripe", badge: "Easy", meta: "3h", icon: Layers3, tone: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300", badgeTone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
                { title: "AI Chatbot with RAG", stack: "Python · OpenAI", badge: "Medium", meta: "5h", icon: Sparkles, tone: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300", badgeTone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
                { title: "Microservices Architecture", stack: "Docker · Redis", badge: "Advanced", meta: "8h", icon: Network, tone: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300", badgeTone: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" },
              ].map(({ title, stack, badge, meta, icon: ProjectIcon, tone, badgeTone }) => (
                <Link
                  key={title}
                  to="/courses"
                  className="group flex flex-col justify-between gap-4 rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7c6ef2] hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`grid h-10 w-10 place-items-center rounded-[11px] ${tone}`}>
                      <ProjectIcon className="h-5 w-5" />
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${badgeTone}`}>
                      {badge}
                    </span>
                  </div>
                  <div>
                    <b className="block text-[12.5px] leading-snug text-[var(--text)] group-hover:text-[#4f35e5]">{title}</b>
                    <small className="mt-1 block text-[10.5px] text-[var(--muted)]">{stack} · {meta}</small>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-[10.5px] font-semibold text-[#4f35e5]">
                    <span>Build Project</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Practice Arena" subtitle="Challenge yourself with daily problems & contests" href="/arena" />
            <div className="grid h-full grid-cols-12 gap-3 rounded-[16px] border border-[var(--border)] bg-[var(--elevated)] p-4">
              <Link
                to="/arena"
                style={{ color: "#ffffff" }}
                className="group relative col-span-12 flex flex-col justify-between overflow-hidden rounded-[14px] bg-gradient-to-br from-[#4f35e5] via-[#522ee7] to-[#3730a3] p-5 text-white shadow-md sm:col-span-8"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Daily Challenge
                  </span>
                  <span className="text-[10.5px] font-semibold text-white/90">15 mins</span>
                </div>
                <div className="my-3 flex items-center gap-3.5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-amber-100 text-amber-800 shadow-sm">
                    <Trophy className="h-6 w-6" />
                  </span>
                  <div>
                    <b style={{ color: "#ffffff" }} className="block text-[14px] leading-snug text-white">Daily Coding Challenge</b>
                    <small style={{ color: "rgba(255,255,255,0.88)" }} className="mt-0.5 block text-[11px] text-white/90">Solve today&apos;s problem and keep your streak alive.</small>
                  </div>
                </div>
                <span style={{ color: "#ffffff" }} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white">
                  Solve Now <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
              <div className="col-span-12 grid grid-cols-2 gap-3 sm:col-span-4 sm:grid-cols-1">
                {[
                  { value: "15 Days", label: "Active Streak", icon: Zap, tone: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300" },
                  { value: "Top 5%", label: "Global Rank", icon: BarChart3, tone: "bg-indigo-50 text-[#4f35e5] dark:bg-indigo-500/15 dark:text-indigo-300" },
                ].map(({ value, label, icon: ArenaIcon, tone }) => (
                  <div key={label} className="flex items-center gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xs">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] ${tone}`}>
                      <ArenaIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <b className="block text-[13px] font-bold text-[var(--text)]">{value}</b>
                      <small className="text-[10px] text-[var(--muted)]">{label}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DSA and certificates */}
        <section id="dsa" className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="DSA Sheets & Interview Preparation" subtitle="Follow structured sheets for top tech interviews" href="/dsa-sheet" />
            <div className="grid h-full grid-cols-12 items-stretch gap-4 rounded-[16px] border border-[var(--border)] bg-[var(--elevated)] p-4">
              <div className="col-span-12 flex flex-col justify-between gap-2.5 sm:col-span-7">
                {[
                  { title: "Blind 75 Sheet", meta: "75 Problems · Must-Do", pct: "78%", icon: Braces },
                  { title: "Striver's DSA Sheet", meta: "191 Questions · Complete", pct: "64%", icon: BarChart3 },
                  { title: "Pattern-wise DSA", meta: "450+ Problems · Curated", pct: "52%", icon: Network },
                ].map(({ title, meta, pct, icon: SheetIcon }) => (
                  <Link
                    key={title}
                    to="/dsa-sheet"
                    className="group flex flex-col gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xs transition hover:-translate-y-0.5 hover:border-[#7c6ef2]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-[#eeecff] text-[#4f35e5] dark:bg-indigo-500/15 dark:text-indigo-300">
                          <SheetIcon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <b className="block truncate text-[12px] text-[var(--text)] group-hover:text-[#4f35e5]">{title}</b>
                          <small className="block truncate text-[10px] text-[var(--muted)]">{meta}</small>
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[#4f35e5]" />
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#4f35e5] to-cyan-500" style={{ width: pct }} />
                    </div>
                  </Link>
                ))}
              </div>
              <div className="group hidden flex-col justify-between rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs sm:col-span-5 sm:flex">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">DSA Momentum</span>
                    <b className="text-[13px] text-[var(--text)]">Readiness Score</b>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                    +84%
                  </span>
                </div>

                <div className="relative my-3 flex h-28 items-end justify-between gap-2 border-b border-[var(--border)] px-1 pb-1 pt-6">
                  {/* Subtle horizontal chart gridlines */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-6 border-t border-dashed border-[var(--border)]/70" />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--border)]/70" />

                  {[
                    { h: "34%", color: "from-indigo-200 to-indigo-300 dark:from-indigo-500/30 dark:to-indigo-400/50", delay: "0ms" },
                    { h: "50%", color: "from-indigo-300 to-indigo-400 dark:from-indigo-500/45 dark:to-indigo-400/65", delay: "120ms" },
                    { h: "66%", color: "from-indigo-400 to-violet-500", delay: "240ms" },
                    { h: "80%", color: "from-[#6B4EFF] to-[#4f35e5]", delay: "360ms" },
                    { h: "96%", color: "from-[#4f35e5] to-cyan-500", delay: "480ms" },
                  ].map((bar, i) => (
                    <div key={i} className="relative z-10 flex h-full flex-1 items-end">
                      <div
                        className={`w-full rounded-t-md bg-gradient-to-t ${bar.color} transition-all duration-500 group-hover:brightness-110`}
                        style={{ height: bar.h, animation: `pulse 2.2s ease-in-out ${bar.delay} infinite` }}
                      />
                    </div>
                  ))}
                  {/* Rising curve overlay */}
                  <svg viewBox="0 0 120 40" className="pointer-events-none absolute inset-x-1 top-1 h-9 w-[calc(100%-8px)] overflow-visible" fill="none" aria-hidden="true">
                    <path
                      d="M4 34 Q 34 26, 58 20 T 112 4"
                      stroke="#4f35e5"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray="4 3"
                    />
                    <circle cx="112" cy="4" r="3.5" fill="#06b6d4" stroke="#ffffff" strokeWidth="1.5" />
                  </svg>
                </div>

                <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--muted)]">
                  <span>FAANG Track</span>
                  <span className="font-mono text-[#4f35e5] dark:text-indigo-300">716+ Problems</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Certifications & Achievements" subtitle="Showcase your skills with verified certificates" href="/profile" />
            <div className="flex h-full items-center justify-between gap-4 rounded-[16px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] via-[#f8f7ff] to-[#eeecff] p-6 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700 shadow-xs">
                  <GraduationCap className="h-7 w-7" />
                </span>
                <div>
                  <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#4f35e5] dark:bg-indigo-500/20 dark:text-indigo-300">
                    Verified Credential
                  </span>
                  <h3 className="mt-1.5 text-[18px] font-extrabold leading-snug text-[var(--text)]">
                    Complete Courses.
                    <br />
                    Earn Certificates.
                  </h3>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">
                    Stand out in your resume and LinkedIn profile.
                  </p>
                  <Link
                    to="/profile"
                    className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#4f35e5] hover:underline"
                  >
                    View Certificates <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              <div className="hidden w-48 shrink-0 flex-col items-center rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4 text-center shadow-md sm:flex">
                <span className="mb-2 h-1.5 w-12 rounded-full bg-gradient-to-r from-[#4f35e5] to-indigo-400" />
                <Trophy className="h-6 w-6 text-amber-500" />
                <b className="mt-2 text-[12.5px] text-[var(--text)]">Certificate</b>
                <small className="text-[10px] text-[var(--muted)]">of Completion</small>
                <span className="mt-3 w-full border-t border-dashed border-[var(--border)] pt-2 font-mono text-[9px] font-semibold text-[#4f35e5]">
                  ASTRA ACADEMY
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Enterprise Carousel & Developer Community */}
        <section id="enterprise" className="grid gap-6 lg:grid-cols-12">
          <div className="relative flex min-h-[260px] flex-col justify-center overflow-hidden rounded-[20px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] via-[#f9f8ff] to-[#ebe7ff] p-6 shadow-sm sm:p-7 lg:col-span-7 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
            <div className="grid items-center gap-6 sm:grid-cols-12">
              <div className="flex flex-col items-start gap-3 sm:col-span-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#4f35e5] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {activeEnterprise.badge}
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                    {activeEnterprise.statLabel}
                  </span>
                </div>
                <h2 className="text-[20px] font-extrabold leading-7 tracking-[-0.02em] text-[var(--text)] sm:text-[22px]">
                  {activeEnterprise.title}
                </h2>
                <p className="text-[12.5px] leading-relaxed text-[var(--muted)]">
                  {activeEnterprise.desc}
                </p>
                <Link
                  to={activeEnterprise.to}
                  style={{ color: "#ffffff" }}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#4f35e5] px-5 py-2.5 text-[11.5px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#4029c7]"
                >
                  {activeEnterprise.cta} <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                {/* Auto-advance indicator dots (10s interval) */}
                <div className="mt-1.5 flex items-center gap-1.5">
                  {ENTERPRISE_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.title}
                      type="button"
                      aria-label={`Show slide ${idx + 1}: ${slide.badge}`}
                      onClick={() => setEnterpriseSlide(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${enterpriseSlide === idx ? "w-7 bg-[#4f35e5]" : "w-2 bg-indigo-200 hover:bg-indigo-300 dark:bg-white/20"}`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative isolate overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] shadow-md [transform:translateZ(0)] sm:col-span-6">
                <img
                  key={activeEnterprise.image}
                  src={activeEnterprise.image}
                  alt={activeEnterprise.title}
                  className="h-52 w-full object-cover sm:h-[236px]"
                />
              </div>
            </div>
          </div>

          <div className="flex min-h-[260px] flex-col justify-between rounded-[20px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] via-[#f9f8ff] to-[#ebe7ff] p-6 shadow-sm sm:p-7 lg:col-span-5 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col items-start gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#4f35e5] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                  Community Hub
                </span>
                <h2 className="text-[20px] font-extrabold leading-7 tracking-[-0.02em] text-[var(--text)] sm:text-[22px]">
                  Join Our Developer Community
                </h2>
                <p className="text-[12.5px] leading-relaxed text-[var(--muted)]">
                  Ask questions, ship open-source projects, and join live weekly code reviews together.
                </p>
              </div>
            </div>

            <div className="my-4 grid grid-cols-3 gap-2.5">
              {[
                { val: "10K+", label: "Members" },
                { val: "240+", label: "Weekly PRs" },
                { val: "45+", label: "Study Groups" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-center shadow-xs">
                  <b className="block text-[14px] font-extrabold text-[#4f35e5] dark:text-indigo-300">{stat.val}</b>
                  <small className="text-[10px] text-[var(--muted)]">{stat.label}</small>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-indigo-200/60 pt-3.5 dark:border-white/10">
              <Link
                to="/arena"
                style={{ color: "#ffffff" }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4f35e5] px-5 py-2.5 text-[11.5px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#4029c7]"
              >
                Join Community <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {["AS", "PV", "RM", "NK"].map((name, index) => (
                    <span
                      key={name}
                      className="grid h-8 w-8 place-items-center rounded-full border-2 border-white text-[9px] font-bold text-white shadow-xs dark:border-slate-900"
                      style={{ background: ["#22c55e", "#f97316", "#6366f1", "#06b6d4"][index] }}
                    >
                      {name}
                    </span>
                  ))}
                </div>
                <span className="text-[10.5px] font-semibold text-[var(--muted)]">Active now</span>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="flex flex-col">
          <div className="relative mb-10 text-center">
            <h2
              className="text-xl font-extrabold tracking-[-0.03em] text-[var(--text)]"
              style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
            >
              What Our Learners Say
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">Real stories from our amazing community</p>
            <Link
              to="/community"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#4f35e5] hover:underline md:absolute md:right-0 md:top-1/2 md:mt-0 md:-translate-y-1/2"
            >
              View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div
            ref={testimonialTrackRef}
            onScroll={(event) => {
              const track = event.currentTarget;
              const card = track.querySelector<HTMLElement>("[data-review-card]");
              if (card) setActiveReviewIndex(Math.round(track.scrollLeft / (card.offsetWidth + 16)));
            }}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible"
            aria-label="Learner testimonials"
          >
            {LEARNER_REVIEWS.map((review) => (
              <article
                key={review.name}
                data-review-card
                className="group relative flex min-h-[185px] min-w-full snap-center flex-col items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 pb-5 pt-10 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#8b7ff0] hover:shadow-[0_12px_28px_rgba(79,53,229,0.10)] md:min-w-0"
              >
                <span className="absolute -top-6 h-12 w-12 overflow-hidden rounded-full bg-slate-100 ring-4 ring-[var(--surface)] shadow-md">
                  <img
                    src={review.avatar}
                    alt={review.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </span>
                <div className="flex flex-col items-center">
                  <span className="text-[11px] tracking-[1.5px] text-amber-400" role="img" aria-label="5 out of 5 stars">
                    ★★★★★
                  </span>
                  <blockquote className="mt-2.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                </div>
                <footer className="mt-4 w-full border-t border-[var(--border)] pt-3">
                  <p className="text-xs font-bold text-[var(--text)]">{review.name}</p>
                  <p className="mt-0.5 text-[10.5px] font-medium text-[#4f35e5] dark:text-indigo-300">{review.role}</p>
                </footer>
              </article>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => scrollToReview((activeReviewIndex + LEARNER_REVIEWS.length - 1) % LEARNER_REVIEWS.length)}
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-sm transition hover:border-[#4f35e5] hover:text-[#4f35e5]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5" aria-label={`Testimonial ${activeReviewIndex + 1} of ${LEARNER_REVIEWS.length}`}>
              {LEARNER_REVIEWS.map((review, index) => (
                <button
                  key={review.name}
                  type="button"
                  aria-label={`Show testimonial ${index + 1}`}
                  aria-current={activeReviewIndex === index ? "true" : undefined}
                  onClick={() => scrollToReview(index)}
                  className={`h-1.5 rounded-full transition-all ${activeReviewIndex === index ? "w-5 bg-[#4f35e5]" : "w-1.5 bg-slate-300"
                    }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => scrollToReview((activeReviewIndex + 1) % LEARNER_REVIEWS.length)}
              className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-sm transition hover:border-[#4f35e5] hover:text-[#4f35e5]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

      </main>

      <div className="w-full overflow-hidden border-t border-[var(--border)]">
        <CourseAdventureBanner />
      </div>

      <SiteFooter flushTop />
    </div>
  );
}
