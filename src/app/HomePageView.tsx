"use client";

import { useMemo, useRef, useState } from "react";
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

const LEARNER_REVIEWS = [
  {
    quote: "Astra Academy helped me crack FAANG interviews. The content is amazing!",
    name: "Aman Sharma",
    role: "SDE @ Google",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80",
  },
  {
    quote: "The React and system design courses took my skills to the next level.",
    name: "Priya Verma",
    role: "Full Stack Engineer",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80",
  },
  {
    quote: "Structured learning paths and daily practice made preparation simple.",
    name: "Rohan Mehta",
    role: "SDE @ Microsoft",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&h=120&q=80",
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

function CourseCard({ course, owned }: { course: Course; owned: boolean }) {
  return (
    <Link
      to={owned ? `/learn/${course.id}` : `/courses/${course.id}`}
      className="group flex min-w-[235px] flex-col justify-between overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_3px_rgba(15,23,42,.06)] transition sm:min-w-0 hover:-translate-y-0.5 hover:border-[#9b91ef]"
    >
      <div>
        <div className="relative h-[160px] overflow-hidden bg-slate-950">
          <img
            src={course.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=700"}
            alt={course.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
          {course.featured && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[9px] font-bold text-amber-900">
              <Star className="h-3 w-3 fill-amber-500" /> Bestseller
            </span>
          )}
          <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/90 px-2 py-1 text-[9px] font-bold text-white">
            {course.duration}
          </span>
        </div>
        <div className="p-4">
          <div className="flex items-center gap-1 text-[11px]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <b>{course.rating}</b>
            <span className="text-[var(--muted)]">({course.studentsCount.toLocaleString()} learners)</span>
          </div>
          <h3 className="mt-2 line-clamp-2 min-h-[40px] text-[14px] font-bold leading-[20px] text-[var(--text)] group-hover:text-[#4f35e5]">
            {course.title}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1">
            {course.skills.slice(0, 3).map((skill) => (
              <span key={skill} className="rounded-full bg-[var(--elevated)] px-2 py-1 text-[9px] text-[var(--muted)]">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between px-4 pb-4">
        <span className="rounded-full bg-[#4f35e5] px-3 py-1.5 text-[11px] font-bold text-white">
          {owned ? "Continue" : "Enroll"}
        </span>
        <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--text)] group-hover:text-[#4f35e5]">
          View Details <ArrowRight className="h-3 w-3" />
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
      navigator.clipboard.writeText(currentSnippet.plainCode).catch(() => {});
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1400);
  };

  return (
    <div className="home-page min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SiteNav />

      <main className="flex w-full max-w-none flex-col gap-10 px-3 pb-10 pt-24 sm:px-4 lg:px-6">
        <HomeHeroSection />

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
          <div className="flex gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible">
            {popularCourses.map((course) => (
              <CourseCard key={course.id} course={course} owned={isLoggedIn && isEnrolled(course.id)} />
            ))}
          </div>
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
                      className={`group flex items-center justify-between gap-3 rounded-[12px] border bg-[var(--surface)] p-3 shadow-xs transition ${
                        isActive
                          ? "border-[#4f35e5] ring-2 ring-[#4f35e5]/10"
                          : "border-[var(--border)] hover:border-[#9b91ef]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] transition ${
                            isActive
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
                        className={`h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                          isActive ? "text-[#4f35e5]" : "text-[var(--muted)]"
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
                            className={`rounded-md px-2.5 py-1 text-[10.5px] font-bold transition ${
                              active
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
            <SectionHeading title="Build Real-World Projects" subtitle="Apply what you learn by building projects" href="/courses" />
            <div className="grid h-full grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                { title: "E-Commerce Website", meta: "Easy • 3h", icon: Layers3, tone: "bg-indigo-50 text-indigo-600" },
                { title: "AI Chatbot with RAG", meta: "Medium • 5h", icon: Sparkles, tone: "bg-violet-50 text-violet-600" },
                { title: "Microservices Architecture", meta: "Advanced • 8h", icon: Network, tone: "bg-sky-50 text-sky-600" },
              ].map(({ title, meta, icon: ProjectIcon, tone }) => (
                <Link key={title} to="/courses" className="flex min-h-[112px] flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm transition hover:border-[#9b91ef]">
                  <span className={`grid h-10 w-10 place-items-center rounded-[10px] ${tone}`}><ProjectIcon className="h-5 w-5" /></span>
                  <div><b className="block text-[11px]">{title}</b><small className="text-[10px] text-[var(--muted)]">{meta}</small></div>
                </Link>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Practice Arena" subtitle="Challenge yourself with daily problems & contests" href="/arena" />
            <div className="grid h-full min-h-[112px] grid-cols-12 gap-2 rounded-[16px] border border-[var(--border)] bg-[var(--elevated)] p-4">
              <Link to="/arena" className="col-span-12 flex items-center gap-3 rounded-[12px] bg-gradient-to-r from-[#4f35e5] to-[#522ee7] p-4 text-white sm:col-span-8">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-amber-100 text-amber-800"><Trophy className="h-6 w-6" /></span>
                <div><b className="block text-[13px]">Daily Coding Challenge</b><small className="text-[10px] text-white/80">Solve today&apos;s problem and maintain your streak!</small></div>
              </Link>
              <div className="col-span-12 grid grid-cols-2 gap-2 sm:col-span-4 sm:grid-cols-1">
                {[{ value: "15", label: "Day Streak", icon: Zap }, { value: "Top 5%", label: "Leaderboard", icon: BarChart3 }].map(({ value, label, icon: ArenaIcon }) => (
                  <div key={label} className="flex items-center gap-2 rounded-[9px] border border-[var(--border)] bg-[var(--surface)] p-2">
                    <ArenaIcon className="h-4 w-4 text-[#4f35e5]" /><div><b className="block text-[11px]">{value}</b><small className="text-[9px] text-[var(--muted)]">{label}</small></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DSA and certificates */}
        <section id="dsa" className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="DSA Sheets & Interview Preparation" subtitle="Follow structured sheets for interviews" href="/dsa-sheet" />
            <div className="grid h-full grid-cols-12 gap-4 rounded-[16px] border border-[var(--border)] bg-[var(--elevated)] p-4">
              <div className="col-span-12 space-y-2 sm:col-span-8">
                {[
                  { title: "Blind 75 Sheet", meta: "75 Problems", icon: Braces },
                  { title: "Striver's DSA Sheet", meta: "191 Questions", icon: BarChart3 },
                  { title: "Pattern-wise DSA", meta: "450+ Problems", icon: Network },
                ].map(({ title, meta, icon: SheetIcon }) => (
                  <Link key={title} to="/dsa-sheet" className="flex items-center justify-between rounded-[9px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm">
                    <span className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#eeecff] text-[#4f35e5]"><SheetIcon className="h-4 w-4" /></span><span><b className="block text-[11px]">{title}</b><small className="text-[9px] text-[var(--muted)]">{meta}</small></span></span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--muted)]" />
                  </Link>
                ))}
              </div>
              <div className="hidden items-center justify-center sm:col-span-4 sm:flex">
                <svg className="h-32 w-32" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                  <rect x="16" y="72" width="16" height="32" rx="4" fill="#C6BFFF" /><rect x="42" y="54" width="16" height="50" rx="4" fill="#8C80FF" /><rect x="68" y="34" width="16" height="70" rx="4" fill="#6B4EFF" />
                  <path d="M16 58L48 34L66 42L96 14" stroke="#4F35E5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M82 14H96V28" stroke="#4F35E5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <SectionHeading title="Certifications & Achievements" subtitle="Showcase your skills with verified certificates" href="/profile" />
            <div className="flex h-full items-center justify-between rounded-[16px] border border-[var(--border)] bg-gradient-to-br from-[#f5f2ff] to-[#eeecff] p-6 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
              <div className="flex items-center gap-4">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700"><GraduationCap className="h-8 w-8" /></span>
                <div><h3 className="text-[18px] font-bold leading-6">Complete Courses.<br />Earn Certificates.</h3><p className="mt-1 text-[10px] text-[var(--muted)]">Stand out in your resume and career.</p></div>
              </div>
              <div className="hidden w-44 flex-col items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-4 text-center shadow-sm sm:flex">
                <b className="text-[12px]">Certificate</b><small className="text-[10px] text-[var(--muted)]">of Completion</small><span className="mt-2 h-1 w-16 rounded-full bg-[#eeecff]" /><Trophy className="mt-2 h-5 w-5 text-amber-500" />
              </div>
            </div>
          </div>
        </section>

        {/* Enterprise and community */}
        <section id="enterprise" className="grid gap-6 lg:grid-cols-12">
          <div className="grid items-center gap-4 overflow-hidden rounded-[16px] border border-[var(--border)] bg-gradient-to-r from-[#f5f2ff] to-[#eeecff] p-6 sm:grid-cols-12 lg:col-span-7 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
            <div className="flex flex-col items-start gap-3 sm:col-span-7">
              <h2 className="text-[18px] font-bold leading-6">Upskill your engineering team with Astra Academy</h2>
              <p className="text-[11px] text-[var(--muted)]">Track progress, conduct assessments and build a skilled workforce.</p>
              <Link to="/enterprise" className="inline-flex items-center gap-1 rounded-full bg-[#4f35e5] px-4 py-2 text-[11px] font-bold text-white">Explore Enterprise Solutions <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=700" alt="Engineering team collaborating" className="h-36 w-full rounded-[12px] object-cover sm:col-span-5" />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-[16px] border border-[var(--border)] bg-gradient-to-r from-[#f5f2ff] to-[#eeecff] p-6 lg:col-span-5 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
            <div className="flex flex-col items-start gap-3">
              <h2 className="text-[18px] font-bold">Join Our Developer Community</h2>
              <p className="text-[11px] text-[var(--muted)]">Ask questions, share projects and grow together.</p>
              <Link to="/arena" className="inline-flex items-center gap-1 rounded-full bg-[#4f35e5] px-4 py-2 text-[11px] font-bold text-white">Join Community <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="hidden flex-col items-end gap-2 sm:flex">
              <div className="flex -space-x-2">{["AS", "PV", "RM"].map((name, index) => <span key={name} className="grid h-9 w-9 place-items-center rounded-full border-2 border-white text-[8px] font-bold text-white" style={{ background: ["#22c55e", "#f97316", "#6366f1"][index] }}>{name}</span>)}</div>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[9px] font-bold">10K+ Members</span>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="flex flex-col">
          <div className="relative mb-8 text-center">
            <h2
              className="text-xl font-extrabold tracking-[-0.03em] text-slate-900"
              style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
            >
              What Our Learners Say
            </h2>
            <p className="mt-1 text-xs text-slate-500">Real stories from our amazing community</p>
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
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:overflow-visible"
            aria-label="Learner testimonials"
          >
            {LEARNER_REVIEWS.map((review) => (
              <article
                key={review.name}
                data-review-card
                className="relative flex min-h-[150px] min-w-full snap-center flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 pb-5 pt-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md md:min-w-0"
              >
                <span
                  className="absolute -top-5 h-10 w-10 overflow-hidden rounded-full ring-4 ring-white shadow-md"
                >
                  <img
                    src={review.avatar}
                    alt={`${review.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="text-[11px] tracking-[1px] text-amber-400" role="img" aria-label="5 out of 5 stars">
                  ★★★★★
                </span>
                <blockquote className="mt-2 text-xs leading-relaxed text-slate-700">
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
                <footer className="mt-3">
                  <p className="text-xs font-bold text-slate-900">{review.name}</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">{review.role}</p>
                </footer>
              </article>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => scrollToReview((activeReviewIndex + LEARNER_REVIEWS.length - 1) % LEARNER_REVIEWS.length)}
              className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-[#4f35e5] hover:text-[#4f35e5]"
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
                  className={`h-1.5 rounded-full transition-all ${
                    activeReviewIndex === index ? "w-5 bg-[#4f35e5]" : "w-1.5 bg-slate-300"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => scrollToReview((activeReviewIndex + 1) % LEARNER_REVIEWS.length)}
              className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-[#4f35e5] hover:text-[#4f35e5]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

      </main>

      <PromoShowcaseBanner />

      <CourseAdventureBanner />

      <SiteFooter flushTop />
    </div>
  );
}
