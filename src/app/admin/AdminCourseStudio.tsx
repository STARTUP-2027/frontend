import { useRef, useState } from "react";
import {
  useCourses,
  type Course,
  type Module,
  type Lesson,
  type ContentBlock,
  type ContentBlockType,
  type InlineDownloadLink,
} from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../theme";
import { astraApi } from "../../lib/api";
import VisualFlowchartBuilder from "../../components/VisualFlowchartBuilder";
import { PREDEFINED_TEMPLATES } from "./courseTemplates";
import DynamicBlockRenderer from "../../components/DynamicBlockRenderer";

export type { ContentBlock, ContentBlockType };

export interface StudioLesson {
  id: string;
  title: string;
  duration: string;
  format: "video" | "text" | "interactive" | "hybrid" | "quiz";
  freePreview?: boolean;
  blocks: ContentBlock[];
}

export interface StudioModule {
  id: string;
  title: string;
  summary?: string;
  duration: string;
  unlockMode?: "immediate" | "drip";
  lessons: StudioLesson[];
}

export interface CourseDraft {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: "ai" | "fullstack" | "security" | "devops" | "design";
  level: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  duration: string;
  accessTier: "free" | "pro" | "enterprise";
  language: string;
  hasCertificate: boolean;
  targetAudience: string;
  prerequisites: string[];
  learningOutcomes: string[];
  skills: string;
  bannerGradient: string;
  thumbnailUrl: string;
  modules: StudioModule[];
}

// =========================================================================
// PREDEFINED COURSE TEMPLATES (Pure Blueprints - Never Modified)
// =========================================================================
export interface CourseTemplateBlueprint {
  id: string;
  title: string;
  tagline: string;
  category: string;
  badge: "Beginner" | "Intermediate" | "Advanced";
  formatTag: string;
  icon: string;
  description: string;
  recommendedFor: string;
  duration: string;
  lessonsCount: number;
  thumbnailType: "programming" | "business" | "design" | "marketing" | "cloud" | "web" | "video" | "text" | "diagram";
  draft: CourseDraft;
}


// Blank Canvas Course Starter (Clean Scratch State)
const BLANK_SCRATCH_DRAFT: CourseDraft = {
  id: "draft-scratch",
  title: "",
  tagline: "",
  description: "",
  category: "fullstack",
  level: "Beginner",
  duration: "8 Hours",
  accessTier: "pro",
  language: "English (US)",
  hasCertificate: true,
  targetAudience: "",
  prerequisites: [],
  learningOutcomes: [],
  skills: "",
  bannerGradient: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
  thumbnailUrl: "",
  modules: [
    {
      id: "mod-1",
      title: "Module 1: Getting Started & Core Fundamentals",
      summary: "Foundational concepts and setup requirements.",
      duration: "2 Hours",
      unlockMode: "immediate",
      lessons: [
        {
          id: "les-1",
          title: "Topic 1: Overview & First Steps",
          duration: "15 min",
          format: "hybrid",
          freePreview: true,
          blocks: [
            {
              id: "blk-init",
              type: "rich_text",
              title: "Welcome to this Course",
              content: "Start typing your lesson overview, or add any block below (video, flowchart diagram, code runner, quiz, etc.).",
            },
          ],
        },
      ],
    },
  ],
};

// =========================================================================
// SVG ILLUSTRATION & THUMBNAIL COMPONENTS
// =========================================================================
function CourseStudioHeaderIllustration() {
  return (
    <div className="relative w-full max-w-[420px] h-[210px] sm:h-[230px] flex items-center justify-center shrink-0">
      {/* Ambient circular glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 via-sky-400/15 to-transparent rounded-full blur-2xl -z-10" />

      {/* Floating Sparkles & Stars */}
      <span className="absolute top-3 left-6 text-blue-500 text-lg animate-pulse select-none">✧</span>
      <span className="absolute bottom-5 left-10 text-sky-400 text-xs select-none">✦</span>
      <span className="absolute top-6 right-8 text-blue-400 text-sm animate-ping select-none">✧</span>

      {/* Floating Book Widget (Top Left) */}
      <div className="absolute top-2 left-2 sm:left-4 z-20 w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-lg flex items-center justify-center text-blue-600 transform -rotate-12 hover:rotate-0 transition-transform">
        <svg className="w-6 h-6 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>

      {/* Floating Bar Chart Widget (Right) */}
      <div className="absolute bottom-4 right-2 sm:right-4 z-20 w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-lg flex items-center justify-center text-blue-600 transform rotate-12 hover:rotate-0 transition-transform">
        <svg className="w-6 h-6 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>

      {/* 3D Stylized Laptop with Mortarboard */}
      <div className="relative z-10 w-[270px] sm:w-[310px]">
        {/* Mortarboard (Graduation Cap) resting on laptop */}
        <div className="absolute -top-7 -right-1 z-30 transform rotate-12 drop-shadow-md">
          <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 100 100" fill="none">
            <path d="M50 15 L90 35 L50 55 L10 35 Z" fill="#1e293b" />
            <path d="M50 15 L90 35 L50 55 L10 35 Z" stroke="#334155" strokeWidth="2" />
            <path d="M25 43 L25 65 Q50 82 75 65 L75 43 Q50 60 25 43 Z" fill="#0f172a" />
            <circle cx="50" cy="35" r="3.5" fill="#f59e0b" />
            <path d="M50 35 Q70 45 74 65" stroke="#f59e0b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <polygon points="72,65 76,65 77,75 71,75" fill="#f59e0b" />
          </svg>
        </div>

        {/* Laptop Body SVG */}
        <svg className="w-full h-auto drop-shadow-2xl" viewBox="0 0 400 250" fill="none">
          <defs>
            <linearGradient id="headerScreenGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="headerLidGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="headerBaseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>

          {/* Screen Outer Lid */}
          <rect x="60" y="25" width="280" height="170" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="3" />
          {/* Inner Display Screen */}
          <rect x="72" y="37" width="256" height="146" rx="8" fill="url(#headerScreenGrad)" />
          {/* Subtle diagonal reflection */}
          <path d="M72 37 L200 37 L140 183 L72 183 Z" fill="white" fillOpacity="0.08" />

          {/* Big Circular Play Button on Screen */}
          <circle cx="200" cy="110" r="28" fill="white" fillOpacity="0.25" />
          <circle cx="200" cy="110" r="22" fill="white" />
          <polygon points="194,100 212,110 194,120" fill="#2563eb" />

          {/* Web UI Skeleton lines on screen */}
          <rect x="86" y="48" width="50" height="4" rx="2" fill="white" fillOpacity="0.6" />
          <rect x="86" y="56" width="30" height="3" rx="1.5" fill="white" fillOpacity="0.4" />
          <rect x="250" y="48" width="60" height="4" rx="2" fill="white" fillOpacity="0.5" />

          {/* Laptop Base (Keyboard area & hinge) */}
          <path d="M30 195 L370 195 L390 220 L10 220 Z" fill="url(#headerLidGrad)" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Trackpad */}
          <rect x="175" y="202" width="50" height="12" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
          {/* Base bottom lip */}
          <rect x="10" y="220" width="380" height="6" rx="3" fill="url(#headerBaseGrad)" />
        </svg>
      </div>
    </div>
  );
}

function ExploreTemplatesGraphic() {
  return (
    <div className="relative w-full h-[150px] sm:h-[165px] flex items-center justify-center overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute inset-0 bg-blue-500/10 rounded-2xl blur-xl" />

      {/* 3 Isometric Layered Cards Stack */}
      <div className="relative z-10 flex items-center justify-center gap-2 sm:gap-3 scale-95 sm:scale-100">
        {/* Card 1: Video Player Card (Left) */}
        <div className="w-28 sm:w-32 h-36 rounded-xl bg-slate-900 border border-slate-700 shadow-md p-2 flex flex-col justify-between transform -rotate-6 hover:-translate-y-1 transition-transform">
          <div className="w-full h-16 rounded-lg bg-slate-800 flex items-center justify-center">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs pl-0.5">
              ▶
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="w-16 h-2 rounded bg-slate-700" />
            <div className="w-20 h-1.5 rounded bg-slate-800" />
            <div className="w-12 h-1.5 rounded bg-slate-800" />
          </div>
          <div className="h-1 w-full bg-blue-500/40 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-blue-500 rounded-full" />
          </div>
        </div>

        {/* Card 2: Document Wireframe Card (Center) */}
        <div className="w-32 sm:w-36 h-40 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl p-2.5 flex flex-col justify-between z-10 hover:-translate-y-1 transition-transform">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-700">
            <div className="w-14 h-2 rounded bg-blue-600" />
            <div className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900 text-[9px] text-blue-600 font-bold flex items-center justify-center">
              ✓
            </div>
          </div>
          <div className="space-y-1.5 my-auto">
            <div className="w-full h-2 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="w-5/6 h-2 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="w-4/6 h-2 rounded bg-slate-100 dark:bg-slate-700/60" />
            <div className="w-3/4 h-2 rounded bg-slate-100 dark:bg-slate-700/60" />
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-10 h-3 rounded bg-blue-600 text-white text-[7px] font-bold flex items-center justify-center">
              Learn
            </div>
            <div className="w-8 h-3 rounded bg-slate-100 dark:bg-slate-700" />
          </div>
        </div>

        {/* Card 3: Analytics & Palette Card (Right) */}
        <div className="w-28 sm:w-32 h-36 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-2 flex flex-col justify-between transform rotate-6 hover:-translate-y-1 transition-transform">
          <div className="flex items-center justify-between">
            <span className="text-sm">🎨</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div className="flex items-end justify-between h-14 px-1 gap-1">
            <div className="w-3 h-6 rounded-t bg-blue-300 dark:bg-blue-900" />
            <div className="w-3 h-10 rounded-t bg-blue-400 dark:bg-blue-700" />
            <div className="w-3 h-8 rounded-t bg-blue-500 dark:bg-blue-600" />
            <div className="w-3 h-12 rounded-t bg-blue-600" />
          </div>
          <div className="w-16 h-1.5 rounded bg-slate-200 dark:bg-slate-700 mx-auto" />
        </div>
      </div>
    </div>
  );
}

function TemplateThumbnail({ type }: { type: string }) {
  if (type === "programming") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-50/70 to-indigo-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-36 h-24 drop-shadow-md" viewBox="0 0 160 100" fill="none">
          <rect x="25" y="8" width="110" height="70" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <rect x="29" y="12" width="102" height="62" rx="4" fill="#090d16" />
          <circle cx="35" cy="18" r="1.5" fill="#ef4444" />
          <circle cx="40" cy="18" r="1.5" fill="#f59e0b" />
          <circle cx="45" cy="18" r="1.5" fill="#10b981" />
          <rect x="35" y="26" width="30" height="3" rx="1.5" fill="#38bdf8" />
          <rect x="68" y="26" width="24" height="3" rx="1.5" fill="#a855f7" />
          <rect x="42" y="33" width="40" height="3" rx="1.5" fill="#34d399" />
          <rect x="42" y="40" width="55" height="3" rx="1.5" fill="#f1f5f9" fillOpacity="0.7" />
          <rect x="52" y="47" width="35" height="3" rx="1.5" fill="#f59e0b" />
          <rect x="42" y="54" width="20" height="3" rx="1.5" fill="#38bdf8" />
          <rect x="35" y="61" width="12" height="3" rx="1.5" fill="#ef4444" />
          <rect x="35" y="67" width="6" height="2" fill="#38bdf8" />
          <path d="M10 78 L150 78 L156 88 L4 88 Z" fill="#94a3b8" />
          <rect x="65" y="80" width="30" height="3" rx="1.5" fill="#64748b" />
          <rect x="4" y="88" width="152" height="2" rx="1" fill="#64748b" />
        </svg>
      </div>
    );
  }

  if (type === "business") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-emerald-50/60 to-teal-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <rect x="25" y="10" width="90" height="75" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="35" y="20" width="35" height="4" rx="2" fill="#2563eb" />
          <rect x="35" y="27" width="20" height="2.5" rx="1" fill="#94a3b8" />
          <line x1="35" y1="68" x2="105" y2="68" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="35" y1="52" x2="105" y2="52" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2 2" />
          <rect x="42" y="52" width="10" height="16" rx="2" fill="#93c5fd" />
          <rect x="58" y="42" width="10" height="26" rx="2" fill="#60a5fa" />
          <rect x="74" y="32" width="10" height="36" rx="2" fill="#2563eb" />
          <rect x="90" y="24" width="10" height="44" rx="2" fill="#1d4ed8" />
          <path d="M44 54 Q 65 40, 95 20" stroke="#10b981" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <polygon points="98,18 92,23 98,25" fill="#10b981" />
        </svg>
      </div>
    );
  }

  if (type === "design") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-rose-50/60 to-purple-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <path d="M70 15 C45 15, 25 32, 25 55 C25 78, 48 88, 75 88 C85 88, 92 82, 95 75 C97 70, 102 68, 107 70 C115 72, 122 66, 122 55 C122 32, 98 15, 70 15 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <ellipse cx="40" cy="55" rx="6" ry="8" fill="#ffffff" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="55" cy="30" r="5" fill="#3b82f6" />
          <circle cx="75" cy="26" r="5" fill="#eab308" />
          <circle cx="95" cy="32" r="5" fill="#ef4444" />
          <circle cx="108" cy="48" r="5" fill="#10b981" />
          <circle cx="85" cy="74" r="5" fill="#8b5cf6" />
          <path d="M30 85 L85 30" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <path d="M85 30 L95 20" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <polygon points="95,20 104,11 99,24" fill="#2563eb" />
        </svg>
      </div>
    );
  }

  if (type === "marketing") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-amber-50/60 to-orange-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <path d="M45 42 L75 30 L75 68 L45 56 Z" fill="#2563eb" stroke="#1d4ed8" strokeWidth="2" />
          <ellipse cx="45" cy="49" rx="5" ry="7" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.5" />
          <ellipse cx="75" cy="49" rx="4" ry="19" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2" />
          <path d="M52 54 L52 72 Q52 76 56 76 Q60 76 60 72 L60 57" fill="#1e293b" />
          <path d="M85 38 Q 92 49, 85 60" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M93 30 Q 103 49, 93 68" stroke="#60a5fa" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="106" cy="30" r="8" fill="#1d4ed8" />
          <text x="103" y="34" fill="white" fontSize="10" fontWeight="bold">f</text>
          <circle cx="118" cy="48" r="7" fill="#0284c7" />
          <text x="115" y="52" fill="white" fontSize="9" fontWeight="bold">x</text>
          <circle cx="105" cy="68" r="7" fill="#ea580c" />
          <text x="102" y="72" fill="white" fontSize="9" fontWeight="bold">★</text>
        </svg>
      </div>
    );
  }

  if (type === "cloud") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-indigo-50/60 to-purple-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <path d="M45 42 A 16 16 0 0 1 75 32 A 20 20 0 0 1 105 44 A 14 14 0 0 1 100 62 L42 62 A 12 12 0 0 1 45 42 Z" fill="#ffffff" stroke="#93c5fd" strokeWidth="2" />
          <rect x="42" y="55" width="56" height="10" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <circle cx="48" cy="60" r="1.5" fill="#10b981" />
          <circle cx="53" cy="60" r="1.5" fill="#38bdf8" />
          <rect x="62" y="58" width="30" height="4" rx="1" fill="#475569" />

          <rect x="42" y="68" width="56" height="10" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <circle cx="48" cy="73" r="1.5" fill="#10b981" />
          <circle cx="53" cy="73" r="1.5" fill="#38bdf8" />
          <rect x="62" y="71" width="30" height="4" rx="1" fill="#475569" />

          <rect x="42" y="81" width="56" height="10" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <circle cx="48" cy="86" r="1.5" fill="#10b981" />
          <circle cx="53" cy="86" r="1.5" fill="#38bdf8" />
          <rect x="62" y="84" width="30" height="4" rx="1" fill="#475569" />
        </svg>
      </div>
    );
  }

  // Default / Web
  return (
    <div className="w-full h-full bg-gradient-to-br from-cyan-50/60 to-blue-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
      <svg className="w-36 h-24 drop-shadow-md" viewBox="0 0 160 100" fill="none">
        <rect x="25" y="8" width="110" height="70" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <rect x="29" y="12" width="102" height="62" rx="4" fill="#030712" />
        <text x="56" y="52" fill="#38bdf8" fontSize="24" fontFamily="monospace" fontWeight="bold">
          &lt;/&gt;
        </text>
        <path d="M10 78 L150 78 L156 88 L4 88 Z" fill="#94a3b8" />
        <rect x="65" y="80" width="30" height="3" rx="1.5" fill="#64748b" />
        <rect x="4" y="88" width="152" height="2" rx="1" fill="#64748b" />
      </svg>
    </div>
  );
}

interface AdminCourseStudioProps {
  initialCourseId?: string | null;
  onSaved?: (courseId: string) => void;
  onCancel?: () => void;
  onManageCourses?: () => void;
  onStudentPreview?: () => void;
}

export default function AdminCourseStudio({
  initialCourseId,
  onSaved,
  onCancel,
  onManageCourses,
  onStudentPreview,
}: AdminCourseStudioProps) {
  const { dark: globalDark } = useTheme();
  const { user } = useAuth();
  const { courses, createCourse, updateCourse } = useCourses();

  // If initialCourseId is provided, find that course from catalog
  const existingCourse = initialCourseId ? courses.find((c) => c.id === initialCourseId) : null;

  // Active Draft State (null = show Template Gallery starter screen!)
  const [courseDraft, setCourseDraft] = useState<CourseDraft | null>(() => {
    if (existingCourse) {
      // Load existing course into draft structure
      return {
        id: existingCourse.id,
        title: existingCourse.title,
        tagline: existingCourse.tagline,
        description: existingCourse.description,
        category: existingCourse.category,
        level: existingCourse.level,
        duration: existingCourse.duration,
        accessTier: "pro",
        language: "English (US)",
        hasCertificate: true,
        targetAudience: "Software Engineers and Technical Professionals",
        prerequisites: ["Fundamental computer science basics"],
        learningOutcomes: existingCourse.skills.map((s) => `Master practical skills in ${s}`),
        skills: existingCourse.skills.join(", "),
        bannerGradient: existingCourse.bannerGradient || "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
        thumbnailUrl: existingCourse.thumbnailUrl || "",
        modules: existingCourse.modules.map((m) => ({
          id: m.id,
          title: m.title,
          duration: m.duration,
          unlockMode: "immediate",
          lessons: m.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            duration: l.duration,
            format: l.videoUrl ? "video" : l.codeSnippet ? "interactive" : "text",
            freePreview: true,
            blocks: [
              ...(l.videoUrl
                ? [
                    {
                      id: `blk-vid-${l.id}`,
                      type: "video" as ContentBlockType,
                      title: "Video Lecture",
                      videoUrl: l.videoUrl,
                      videoDuration: l.duration,
                      videoProvider: "youtube" as const,
                    },
                  ]
                : []),
              {
                id: `blk-txt-${l.id}`,
                type: "rich_text" as ContentBlockType,
                title: "Lesson Notes & Theory",
                content: l.notes || l.summary || "Explore the fundamental architecture and design considerations.",
              },
              ...(l.codeSnippet
                ? [
                    {
                      id: `blk-code-${l.id}`,
                      type: "code" as ContentBlockType,
                      title: "Hands-on Code Snippet",
                      codeLanguage: "typescript",
                      codeSnippet: l.codeSnippet,
                      codeOutput: "Successfully executed sample code.",
                    },
                  ]
                : []),
              ...(l.quiz
                ? [
                    {
                      id: `blk-qz-${l.id}`,
                      type: "quiz" as ContentBlockType,
                      title: "Checkpoint Quiz",
                      quizQuestion: l.quiz.question,
                      quizOptions: l.quiz.options,
                      quizCorrectIndex: l.quiz.correctIndex,
                      quizExplanation: l.quiz.explanation,
                    },
                  ]
                : []),
            ],
          })),
        })),
      };
    }
    // Default to null so the user is greeted with the Template Gallery first!
    return null;
  });

  // Track which template was duplicated (for friendly banner notification)
  const [activeTemplateBadge, setActiveTemplateBadge] = useState<string | null>(
    existingCourse ? "Existing Catalog Course" : null
  );

  // View: "editor" (default full width) or "preview" (live student classroom)
  const [activeView, setActiveView] = useState<"editor" | "preview">("editor");
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewDarkTheme, setPreviewDarkTheme] = useState<boolean>(globalDark);
  const [previewSidebarOpen, setPreviewSidebarOpen] = useState<boolean>(true);
  const [previewSidebarQuery, setPreviewSidebarQuery] = useState<string>("");
  const [previewExpandedModules, setPreviewExpandedModules] = useState<Record<string, boolean>>({});
  const [previewCompletedIds, setPreviewCompletedIds] = useState<string[]>([]);

  // Selected Module & Lesson in Editor
  const [activeModuleId, setActiveModuleId] = useState<string>("");
  const [activeLessonId, setActiveLessonId] = useState<string>("");
  const [activeLessonByModule, setActiveLessonByModule] = useState<Record<string, string>>({});
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>({});
  const moduleRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Helper to ensure active module and lesson exist
  const activeModule =
    courseDraft?.modules.find((m) => m.id === activeModuleId) || courseDraft?.modules[0];
  const activeLesson =
    activeModule?.lessons.find((l) => l.id === activeLessonId) || activeModule?.lessons[0];

  const syncModuleSelections = (draft: CourseDraft) => {
    const lessonMap: Record<string, string> = {};
    draft.modules.forEach((m) => {
      if (m.lessons.length > 0) {
        lessonMap[m.id] = m.lessons[0].id;
      }
    });
    setActiveLessonByModule(lessonMap);
    setCollapsedModules({});
    if (draft.modules.length > 0) {
      setActiveModuleId(draft.modules[0].id);
      if (draft.modules[0].lessons.length > 0) {
        setActiveLessonId(draft.modules[0].lessons[0].id);
      }
    }
  };

  // Helper when a template is chosen: DUPLICATES the template!
  const handleSelectTemplate = (tpl: CourseTemplateBlueprint) => {
    // Deep duplicate so the original template is never modified
    const duplicate = structuredClone(tpl.draft);
    duplicate.id = `draft-${Date.now().toString().slice(-6)}`;
    duplicate.title = `${tpl.draft.title} (Draft)`;

    setCourseDraft(duplicate);
    setActiveTemplateBadge(tpl.title);
    syncModuleSelections(duplicate);
    setActiveView("editor");
  };

  // Helper for starting from complete scratch
  const handleStartFromScratch = () => {
    const scratch = structuredClone(BLANK_SCRATCH_DRAFT);
    scratch.id = `draft-${Date.now().toString().slice(-6)}`;
    setCourseDraft(scratch);
    setActiveTemplateBadge("Custom Blank Canvas");
    syncModuleSelections(scratch);
    setActiveView("editor");
  };

  // Toast message
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Template Discovery & Filtering states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortOption, setSortOption] = useState<"popularity" | "duration" | "lessons" | "beginner">("popularity");
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("astra_fav_templates") || "[]");
    } catch {
      return [];
    }
  });

  const toggleFavorite = (tplId: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(tplId) ? prev.filter((id) => id !== tplId) : [...prev, tplId];
      try {
        localStorage.setItem("astra_fav_templates", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Template Preview Modal state
  const [previewModalTemplate, setPreviewModalTemplate] = useState<CourseTemplateBlueprint | null>(null);

  // AI Course Generator Modal states
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiAudience, setAiAudience] = useState("Software engineers and technical learners");
  const [aiLevel, setAiLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  const [aiFormat, setAiFormat] = useState<string>("hybrid");
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const handleGenerateAiCourse = () => {
    if (!aiTopic.trim()) {
      showToast("Please enter a course topic first");
      return;
    }

    setIsGeneratingAi(true);

    setTimeout(() => {
      const generatedDraft: CourseDraft = {
        id: `draft-ai-${Date.now().toString().slice(-6)}`,
        title: aiTopic.trim(),
        tagline: `Accelerate your practical mastery of ${aiTopic.trim()} with structured lessons and labs.`,
        description: `Comprehensive AI-generated curriculum covering foundational theory, hands-on implementation, and capstone challenges in ${aiTopic.trim()}.`,
        category: "fullstack",
        level: aiLevel,
        duration: "3.5 Hours",
        accessTier: "pro",
        language: "English (US)",
        hasCertificate: true,
        targetAudience: aiAudience || "Developers and technical engineers",
        prerequisites: ["Core programming literacy", "Command-line basics"],
        learningOutcomes: [
          `Master core architectural paradigms in ${aiTopic.trim()}`,
          "Implement high-performance production code pipelines",
          "Deploy, test, and evaluate system reliability",
        ],
        skills: `${aiTopic.trim()}, Architecture, Production, Testing`,
        bannerGradient: "linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)",
        thumbnailUrl: "",
        modules: [
          {
            id: `mod-ai-1`,
            title: `Module 1: Foundations & Architecture of ${aiTopic.trim()}`,
            summary: `Core principles, runtime execution models, and setup prerequisites.`,
            duration: "1.5 Hours",
            unlockMode: "immediate",
            lessons: [
              {
                id: `les-ai-1-1`,
                title: `Lesson 1: Deep Dive into ${aiTopic.trim()}`,
                duration: "20 min",
                format: "hybrid",
                freePreview: true,
                blocks: [
                  {
                    id: `blk-ai-1`,
                    type: "rich_text",
                    title: `Architecture Overview`,
                    content: `Welcome to ${aiTopic.trim()}. In this section we dissect the fundamental architecture, data flow, and trade-offs of this technology.`,
                  },
                  {
                    id: `blk-ai-2`,
                    type: "callout",
                    calloutTone: "tip",
                    title: "Key Takeaway",
                    calloutMessage: "Designing for isolation and composability guarantees low latency and seamless scaling under high concurrency.",
                  },
                ],
              },
              {
                id: `les-ai-1-2`,
                title: "Lesson 2: Interactive Code Implementation",
                duration: "25 min",
                format: "interactive",
                freePreview: true,
                blocks: [
                  {
                    id: `blk-ai-3`,
                    type: "code",
                    title: "Live Code Runner",
                    codeLanguage: "typescript",
                    codeSnippet: `// Initialize ${aiTopic.trim()} Pipeline\nexport async function runPipeline() {\n  console.log("Pipeline initialized successfully for: ${aiTopic.trim()}");\n  return { status: 200, success: true };\n}`,
                    codeOutput: "Pipeline initialized successfully [OK 200]",
                  },
                ],
              },
            ],
          },
          {
            id: `mod-ai-2`,
            title: `Module 2: Advanced Design & Real-World Capstones`,
            summary: `Production deployment, error handling, and performance optimization.`,
            duration: "2.0 Hours",
            unlockMode: "immediate",
            lessons: [
              {
                id: `les-ai-2-1`,
                title: "Lesson 3: Resiliency & Failure Recovery Patterns",
                duration: "30 min",
                format: "hybrid",
                blocks: [
                  {
                    id: `blk-ai-4`,
                    type: "quiz",
                    title: "Concept Verification Checkpoint",
                    quizQuestion: `What is the primary architectural goal when scaling ${aiTopic.trim()} in production?`,
                    quizOptions: [
                      "Decoupling bottlenecks and ensuring idempotent state recovery",
                      "Increasing CPU frequency without horizontal scaling",
                      "Eliminating asynchronous event handling",
                      "Hardcoding configurations directly into binary builds",
                    ],
                    quizCorrectIndex: 0,
                    quizExplanation: "Idempotent decoupled services allow automatic retries and eliminate cascading failures.",
                    quizPoints: 25,
                  },
                ],
              },
            ],
          },
        ],
      };

      setCourseDraft(generatedDraft);
      setActiveTemplateBadge("AI Generated Curriculum");
      syncModuleSelections(generatedDraft);
      setIsGeneratingAi(false);
      setShowAiModal(false);
      showToast("AI course curriculum generated successfully!");
    }, 1200);
  };

  // Live Student Preview states (quizzes interactive answering)
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({});
  const [showQuizFeedback, setShowQuizFeedback] = useState<Record<string, boolean>>({});

  // Visual Studio Builder states (matching Image 1)
  const [studioStep, setStudioStep] = useState<1 | 2 | 3>(2);
  const [selectedBlockId, setSelectedBlockId] = useState<string>("");
  const [canvasZoom, setCanvasZoom] = useState<string>("100%");
  const [canvasDevice, setCanvasDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [showGridLines, setShowGridLines] = useState<boolean>(true);
  const [activeRightTab, setActiveRightTab] = useState<"settings" | "style">("settings");
  const [activeLeftTab, setActiveLeftTab] = useState<"elements" | "templates">("elements");
  const [elementSearch, setElementSearch] = useState<string>("");
  const [showCourseDetailsModal, setShowCourseDetailsModal] = useState<boolean>(false);
  const [showReviewPublishModal, setShowReviewPublishModal] = useState<boolean>(false);
  const [showFullStudentPreview, setShowFullStudentPreview] = useState<boolean>(false);

  // Helper to mutate blocks for a specific module + lesson
  const updateLessonBlocks = (
    modId: string,
    lessonId: string,
    updater: (prev: ContentBlock[]) => ContentBlock[]
  ) => {
    if (!modId || !lessonId) return;
    setCourseDraft((prevDraft) => {
      if (!prevDraft) return prevDraft;
      return {
        ...prevDraft,
        modules: prevDraft.modules.map((m) => {
          if (m.id !== modId) return m;
          return {
            ...m,
            lessons: m.lessons.map((l) => {
              if (l.id !== lessonId) return l;
              return {
                ...l,
                blocks: updater(l.blocks),
              };
            }),
          };
        }),
      };
    });
  };

  // Block management
  const handleAddBlock = (type: ContentBlockType, modId?: string, lessonId?: string) => {
    const targetModId = modId || activeModule?.id || "";
    const targetLessonId = lessonId || activeLesson?.id || "";
    if (!targetModId || !targetLessonId) return;

    const newId = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let newBlock: ContentBlock;

    switch (type) {
      case "video":
        newBlock = {
          id: newId,
          type: "video",
          title: "Video Lecture Walkthrough",
          videoUrl: "https://www.youtube-nocookie.com/embed/aircAruvnKk",
          videoDuration: "12:00",
          videoProvider: "youtube",
          timestamps: [
            { time: "00:00", label: "Introduction & Setup" },
            { time: "04:30", label: "Architecture Walkthrough" },
          ],
        };
        break;
      case "rich_text":
        newBlock = {
          id: newId,
          type: "rich_text",
          title: "Core Concepts & Explanations",
          content: "Write in-depth explanations, markdown headers, and theoretical notes here...",
        };
        break;
      case "diagram":
        newBlock = {
          id: newId,
          type: "diagram",
          title: "System Architecture & Flowchart",
          diagramType: "flowchart",
          diagramCode:
            "[Client Browser / App] -> [API Gateway & Ingress]\n[API Gateway & Ingress] -> [Microservice Core Service]\n[Microservice Core Service] -> [Persistent Database Storage]",
        };
        break;
      case "code":
        newBlock = {
          id: newId,
          type: "code",
          title: "Hands-on Code Implementation",
          codeLanguage: "typescript",
          codeSnippet: `// Type-Safe Handler Example\ninterface UserEvent {\n  id: string;\n  name: string;\n}\n\nexport function handleEvent(evt: UserEvent) {\n  console.log("Processed event:", evt.name);\n}`,
          codeOutput: "Processed event: user-auth-verified [STATUS 200 OK]",
        };
        break;
      case "image":
        newBlock = {
          id: newId,
          type: "image",
          title: "Inline Architecture Diagram",
          imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80",
          imageCaption: "Figure: High-availability component interactions across clusters.",
          imageLayout: "contained",
        };
        break;
      case "callout":
        newBlock = {
          id: newId,
          type: "callout",
          title: "Pro-Tip Highlight",
          calloutTone: "tip",
          calloutMessage: "Highlight key performance considerations, gotchas, or interview tips.",
        };
        break;
      case "quiz":
        newBlock = {
          id: newId,
          type: "quiz",
          title: "Knowledge Checkpoint",
          quizQuestion: "What is the primary advantage of decoupled asynchronous event streams?",
          quizOptions: [
            "Downstream service latency does not block upstream producers",
            "It eliminates the need for database storage completely",
            "It automatically writes all client frontend code",
            "It requires zero network bandwidth",
          ],
          quizCorrectIndex: 0,
          quizExplanation: "Event streams decouple time and state, allowing producers to dispatch events without waiting on downstream consumers.",
          quizPoints: 20,
        };
        break;
      case "checklist":
        newBlock = {
          id: newId,
          type: "checklist",
          title: "Hands-on Action Checklist",
          checklistItems: [
            { id: "c1", text: "Configure environment variables and API keys", done: false },
            { id: "c2", text: "Run database migration script", done: false },
            { id: "c3", text: "Execute automated integration test suite", done: false },
          ],
        };
        break;
      case "resources":
        newBlock = {
          id: newId,
          type: "resources",
          title: "Reference Downloads & Assets",
          resourceFiles: [
            { name: "Architecture_Cheatsheet.pdf", url: "#", size: "2.1 MB", type: "PDF" },
            { name: "starter-lab-code.zip", url: "#", size: "1.4 MB", type: "ZIP" },
          ],
        };
        break;
      default:
        return;
    }

    setActiveModuleId(targetModId);
    setActiveLessonId(targetLessonId);
    updateLessonBlocks(targetModId, targetLessonId, (prev) => [...prev, newBlock]);
    showToast(`Added ${type} block to topic`);
  };

  const handleUpdateBlock = (
    blockId: string,
    partial: Partial<ContentBlock>,
    modId?: string,
    lessonId?: string
  ) => {
    updateLessonBlocks(modId || activeModule?.id || "", lessonId || activeLesson?.id || "", (prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, ...partial } : b))
    );
  };

  const handleDeleteBlock = (blockId: string, modId?: string, lessonId?: string) => {
    updateLessonBlocks(modId || activeModule?.id || "", lessonId || activeLesson?.id || "", (prev) =>
      prev.filter((b) => b.id !== blockId)
    );
  };

  const handleMoveBlock = (
    blockId: string,
    direction: "up" | "down",
    modId?: string,
    lessonId?: string
  ) => {
    updateLessonBlocks(modId || activeModule?.id || "", lessonId || activeLesson?.id || "", (prev) => {
      const idx = prev.findIndex((b) => b.id === blockId);
      if (idx === -1) return prev;
      if (direction === "up" && idx === 0) return prev;
      if (direction === "down" && idx === prev.length - 1) return prev;

      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  // Module and Lesson actions
  const handleAddModule = () => {
    if (!courseDraft) return;
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newModId = `mod-${suffix}`;
    const newLesId = `les-${suffix}-1`;
    const newMod: StudioModule = {
      id: newModId,
      title: `Module ${courseDraft.modules.length + 1}: Practical Applications`,
      summary: "Understand advanced patterns and architectural trade-offs.",
      duration: "2.5 Hours",
      unlockMode: "immediate",
      lessons: [
        {
          id: newLesId,
          title: "Topic 1: Architectural Foundations",
          duration: "20 min",
          format: "hybrid",
          freePreview: true,
          blocks: [
            {
              id: `blk-init-${suffix}`,
              type: "rich_text",
              title: "Module Objectives",
              content: "Describe what will be built and mastered in this module.",
            },
          ],
        },
      ],
    };

    setCourseDraft((prev) => (prev ? { ...prev, modules: [...prev.modules, newMod] } : prev));
    setActiveModuleId(newModId);
    setActiveLessonId(newLesId);
    setActiveLessonByModule((prev) => ({ ...prev, [newModId]: newLesId }));
    setCollapsedModules((prev) => ({ ...prev, [newModId]: false }));
    requestAnimationFrame(() => {
      moduleRefs.current[newModId]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    showToast("Added new module to curriculum");
  };

  const handleUpdateModule = (modId: string, partial: Partial<StudioModule>) => {
    setCourseDraft((prev) =>
      prev
        ? {
            ...prev,
            modules: prev.modules.map((m) => (m.id === modId ? { ...m, ...partial } : m)),
          }
        : prev
    );
  };

  const handleDeleteModule = (modId: string) => {
    if (!courseDraft || courseDraft.modules.length <= 1) {
      showToast("At least one module is required");
      return;
    }
    const remaining = courseDraft.modules.filter((m) => m.id !== modId);
    setCourseDraft({ ...courseDraft, modules: remaining });
    if (activeModuleId === modId && remaining.length > 0) {
      setActiveModuleId(remaining[0].id);
      setActiveLessonId(remaining[0].lessons[0]?.id || "");
    }
    showToast("Removed module from curriculum");
  };

  const handleAddLesson = (modId: string) => {
    if (!courseDraft) return;
    const targetMod = courseDraft.modules.find((m) => m.id === modId);
    if (!targetMod) return;

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newLesId = `les-${suffix}`;
    const newLesson: StudioLesson = {
      id: newLesId,
      title: `Topic ${targetMod.lessons.length + 1}: Hands-on Exercise`,
      duration: "20 min",
      format: "hybrid",
      freePreview: true,
      blocks: [
        {
          id: `blk-init-${suffix}`,
          type: "rich_text",
          title: "Topic Overview",
          content: "Add detailed instructions, code, diagrams, or video lectures below.",
        },
      ],
    };

    setCourseDraft((prev) =>
      prev
        ? {
            ...prev,
            modules: prev.modules.map((m) =>
              m.id === modId ? { ...m, lessons: [...m.lessons, newLesson] } : m
            ),
          }
        : prev
    );
    setActiveModuleId(modId);
    setActiveLessonId(newLesId);
    setActiveLessonByModule((prev) => ({ ...prev, [modId]: newLesId }));
    showToast("Added topic to module");
  };

  // Save / Publish Course to Context
  const handleSaveAndPublish = () => {
    if (!courseDraft) return;
    if (!courseDraft.title.trim()) {
      alert("Please provide a Course Title before publishing.");
      return;
    }

    // Convert draft modules to CourseContext structure (preserving freePreview & lock settings)
    const convertedModules: Module[] = courseDraft.modules.map((m, mIdx) => ({
      id: m.id,
      title: m.title,
      duration: m.duration,
      isFreePreview: m.lessons.some((l) => Boolean(l.freePreview)) || mIdx === 0,
      requiredTier: courseDraft.accessTier === "free" ? "free" : "pro",
      lessons: m.lessons.map((les) => {
        const videoBlock = les.blocks.find((b) => b.type === "video");
        const codeBlock = les.blocks.find((b) => b.type === "code");
        const quizBlock = les.blocks.find((b) => b.type === "quiz");

        const convertedLesson: Lesson = {
          id: les.id,
          title: les.title,
          duration: les.duration,
          type: videoBlock ? "video" : codeBlock ? "code" : "reading",
          isFreePreview: Boolean(les.freePreview),
          requiredTier: les.freePreview ? "free" : courseDraft.accessTier === "free" ? "free" : "pro",
          videoUrl: videoBlock?.videoUrl || "",
          summary: les.blocks.find((b) => b.title)?.title || les.title,
          notes: les.blocks
            .map((b) => {
              if (b.type === "rich_text") return b.content;
              if (b.type === "callout") return `> [!${b.calloutTone?.toUpperCase()}] ${b.calloutMessage}`;
              if (b.type === "diagram") return `\`\`\`mermaid\n${b.diagramCode}\n\`\`\``;
              return "";
            })
            .filter(Boolean)
            .join("\n\n"),
          codeSnippet: codeBlock?.codeSnippet || "",
          blocks: les.blocks,
          quiz: quizBlock
            ? {
                question: quizBlock.quizQuestion || "",
                options: quizBlock.quizOptions || [],
                correctIndex: quizBlock.quizCorrectIndex || 0,
                explanation: quizBlock.quizExplanation || "",
              }
            : undefined,
        };
        return convertedLesson;
      }),
    }));

    const courseSlug = courseDraft.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const courseData: Course = {
      id: courseDraft.id.startsWith("draft-") ? `course-${Date.now().toString().slice(-4)}` : courseDraft.id,
      slug: courseSlug,
      title: courseDraft.title,
      tagline: courseDraft.tagline || "Comprehensive hands-on curriculum",
      description: courseDraft.description || "In-depth masterclass designed for engineering professionals.",
      category: courseDraft.category,
      categoryLabel:
        courseDraft.category === "ai"
          ? "AI & Autonomous Systems"
          : courseDraft.category === "fullstack"
          ? "Full-Stack & Systems"
          : courseDraft.category === "devops"
          ? "Cloud & DevOps"
          : courseDraft.category === "security"
          ? "Cybersecurity & Networks"
          : "Product & UI/UX",
      level: courseDraft.level,
      duration: courseDraft.duration,
      lessonsCount: convertedModules.reduce((acc, m) => acc + m.lessons.length, 0),
      studentsCount: existingCourse?.studentsCount || 0,
      rating: existingCourse?.rating || 5.0,
      reviewsCount: existingCourse?.reviewsCount || 0,
      price: courseDraft.accessTier === "free" ? 0 : 49,
      featured: true,
      bannerGradient: courseDraft.bannerGradient,
      thumbnailUrl: courseDraft.thumbnailUrl.trim() || undefined,
      instructor: {
        name: user?.name || "Dr. Sarah Chen",
        role: "Principal Systems Architect",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        company: "Astra Systems Lab",
      },
      skills: courseDraft.skills.split(",").map((s) => s.trim()).filter(Boolean),
      modules: convertedModules,
    };

    if (existingCourse) {
      updateCourse(courseData.id, courseData);
    } else {
      createCourse(courseData);
    }

    showToast(`Published "${courseDraft.title}" to catalog successfully!`);
    setTimeout(() => {
      if (onSaved) onSaved(courseData.id);
    }, 1800);
  };

  // Helper visual renderer for Flowcharts
  const renderFlowchartVisual = (code?: string) => {
    const lines = (code || "").split("\n").filter((l) => l.includes("->"));
    if (lines.length === 0) {
      return (
        <div className="p-4 rounded-xl bg-slate-900 text-slate-300 font-mono text-xs">
          {code || "No diagram connections defined"}
        </div>
      );
    }

    return (
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 space-y-4">
        <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-slate-800">
          <span className="font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span> Live SVG Flowchart Diagram
          </span>
          <span className="text-[10px] uppercase font-bold text-cyan-400">Interactive Architecture View</span>
        </div>

        <div className="flex flex-col items-center gap-2.5 py-2">
          {lines.map((line, idx) => {
            const parts = line.split("->").map((p) => p.replace(/[\[\]]/g, "").trim());
            const source = parts[0];
            const target = parts[1];

            return (
              <div key={idx} className="flex flex-col items-center w-full max-w-md">
                <div className="w-full p-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-center font-mono text-xs font-bold text-cyan-200 shadow-sm">
                  {source}
                </div>
                <div className="h-5 w-0.5 bg-gradient-to-b from-cyan-500 to-indigo-500 relative my-0.5">
                  <div className="absolute -bottom-1 -left-1 text-[10px] text-indigo-400">▼</div>
                </div>
                {idx === lines.length - 1 && (
                  <div className="w-full p-2.5 rounded-xl bg-indigo-950 border border-indigo-500/40 text-center font-mono text-xs font-bold text-indigo-200 shadow-sm">
                    {target}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // =========================================================================
  // VIEW A: TEMPLATE GALLERY & STARTER PICKER (Shown when no draft is active)
  // =========================================================================
  if (!courseDraft) {
    const filteredTemplates = PREDEFINED_TEMPLATES.filter((tpl) => {
      if (selectedCategory !== 'All' && tpl.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          tpl.title.toLowerCase().includes(q) ||
          tpl.description.toLowerCase().includes(q) ||
          tpl.category.toLowerCase().includes(q) ||
          tpl.tagline.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortOption === "duration") {
        return parseFloat(a.duration) - parseFloat(b.duration);
      }
      if (sortOption === "lessons") {
        return b.lessonsCount - a.lessonsCount;
      }
      if (sortOption === "beginner") {
        const rank: Record<string, number> = { Beginner: 1, Intermediate: 2, Advanced: 3 };
        return (rank[a.badge] || 2) - (rank[b.badge] || 2);
      }
      return 0;
    });

    const visibleTemplates = showAllTemplates || selectedCategory !== "All" || searchQuery.trim()
      ? filteredTemplates
      : filteredTemplates.slice(0, 6);

    return (
      <div className="space-y-8 animate-in fade-in duration-200">
        {/* 1. PAGE HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2 relative">
          <div className="space-y-3 z-10">
            {/* Top pill badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60 shadow-2xs">
              <span>✧</span> Create. Learn. Grow.
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--foreground)]">
              Course <span className="text-blue-600 dark:text-blue-500">Studio</span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-[var(--muted)] font-normal max-w-xl">
              Create, manage and publish your learning experiences.
            </p>

            {/* 3 Action Buttons */}
            <div className="flex items-center gap-3 pt-2 flex-wrap">
              <button
                onClick={handleStartFromScratch}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all flex items-center gap-2 hover:shadow-md cursor-pointer"
              >
                <span className="text-base leading-none">＋</span> Create Course
              </button>

              <button
                onClick={() => {
                  if (onManageCourses) {
                    onManageCourses();
                  } else {
                    showToast("Switching to Course Directory...");
                  }
                }}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-soft)] hover:border-slate-300 dark:hover:border-slate-600 text-[var(--foreground)] transition-colors flex items-center gap-2 shadow-2xs cursor-pointer"
              >
                <span>▦</span> Manage Courses
              </button>

              <button
                onClick={() => {
                  if (onStudentPreview) {
                    onStudentPreview();
                  } else {
                    showToast("Previewing Student Classroom...");
                  }
                }}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-soft)] hover:border-slate-300 dark:hover:border-slate-600 text-[var(--foreground)] transition-colors flex items-center gap-2 shadow-2xs cursor-pointer"
              >
                <span>👁</span> Student Preview
              </button>
            </div>
          </div>

          {/* Right Header 3D Laptop Graphic */}
          <CourseStudioHeaderIllustration />
        </div>

        {/* 2. CREATE YOUR NEXT COURSE & EXPLORE TEMPLATES */}
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left: Create your next course */}
          <div className="space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
                Create your next course
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
                Start from scratch or choose a professionally designed template.
              </p>
            </div>

            {/* Option card box */}
            <div
              onClick={handleStartFromScratch}
              className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] hover:border-blue-400 hover:bg-[var(--surface)] transition-all cursor-pointer flex items-center justify-between group shadow-2xs"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl shrink-0 group-hover:scale-105 transition-transform">
                  ＋
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[var(--foreground)]">
                    Start from scratch
                  </h4>
                  <p className="text-xs text-[var(--muted)]">
                    Build a completely customized course.
                  </p>
                </div>
              </div>

              <span className="text-xl text-[var(--muted)] group-hover:translate-x-1 transition-transform group-hover:text-blue-600">
                ›
              </span>
            </div>

            {/* Blue Primary Button */}
            <button
              onClick={handleStartFromScratch}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer hover:shadow-md"
            >
              Create blank course
            </button>

            {/* Secondary AI Prompt */}
            <div className="pt-1 flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Need structured guidance?</span>
              <button
                onClick={() => setShowAiModal(true)}
                className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>✨</span> AI Course Wizard →
              </button>
            </div>
          </div>

          {/* Right: Explore templates */}
          <div className="space-y-4 lg:border-l lg:border-[var(--border)] lg:pl-8">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
                  Explore templates
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50">
                  5 available
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
                Choose a ready-made structure and customize it to your needs.
              </p>
            </div>

            {/* 3D Isometric Layered Stack Graphic */}
            <ExploreTemplatesGraphic />
          </div>
        </div>

        {/* 3. BROWSE TEMPLATES */}
        <div className="space-y-6">
          {/* Header Row: Title & Search/Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center text-lg font-bold">
                <svg className="w-5 h-5 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black text-[var(--foreground)] tracking-tight">
                  Browse Templates
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Find the perfect template to get started quickly.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)]">
                  🔍
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full pl-8 pr-8 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Filter / Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as any)}
                  className="appearance-none pl-3 pr-8 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer"
                >
                  <option value="popularity">🌪️ Filter ▾</option>
                  <option value="duration">⏱ Shortest Duration</option>
                  <option value="lessons">📖 Most Lessons</option>
                  <option value="beginner">🎯 Beginner First</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {["All", "DSA", "System Design", "AI", "Java", "English", "React"].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-[var(--surface)] hover:bg-[var(--surface-soft)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 3-Column Template Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTemplates.map((tpl) => {
              const isFav = favoriteIds.includes(tpl.id);
              return (
                <div
                  key={tpl.id}
                  onClick={() => setPreviewModalTemplate(tpl)}
                  className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden hover:border-blue-400 hover:shadow-lg transition-all group flex flex-col justify-between cursor-pointer"
                >
                  {/* Thumbnail Banner Area */}
                  <div className="relative w-full h-36 border-b border-[var(--border-soft)]">
                    <TemplateThumbnail type={tpl.thumbnailType} />

                    {/* Level Badge in top right */}
                    <div className="absolute top-2.5 right-2.5 z-10">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          tpl.badge === "Beginner"
                            ? "bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300 border border-sky-200 dark:border-sky-800"
                            : tpl.badge === "Intermediate"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : "bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                        }`}
                      >
                        {tpl.badge}
                      </span>
                    </div>

                    {/* Favorite Heart in top left */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(tpl.id);
                      }}
                      className="absolute top-2.5 left-2.5 z-10 w-7 h-7 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs transition-transform hover:scale-110 shadow-2xs"
                      title={isFav ? "Remove from favorites" : "Save to favorites"}
                    >
                      <span className={isFav ? "text-red-500 font-bold" : "text-slate-400 font-normal"}>
                        {isFav ? "♥" : "♡"}
                      </span>
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-base font-bold text-[var(--foreground)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {tpl.title}
                      </h4>
                      <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-2 mt-1">
                        {tpl.description}
                      </p>
                    </div>

                    {/* Bottom Meta Bar */}
                    <div className="pt-3 mt-3 border-t border-[var(--border-soft)] flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3 text-[var(--muted)] text-[11px] font-semibold">
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3 text-blue-500 fill-current" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                          {tpl.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3 text-blue-500 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          {tpl.lessonsCount} Lessons
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTemplate(tpl);
                        }}
                        className="px-3 py-1.5 rounded-xl border border-blue-500/30 text-blue-600 dark:text-blue-400 font-bold text-xs hover:bg-blue-600 hover:text-white transition-all flex items-center gap-1 shadow-2xs group-hover:bg-blue-600 group-hover:text-white"
                      >
                        Use Template →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More Templates button */}
          {selectedCategory === "All" && !searchQuery.trim() && (
            <div className="pt-4 flex justify-center">
              <button
                onClick={() => setShowAllTemplates(!showAllTemplates)}
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-[var(--surface)] hover:bg-[var(--surface-soft)] border border-[var(--border)] hover:border-blue-400 text-[var(--foreground)] transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                {showAllTemplates ? "Show Fewer Templates ▴" : "Load More Templates ▾"}
              </button>
            </div>
          )}
        </div>

        {/* TEMPLATE PREVIEW MODAL */}
        {previewModalTemplate && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-2xl bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
              {/* Modal Header */}
              <div className="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{previewModalTemplate.icon}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-[var(--foreground)]">
                        {previewModalTemplate.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300">
                        {previewModalTemplate.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">
                      {previewModalTemplate.duration} • {previewModalTemplate.lessonsCount} Lessons • {previewModalTemplate.formatTag}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setPreviewModalTemplate(null)}
                  className="w-8 h-8 rounded-full bg-[var(--surface-soft)] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs text-[var(--foreground)]">
                <div>
                  <h4 className="font-bold text-[var(--muted)] uppercase tracking-wider text-[11px] mb-1">
                    Overview
                  </h4>
                  <p className="text-sm leading-relaxed">
                    {previewModalTemplate.draft.description || previewModalTemplate.description}
                  </p>
                </div>

                {previewModalTemplate.draft.learningOutcomes?.length > 0 && (
                  <div>
                    <h4 className="font-bold text-[var(--muted)] uppercase tracking-wider text-[11px] mb-2">
                      What You'll Learn
                    </h4>
                    <div className="space-y-1.5">
                      {previewModalTemplate.draft.learningOutcomes.map((outcome, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-[var(--muted)] uppercase tracking-wider text-[11px] mb-2">
                    Curriculum Modules ({previewModalTemplate.draft.modules.length})
                  </h4>
                  <div className="space-y-2">
                    {previewModalTemplate.draft.modules.map((mod, mIdx) => (
                      <div
                        key={mod.id}
                        className="p-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)]"
                      >
                        <div className="font-bold text-xs flex items-center justify-between">
                          <span>{mod.title}</span>
                          <span className="text-[10px] text-[var(--muted)]">{mod.duration}</span>
                        </div>
                        <div className="mt-2 space-y-1 pl-2 border-l border-slate-300 dark:border-slate-700">
                          {mod.lessons.map((les) => (
                            <div key={les.id} className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                              <span>• {les.title}</span>
                              <span className="text-[10px] uppercase font-semibold text-blue-500">
                                {les.format}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-[var(--border)] bg-[var(--surface-soft)] flex items-center justify-between">
                <button
                  onClick={() => setPreviewModalTemplate(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-soft)] cursor-pointer"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    const tpl = previewModalTemplate;
                    setPreviewModalTemplate(null);
                    handleSelectTemplate(tpl);
                  }}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  Use This Template →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI COURSE GENERATOR MODAL */}
        {showAiModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-lg bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <span className="text-xl">✨</span>
                  <h3 className="text-base font-bold text-[var(--foreground)]">
                    AI Course Curriculum Wizard
                  </h3>
                </div>
                <button
                  onClick={() => setShowAiModal(false)}
                  className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-[var(--foreground)] block mb-1">
                    Course Topic or Skill
                  </label>
                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g. Next.js 15 Server Components & Server Actions"
                    className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
                  />
                  {/* Sample suggestions */}
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    {["Next.js 15 & Server Actions", "Python for AI Agents", "Rust Systems Programming", "Kubernetes GitOps"].map(
                      (prompt) => (
                        <button
                          key={prompt}
                          onClick={() => setAiTopic(prompt)}
                          className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--surface-soft)] hover:bg-blue-500/10 hover:text-blue-500 border border-[var(--border)] cursor-pointer"
                        >
                          + {prompt}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="font-bold text-[var(--foreground)] block mb-1">
                    Target Audience
                  </label>
                  <input
                    type="text"
                    value={aiAudience}
                    onChange={(e) => setAiAudience(e.target.value)}
                    placeholder="e.g. Software engineers looking to master production AI"
                    className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-[var(--foreground)] block mb-1">
                      Skill Level
                    </label>
                    <select
                      value={aiLevel}
                      onChange={(e) => setAiLevel(e.target.value as any)}
                      className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-[var(--foreground)] block mb-1">
                      Curriculum Format
                    </label>
                    <select
                      value={aiFormat}
                      onChange={(e) => setAiFormat(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="hybrid">Complete Hybrid (Video + Text + Code)</option>
                      <option value="video">Pure Video Lectures</option>
                      <option value="code">Interactive Code Lab</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[var(--border)]">
                <button
                  onClick={() => setShowAiModal(false)}
                  disabled={isGeneratingAi}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-soft)] border border-[var(--border)] hover:bg-[var(--surface)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateAiCourse}
                  disabled={isGeneratingAi}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isGeneratingAi ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Generating Curriculum...
                    </>
                  ) : (
                    <>
                      <span>✨</span> Generate Course Draft
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW B: ACTIVE COURSE CREATOR STUDIO & LIVE STUDENT PREVIEW
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold flex items-center gap-2 border border-emerald-500/50 animate-in fade-in slide-in-from-bottom-2">
          <span className="text-emerald-400">✓</span>
          {toastMsg}
        </div>
      )}

      {/* Top Banner & Mode Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 md:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              if (confirm("Go back to Template Gallery? Any unsaved edits will be discarded.")) {
                setCourseDraft(null);
              }
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-soft)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--foreground)] transition-colors shrink-0 flex items-center gap-1.5"
            title="Pick a different template or start over"
          >
            <span>←</span> Templates
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[var(--foreground)] truncate">
                {courseDraft.title || "Untitled Course Draft"}
              </h2>
              {activeTemplateBadge && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                  Based on: {activeTemplateBadge}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--muted)] truncate">
              {courseDraft.modules.length} Modules •{" "}
              {courseDraft.modules.reduce((acc, m) => acc + m.lessons.length, 0)} Topics • Universal Multi-Modal Builder
            </p>
          </div>
        </div>

        {/* View Toggles & Actions */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <div className="flex rounded-xl bg-[var(--surface-soft)] p-0.5 border border-[var(--border)] text-xs">
            <button
              onClick={() => setActiveView("editor")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                activeView === "editor"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              <span>✏️</span> Studio Editor
            </button>
            <button
              onClick={() => setActiveView("preview")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                activeView === "preview"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              <span>👁️</span> Live Student Preview
            </button>
          </div>

          {onCancel && (
            <button
              onClick={onCancel}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--surface-soft)] border border-[var(--border)] hover:bg-[var(--surface)] text-[var(--muted)]"
            >
              Close
            </button>
          )}

          <button
            onClick={handleSaveAndPublish}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>💾</span> Publish Course
          </button>
        </div>
      </div>

      {/* 6-Step Course Creation Wizard Bar */}
      <div className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { step: "1. Basic Info", action: () => setActiveView("editor") },
            { step: "2. Structure", action: () => setActiveView("editor") },
            { step: "3. Content Builder", action: () => setActiveView("editor") },
            { step: "4. Assessments", action: () => setActiveView("editor") },
            { step: "5. Preview", action: () => setActiveView("preview"), active: activeView === "preview" },
            { step: "6. Publish", action: handleSaveAndPublish },
          ].map((w) => (
            <button
              key={w.step}
              type="button"
              onClick={w.action}
              className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                w.active
                  ? "bg-[#2863F2] text-white"
                  : "bg-[var(--surface-soft)] border border-[var(--border)] hover:border-[#2863F2]"
              }`}
            >
              {w.step}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--muted)]">
          <span>Structure:</span>
          <span className="px-2.5 py-1 rounded-lg bg-[#2863F2]/10 text-[#2863F2] font-bold">
            Module / Hybrid / Video / Test / Docs
          </span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 1. STUDIO EDITOR VIEW (Clean, spacious, full width) */}
      {/* ===================================================================== */}
      {activeView === "editor" && (
        <div className="space-y-6">
          {/* SECTION 1: COURSE METADATA & COMPREHENSIVE SETTINGS */}
          <div className="p-5 md:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-2">
                  <span>1. Course Overview, Metadata & Pedagogical Settings</span>
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Universal configuration compatible with all disciplines, pricing models, and target skill levels.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Course Title */}
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-[var(--foreground)]">Course Title</label>
                <input
                  type="text"
                  value={courseDraft.title}
                  onChange={(e) => setCourseDraft({ ...courseDraft, title: e.target.value })}
                  placeholder="e.g. Distributed Systems Architecture & Protocol Buffers"
                  className="w-full p-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-sm font-bold text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {/* Tagline */}
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-[var(--foreground)]">Punchy Hook / Tagline</label>
                <input
                  type="text"
                  value={courseDraft.tagline}
                  onChange={(e) => setCourseDraft({ ...courseDraft, tagline: e.target.value })}
                  placeholder="e.g. Master high-throughput microservices, flowcharts, and resilient APIs"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-[var(--foreground)]">Full Course Description & Overview</label>
                <textarea
                  value={courseDraft.description}
                  onChange={(e) => setCourseDraft({ ...courseDraft, description: e.target.value })}
                  rows={3}
                  placeholder="Explain the core competencies, projects, and architecture covered throughout this course..."
                  className="w-full p-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] resize-y leading-relaxed"
                />
              </div>

              {/* Domain / Discipline */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Discipline / Domain</label>
                <select
                  value={courseDraft.category}
                  onChange={(e) => setCourseDraft({ ...courseDraft, category: e.target.value as any })}
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)]"
                >
                  <option value="fullstack">Full-Stack & Systems Engineering</option>
                  <option value="ai">AI & Autonomous Agents</option>
                  <option value="devops">Cloud, DevOps & High Availability</option>
                  <option value="security">Cybersecurity & Networking</option>
                  <option value="design">Product Design & UI/UX</option>
                </select>
              </div>

              {/* Difficulty Level */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Difficulty Level</label>
                <select
                  value={courseDraft.level}
                  onChange={(e) => setCourseDraft({ ...courseDraft, level: e.target.value as any })}
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)]"
                >
                  <option value="Beginner">Beginner (Foundations & Syntax)</option>
                  <option value="Intermediate">Intermediate (Real-world Architecture)</option>
                  <option value="Advanced">Advanced (Scale & Internal Mechanics)</option>
                  <option value="All Levels">All Levels (Comprehensive)</option>
                </select>
              </div>

              {/* Duration & Access Tier */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Estimated Total Duration</label>
                <input
                  type="text"
                  value={courseDraft.duration}
                  onChange={(e) => setCourseDraft({ ...courseDraft, duration: e.target.value })}
                  placeholder="e.g. 14.5 Hours"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Subscription Access Tier</label>
                <select
                  value={courseDraft.accessTier}
                  onChange={(e) => setCourseDraft({ ...courseDraft, accessTier: e.target.value as any })}
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                >
                  <option value="free">Free Community Course ($0)</option>
                  <option value="pro">Pro Subscription Required ($49/mo)</option>
                  <option value="enterprise">Enterprise Teams Only</option>
                </select>
              </div>

              {/* Target Audience */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Target Audience / Who is this for?</label>
                <input
                  type="text"
                  value={courseDraft.targetAudience}
                  onChange={(e) => setCourseDraft({ ...courseDraft, targetAudience: e.target.value })}
                  placeholder="e.g. Junior backend engineers moving to distributed architectures"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
              </div>

              {/* Skills Tags */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Skills Acquired (comma separated)</label>
                <input
                  type="text"
                  value={courseDraft.skills}
                  onChange={(e) => setCourseDraft({ ...courseDraft, skills: e.target.value })}
                  placeholder="Go, gRPC, Protobuf, Kafka, Docker, Microservices"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: CURRICULUM HIERARCHY & DYNAMIC CONTENT BLOCKS */}
          <div className="p-5 md:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  2. Curriculum Hierarchy & Modular Block Assembly ({courseDraft.modules.length}{" "}
                  {courseDraft.modules.length === 1 ? "Module" : "Modules"})
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Organize units into modules and topics. Each topic can freely mix text, flowcharts, code, videos, and quizzes.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddModule}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent)] text-white hover:opacity-90 transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-xs cursor-pointer"
              >
                <span>+</span> Add New Module
              </button>
            </div>

            {/* Stacked Module Cards (each "+ Add New Module" click appends a full module builder card below) */}
            <div className="space-y-6">
              {courseDraft.modules.map((mod, modIdx) => {
                const modActiveLessonId = activeLessonByModule[mod.id] || mod.lessons[0]?.id || "";
                const modActiveLesson =
                  mod.lessons.find((l) => l.id === modActiveLessonId) || mod.lessons[0];
                const isCollapsed = !!collapsedModules[mod.id];

                return (
                  <div
                    key={mod.id}
                    ref={(el) => {
                      moduleRefs.current[mod.id] = el;
                    }}
                    className={`p-4 md:p-5 rounded-2xl border space-y-5 transition-all ${
                      activeModule?.id === mod.id
                        ? "bg-[var(--surface)] border-[var(--accent)]/40 shadow-xs"
                        : "bg-[var(--surface)] border-[var(--border)]"
                    }`}
                  >
                    {/* Module Header & Title Editor */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <span className="px-2.5 py-1 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] text-[11px] font-extrabold uppercase tracking-wider shrink-0">
                          Module {modIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={mod.title}
                          onFocus={() => {
                            setActiveModuleId(mod.id);
                            if (modActiveLesson) setActiveLessonId(modActiveLesson.id);
                          }}
                          onChange={(e) => handleUpdateModule(mod.id, { title: e.target.value })}
                          placeholder={`Module ${modIdx + 1} Title`}
                          className="flex-1 min-w-0 p-2 text-xs font-bold rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-semibold text-[var(--muted)] px-2 py-1 rounded-lg bg-[var(--surface-soft)] border border-[var(--border)]">
                          {mod.lessons.length} {mod.lessons.length === 1 ? "Topic" : "Topics"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedModules((prev) => ({
                              ...prev,
                              [mod.id]: !prev[mod.id],
                            }))
                          }
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent)] cursor-pointer"
                        >
                          {isCollapsed ? "Expand" : "Collapse"}
                        </button>
                        {courseDraft.modules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteModule(mod.id)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-rose-500 bg-rose-500/5 border border-rose-500/20 hover:bg-rose-500/10 cursor-pointer"
                            title="Delete Module"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {!isCollapsed && (
                      <div className="space-y-5">
                        {/* Topic Selector inside this Module */}
                        <div className="p-4 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider">
                              Active Topic / Lesson ({mod.lessons.length})
                            </label>
                            <button
                              type="button"
                              onClick={() => handleAddLesson(mod.id)}
                              className="text-[11px] text-[var(--accent)] font-bold hover:underline cursor-pointer"
                            >
                              + Add Topic
                            </button>
                          </div>
                          <select
                            value={modActiveLesson?.id || ""}
                            onChange={(e) => {
                              const lesId = e.target.value;
                              setActiveModuleId(mod.id);
                              setActiveLessonId(lesId);
                              setActiveLessonByModule((prev) => ({ ...prev, [mod.id]: lesId }));
                            }}
                            className="w-full p-2.5 text-xs rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-[var(--foreground)]"
                          >
                            {mod.lessons.map((les, idx) => (
                              <option key={les.id} value={les.id}>
                                {idx + 1}. {les.title} ({les.blocks.length} blocks)
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Active Topic Config Header */}
                        {modActiveLesson && (
                          <div className="p-4 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-2 space-y-1 min-w-0">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                                  Topic Title
                                </label>
                                <input
                                  type="text"
                                  value={modActiveLesson.title}
                                  onFocus={() => {
                                    setActiveModuleId(mod.id);
                                    setActiveLessonId(modActiveLesson.id);
                                  }}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCourseDraft((prevDraft) =>
                                      prevDraft
                                        ? {
                                            ...prevDraft,
                                            modules: prevDraft.modules.map((m) =>
                                              m.id !== mod.id
                                                ? m
                                                : {
                                                    ...m,
                                                    lessons: m.lessons.map((l) =>
                                                      l.id !== modActiveLesson.id
                                                        ? l
                                                        : { ...l, title: val }
                                                    ),
                                                  }
                                            ),
                                          }
                                        : prevDraft
                                    );
                                  }}
                                  className="w-full p-2.5 text-xs rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-[var(--foreground)]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                                  Duration &amp; Access
                                </label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={modActiveLesson.duration}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setCourseDraft((prevDraft) =>
                                        prevDraft
                                          ? {
                                              ...prevDraft,
                                              modules: prevDraft.modules.map((m) =>
                                                m.id !== mod.id
                                                  ? m
                                                  : {
                                                      ...m,
                                                      lessons: m.lessons.map((l) =>
                                                        l.id !== modActiveLesson.id
                                                          ? l
                                                          : { ...l, duration: val }
                                                      ),
                                                    }
                                              ),
                                            }
                                          : prevDraft
                                      );
                                    }}
                                    className="w-full p-2 text-xs rounded-xl bg-[var(--surface)] border border-[var(--border)] text-center font-bold"
                                  />
                                  <label className="flex items-center gap-1 text-[11px] font-semibold cursor-pointer shrink-0">
                                    <input
                                      type="checkbox"
                                      checked={modActiveLesson.freePreview ?? true}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setCourseDraft((prevDraft) =>
                                          prevDraft
                                            ? {
                                                ...prevDraft,
                                                modules: prevDraft.modules.map((m) =>
                                                  m.id !== mod.id
                                                    ? m
                                                    : {
                                                        ...m,
                                                        lessons: m.lessons.map((l) =>
                                                          l.id !== modActiveLesson.id
                                                            ? l
                                                            : { ...l, freePreview: checked }
                                                        ),
                                                      }
                                                ),
                                              }
                                            : prevDraft
                                        );
                                      }}
                                      className="rounded text-[var(--accent)]"
                                    />
                                    <span>Free Preview</span>
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Block Adder Toolbar */}
                        {modActiveLesson && (
                          <div className="space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                              Insert Content Block into Active Topic:
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 text-xs">
                              {[
                                { type: "rich_text" as ContentBlockType, icon: "📄", label: "Text / Article" },
                                { type: "diagram" as ContentBlockType, icon: "📊", label: "Flowchart / SVG" },
                                { type: "code" as ContentBlockType, icon: "💻", label: "Code Snippet" },
                                { type: "video" as ContentBlockType, icon: "🎥", label: "Video Lecture" },
                                { type: "image" as ContentBlockType, icon: "🖼️", label: "Inline Image" },
                                { type: "callout" as ContentBlockType, icon: "💡", label: "Callout / Tip" },
                                { type: "quiz" as ContentBlockType, icon: "❓", label: "Quiz Question" },
                                { type: "checklist" as ContentBlockType, icon: "📋", label: "Action Checklist" },
                                { type: "resources" as ContentBlockType, icon: "📦", label: "File Downloads" },
                              ].map((btn) => (
                                <button
                                  key={btn.type}
                                  type="button"
                                  onClick={() => handleAddBlock(btn.type, mod.id, modActiveLesson.id)}
                                  className="p-3 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--surface)] text-[var(--foreground)] font-semibold transition-all flex items-center gap-2 group text-left shadow-2xs cursor-pointer"
                                >
                                  <span className="text-base group-hover:scale-115 transition-transform">
                                    {btn.icon}
                                  </span>
                                  <span className="truncate">{btn.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Block Sequence List */}
                        {modActiveLesson && (
                          <div className="space-y-4 pt-2">
                            <div className="flex items-center justify-between text-xs text-[var(--muted)] font-semibold border-b border-[var(--border)] pb-2">
                              <span>Assembled Content Blocks ({modActiveLesson.blocks.length})</span>
                              <span>Drag or move up/down to arrange the student reading flow</span>
                            </div>

                            {modActiveLesson.blocks.length === 0 ? (
                              <div className="p-10 text-center rounded-2xl border-2 border-dashed border-[var(--border)] text-[var(--muted)] text-xs">
                                This topic is completely blank. Click any block above to insert text, diagrams, code, or quizzes.
                              </div>
                            ) : (
                              modActiveLesson.blocks.map((block, index) => (
                                <div
                                  key={block.id}
                                  className="p-4 md:p-5 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] space-y-3 shadow-xs group"
                                >
                                  {/* Header with Title and Reorder Controls */}
                                  <div className="flex items-center justify-between pb-2 border-b border-[var(--border-soft)] text-xs">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span className="w-5 h-5 rounded-md bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center font-mono text-[10px] text-[var(--muted)] shrink-0">
                                        {index + 1}
                                      </span>
                                      <span className="font-bold text-[var(--foreground)] capitalize flex items-center gap-1.5 truncate">
                                        {block.type === "video" && "🎥 Video Lecture Walkthrough"}
                                        {block.type === "rich_text" && "📄 Rich Text / Article"}
                                        {block.type === "image" && "🖼️ Inline Image & Caption"}
                                        {block.type === "diagram" && "📊 Architecture Diagram & Flowchart"}
                                        {block.type === "code" && "💻 Interactive Code Snippet"}
                                        {block.type === "callout" && "💡 Callout Highlight"}
                                        {block.type === "quiz" && "❓ Checkpoint Knowledge Check"}
                                        {block.type === "checklist" && "📋 Action Checklist"}
                                        {block.type === "resources" && "📦 Downloadable Files"}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleMoveBlock(block.id, "up", mod.id, modActiveLesson.id)
                                        }
                                        disabled={index === 0}
                                        className="p-1 rounded text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30"
                                        title="Move Up"
                                      >
                                        ▲
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleMoveBlock(block.id, "down", mod.id, modActiveLesson.id)
                                        }
                                        disabled={index === modActiveLesson.blocks.length - 1}
                                        className="p-1 rounded text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30"
                                        title="Move Down"
                                      >
                                        ▼
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteBlock(block.id, mod.id, modActiveLesson.id)
                                        }
                                        className="p-1 rounded text-xs text-rose-500 hover:text-rose-700"
                                        title="Delete Block"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  </div>

                                  {/* Block-specific Editors */}
                                  {/* 1. Video Block */}
                                  {block.type === "video" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div className="sm:col-span-2 space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Video Embed URL (YouTube, Vimeo, MP4 stream)
                                          </label>
                                          <input
                                            type="text"
                                            value={block.videoUrl || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { videoUrl: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="https://www.youtube-nocookie.com/embed/..."
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Duration
                                          </label>
                                          <input
                                            type="text"
                                            value={block.videoDuration || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { videoDuration: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="e.g. 15:30"
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* 2. Rich Text Block (Dynamic Align, Layout & Inline Downloads) */}
                                  {block.type === "rich_text" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                        <div>
                                          <label className="block text-[10px] font-bold uppercase text-[var(--muted)] mb-1">
                                            Card Style
                                          </label>
                                          <select
                                            value={block.cardStyle || "default"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { cardStyle: e.target.value as ContentBlock["cardStyle"] },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px]"
                                          >
                                            <option value="default">Default</option>
                                            <option value="bordered">Bordered Card</option>
                                            <option value="elevated">Elevated Card</option>
                                            <option value="accent">Accent Highlight</option>
                                            <option value="minimal">Minimal</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-bold uppercase text-[var(--muted)] mb-1">
                                            Text Align
                                          </label>
                                          <select
                                            value={block.textAlign || "left"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { textAlign: e.target.value as ContentBlock["textAlign"] },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px]"
                                          >
                                            <option value="left">Left</option>
                                            <option value="center">Center</option>
                                            <option value="right">Right</option>
                                            <option value="justify">Justify</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-bold uppercase text-[var(--muted)] mb-1">
                                            Layout
                                          </label>
                                          <select
                                            value={block.textLayout || "single"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { textLayout: e.target.value as ContentBlock["textLayout"] },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px]"
                                          >
                                            <option value="single">Single Column</option>
                                            <option value="two_column">Two Columns</option>
                                            <option value="split_left">Text Left + Note Right</option>
                                            <option value="split_right">Note Left + Text Right</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-bold uppercase text-[var(--muted)] mb-1">
                                            Font Size
                                          </label>
                                          <select
                                            value={block.fontSize || "base"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { fontSize: e.target.value as ContentBlock["fontSize"] },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full p-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px]"
                                          >
                                            <option value="sm">Small</option>
                                            <option value="base">Standard</option>
                                            <option value="lg">Large</option>
                                          </select>
                                        </div>
                                      </div>

                                      <div className="flex items-center justify-between">
                                        <label className="text-[11px] font-semibold text-[var(--muted)]">
                                          Article Content (supports [Link](url) &amp; [[download:Label|url|size]])
                                        </label>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleUpdateBlock(
                                              block.id,
                                              {
                                                content: `${block.content || ""}\n[[download:Cheat Sheet PDF|https://example.com/guide.pdf|1.2 MB]]`,
                                              },
                                              mod.id,
                                              modActiveLesson.id
                                            )
                                          }
                                          className="text-[10px] font-bold text-emerald-500 hover:underline"
                                        >
                                          + Insert Inline Download Token
                                        </button>
                                      </div>
                                      <textarea
                                        value={block.content || ""}
                                        onChange={(e) =>
                                          handleUpdateBlock(
                                            block.id,
                                            { content: e.target.value },
                                            mod.id,
                                            modActiveLesson.id
                                          )
                                        }
                                        rows={4}
                                        placeholder="Type comprehensive explanations, theoretical principles, step-by-step algorithms..."
                                        className="w-full p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] resize-y leading-relaxed font-sans"
                                      />

                                      {(block.textLayout === "split_left" || block.textLayout === "split_right") && (
                                        <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                                          <div className="text-[10px] font-bold uppercase text-emerald-500">
                                            Side Panel Content
                                          </div>
                                          <input
                                            type="text"
                                            value={block.sidePanelTitle || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { sidePanelTitle: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="Side Panel Title (e.g. Key Formula)"
                                            className="w-full p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold"
                                          />
                                          <textarea
                                            value={block.sidePanelBody || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { sidePanelBody: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            rows={2}
                                            placeholder="Side panel summary or quick reference..."
                                            className="w-full p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                                          />
                                        </div>
                                      )}

                                      {/* Inline Download Links Placed Top / Middle / Bottom */}
                                      <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] space-y-2">
                                        <div className="flex items-center justify-between">
                                          <span className="text-[10px] font-bold uppercase text-[var(--muted)]">
                                            Download Buttons Inside Text ({block.inlineDownloads?.length || 0})
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const next: InlineDownloadLink[] = [
                                                ...(block.inlineDownloads || []),
                                                {
                                                  id: `dl-${Date.now()}`,
                                                  label: "Study Notes PDF",
                                                  url: "https://example.com/notes.pdf",
                                                  size: "1.4 MB",
                                                  format: "pdf",
                                                  position: "middle",
                                                },
                                              ];
                                              handleUpdateBlock(
                                                block.id,
                                                { inlineDownloads: next },
                                                mod.id,
                                                modActiveLesson.id
                                              );
                                            }}
                                            className="text-[10px] font-bold text-emerald-500 hover:underline"
                                          >
                                            + Add Download Link
                                          </button>
                                        </div>
                                        {block.inlineDownloads?.map((dl, dlIdx) => (
                                          <div key={dl.id} className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 items-center">
                                            <input
                                              type="text"
                                              value={dl.label}
                                              onChange={(e) => {
                                                const next = [...(block.inlineDownloads || [])];
                                                next[dlIdx] = { ...dl, label: e.target.value };
                                                handleUpdateBlock(block.id, { inlineDownloads: next }, mod.id, modActiveLesson.id);
                                              }}
                                              placeholder="Label"
                                              className="p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                                            />
                                            <input
                                              type="text"
                                              value={dl.url}
                                              onChange={(e) => {
                                                const next = [...(block.inlineDownloads || [])];
                                                next[dlIdx] = { ...dl, url: e.target.value };
                                                handleUpdateBlock(block.id, { inlineDownloads: next }, mod.id, modActiveLesson.id);
                                              }}
                                              placeholder="https://..."
                                              className="p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                                            />
                                            <input
                                              type="text"
                                              value={dl.size || ""}
                                              onChange={(e) => {
                                                const next = [...(block.inlineDownloads || [])];
                                                next[dlIdx] = { ...dl, size: e.target.value };
                                                handleUpdateBlock(block.id, { inlineDownloads: next }, mod.id, modActiveLesson.id);
                                              }}
                                              placeholder="1.2 MB"
                                              className="p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                                            />
                                            <select
                                              value={dl.position || "middle"}
                                              onChange={(e) => {
                                                const next = [...(block.inlineDownloads || [])];
                                                next[dlIdx] = {
                                                  ...dl,
                                                  position: e.target.value as InlineDownloadLink["position"],
                                                };
                                                handleUpdateBlock(block.id, { inlineDownloads: next }, mod.id, modActiveLesson.id);
                                              }}
                                              className="p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                                            >
                                              <option value="top">Top of Text</option>
                                              <option value="middle">Between Paragraphs</option>
                                              <option value="bottom">Bottom of Text</option>
                                            </select>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const next = (block.inlineDownloads || []).filter((x) => x.id !== dl.id);
                                                handleUpdateBlock(block.id, { inlineDownloads: next }, mod.id, modActiveLesson.id);
                                              }}
                                              className="px-2 py-1 rounded-lg bg-rose-500/15 text-rose-500 text-[10px] font-bold"
                                            >
                                              Remove
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* 3. Inline Image Block (Resizable & Alignable) */}
                                  {block.type === "image" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Image URL
                                          </label>
                                          <input
                                            type="text"
                                            value={block.imageUrl || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageUrl: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="https://images.unsplash.com/..."
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Caption / Alt Text
                                          </label>
                                          <input
                                            type="text"
                                            value={block.imageCaption || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageCaption: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="Figure 1.1: Architecture diagram"
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
                                          />
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                                        <div>
                                          <label className="block text-[10px] font-bold text-[var(--muted)] mb-1">
                                            Width: {block.imageWidthPct || 100}%
                                          </label>
                                          <input
                                            type="range"
                                            min={25}
                                            max={100}
                                            step={5}
                                            value={block.imageWidthPct || 100}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageWidthPct: Number(e.target.value) },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full accent-emerald-500"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-bold text-[var(--muted)] mb-1">
                                            Max Height: {block.imageMaxHeightPx || 420}px
                                          </label>
                                          <input
                                            type="range"
                                            min={160}
                                            max={700}
                                            step={20}
                                            value={block.imageMaxHeightPx || 420}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageMaxHeightPx: Number(e.target.value) },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full accent-emerald-500"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-bold text-[var(--muted)] mb-1">
                                            Align
                                          </label>
                                          <select
                                            value={block.imageAlign || "center"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageAlign: e.target.value as ContentBlock["imageAlign"] },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                                          >
                                            <option value="left">Left</option>
                                            <option value="center">Center</option>
                                            <option value="right">Right</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-bold text-[var(--muted)] mb-1">
                                            Fit
                                          </label>
                                          <select
                                            value={block.imageFit || "cover"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageFit: e.target.value as ContentBlock["imageFit"] },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                                          >
                                            <option value="cover">Cover</option>
                                            <option value="contain">Contain</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-bold text-[var(--muted)] mb-1">
                                            Corners
                                          </label>
                                          <select
                                            value={block.imageRounded || "2xl"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageRounded: e.target.value as ContentBlock["imageRounded"] },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="w-full p-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                                          >
                                            <option value="none">Square</option>
                                            <option value="lg">Rounded</option>
                                            <option value="2xl">Large Card</option>
                                          </select>
                                        </div>
                                      </div>

                                      {block.imageUrl && (
                                        <div className="p-3 rounded-xl border border-dashed border-[var(--border)]">
                                          <DynamicBlockRenderer block={block} />
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* 4. Diagram Block (Visual Drag-and-Drop Designer + Mermaid) */}
                                  {block.type === "diagram" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleUpdateBlock(
                                                block.id,
                                                {
                                                  diagramMode: "visual",
                                                  flowchartNodes:
                                                    block.flowchartNodes && block.flowchartNodes.length > 0
                                                      ? block.flowchartNodes
                                                      : [
                                                          { id: "n1", label: "Start Request", shape: "start", x: 30, y: 150, color: "emerald" },
                                                          { id: "n2", label: "Validate Input?", shape: "decision", x: 240, y: 150, color: "amber" },
                                                          { id: "n3", label: "Process & Save", shape: "database", x: 460, y: 150, color: "indigo" },
                                                        ],
                                                  flowchartEdges:
                                                    block.flowchartEdges && block.flowchartEdges.length > 0
                                                      ? block.flowchartEdges
                                                      : [
                                                          { id: "e1", from: "n1", to: "n2" },
                                                          { id: "e2", from: "n2", to: "n3", label: "Valid" },
                                                        ],
                                                },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className={`px-3 py-1 rounded-lg font-bold text-[11px] ${
                                              block.diagramMode === "visual" ||
                                              (block.flowchartNodes && block.flowchartNodes.length > 0 && block.diagramMode !== "mermaid")
                                                ? "bg-emerald-600 text-white"
                                                : "border border-[var(--border)] bg-[var(--surface)]"
                                            }`}
                                          >
                                            🎨 Visual Drag Designer
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleUpdateBlock(
                                                block.id,
                                                { diagramMode: "mermaid" },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className={`px-3 py-1 rounded-lg font-bold text-[11px] ${
                                              block.diagramMode === "mermaid" ||
                                              (!block.diagramMode && !(block.flowchartNodes && block.flowchartNodes.length > 0))
                                                ? "bg-emerald-600 text-white"
                                                : "border border-[var(--border)] bg-[var(--surface)]"
                                            }`}
                                          >
                                            {"</>"} Mermaid / Arrow Code
                                          </button>
                                        </div>
                                      </div>

                                      {block.diagramMode === "visual" ||
                                      (block.flowchartNodes && block.flowchartNodes.length > 0 && block.diagramMode !== "mermaid") ? (
                                        <VisualFlowchartBuilder
                                          nodes={block.flowchartNodes || []}
                                          edges={block.flowchartEdges || []}
                                          editable={true}
                                          onChange={(nodes, edges) =>
                                            handleUpdateBlock(
                                              block.id,
                                              { diagramMode: "visual", flowchartNodes: nodes, flowchartEdges: edges },
                                              mod.id,
                                              modActiveLesson.id
                                            )
                                          }
                                        />
                                      ) : (
                                        <>
                                          <textarea
                                            value={block.diagramCode || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { diagramCode: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            rows={3}
                                            placeholder="[Node A] -> [Node B]&#10;[Node B] -> [Node C]"
                                            className="w-full p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-mono text-xs text-cyan-600 dark:text-cyan-400 focus:outline-none focus:border-[var(--accent)]"
                                          />
                                          <div>{renderFlowchartVisual(block.diagramCode)}</div>
                                        </>
                                      )}
                                    </div>
                                  )}

                                  {/* 5. Code Block */}
                                  {block.type === "code" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="text-[11px] font-semibold text-[var(--muted)]">
                                            Language:
                                          </span>
                                          <select
                                            value={block.codeLanguage || "typescript"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { codeLanguage: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="p-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold"
                                          >
                                            <option value="typescript">TypeScript</option>
                                            <option value="python">Python</option>
                                            <option value="go">Go</option>
                                            <option value="rust">Rust</option>
                                            <option value="cpp">C++</option>
                                            <option value="sql">SQL</option>
                                            <option value="bash">Bash</option>
                                          </select>
                                        </div>
                                      </div>

                                      <textarea
                                        value={block.codeSnippet || ""}
                                        onChange={(e) =>
                                          handleUpdateBlock(
                                            block.id,
                                            { codeSnippet: e.target.value },
                                            mod.id,
                                            modActiveLesson.id
                                          )
                                        }
                                        rows={4}
                                        placeholder="// Write sample starter code here..."
                                        className="w-full p-3 rounded-xl bg-slate-950 text-emerald-400 border border-slate-800 font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
                                      />
                                    </div>
                                  )}

                                  {/* 6. Callout Block */}
                                  {block.type === "callout" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-[11px] font-semibold text-[var(--muted)]">Tone:</span>
                                        {(["tip", "warning", "info", "success", "protip"] as const).map((tone) => (
                                          <button
                                            key={tone}
                                            type="button"
                                            onClick={() =>
                                              handleUpdateBlock(
                                                block.id,
                                                { calloutTone: tone },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className={`px-2.5 py-1 rounded-lg text-xs capitalize font-bold border transition-all ${
                                              block.calloutTone === tone
                                                ? "bg-[var(--accent)] text-white border-transparent"
                                                : "bg-[var(--surface)] text-[var(--muted)] border-[var(--border)]"
                                            }`}
                                          >
                                            {tone}
                                          </button>
                                        ))}
                                      </div>
                                      <input
                                        type="text"
                                        value={block.calloutMessage || ""}
                                        onChange={(e) =>
                                          handleUpdateBlock(
                                            block.id,
                                            { calloutMessage: e.target.value },
                                            mod.id,
                                            modActiveLesson.id
                                          )
                                        }
                                        placeholder="Highlight critical takeaway or gotcha..."
                                        className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                                      />
                                    </div>
                                  )}

                                  {/* 7. Quiz Block */}
                                  {block.type === "quiz" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="space-y-1">
                                        <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                          Question
                                        </label>
                                        <input
                                          type="text"
                                          value={block.quizQuestion || ""}
                                          onChange={(e) =>
                                            handleUpdateBlock(
                                              block.id,
                                              { quizQuestion: e.target.value },
                                              mod.id,
                                              modActiveLesson.id
                                            )
                                          }
                                          placeholder="e.g. Which layer manages TCP connection pooling?"
                                          className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-xs"
                                        />
                                      </div>

                                      <div className="space-y-1.5">
                                        <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                          Choices (Select correct answer radio)
                                        </label>
                                        {(block.quizOptions || ["", "", "", ""]).map((opt, optIdx) => (
                                          <div key={optIdx} className="flex items-center gap-2">
                                            <input
                                              type="radio"
                                              name={`qz-ans-${block.id}`}
                                              checked={(block.quizCorrectIndex ?? 0) === optIdx}
                                              onChange={() =>
                                                handleUpdateBlock(
                                                  block.id,
                                                  { quizCorrectIndex: optIdx },
                                                  mod.id,
                                                  modActiveLesson.id
                                                )
                                              }
                                              className="w-4 h-4 text-[var(--accent)] cursor-pointer"
                                            />
                                            <input
                                              type="text"
                                              value={opt}
                                              onChange={(e) => {
                                                const copy = [...(block.quizOptions || ["", "", "", ""])];
                                                copy[optIdx] = e.target.value;
                                                handleUpdateBlock(
                                                  block.id,
                                                  { quizOptions: copy },
                                                  mod.id,
                                                  modActiveLesson.id
                                                );
                                              }}
                                              placeholder={`Option ${optIdx + 1}`}
                                              className="flex-1 p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                                            />
                                          </div>
                                        ))}
                                      </div>

                                      <div className="space-y-1">
                                        <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                          Explanation for Students
                                        </label>
                                        <input
                                          type="text"
                                          value={block.quizExplanation || ""}
                                          onChange={(e) =>
                                            handleUpdateBlock(
                                              block.id,
                                              { quizExplanation: e.target.value },
                                              mod.id,
                                              modActiveLesson.id
                                            )
                                          }
                                          placeholder="Why this answer is correct..."
                                          className="w-full p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* 8. Checklist Block */}
                                  {block.type === "checklist" && (
                                    <div className="space-y-2 text-xs">
                                      <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                        Action Checklist Items
                                      </label>
                                      <div className="space-y-2">
                                        {(block.checklistItems || []).map((item, cIdx) => (
                                          <div key={item.id} className="flex items-center gap-2">
                                            <input
                                              type="text"
                                              value={item.text}
                                              onChange={(e) => {
                                                const copy = [...(block.checklistItems || [])];
                                                copy[cIdx] = { ...copy[cIdx], text: e.target.value };
                                                handleUpdateBlock(
                                                  block.id,
                                                  { checklistItems: copy },
                                                  mod.id,
                                                  modActiveLesson.id
                                                );
                                              }}
                                              className="flex-1 p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const copy = (block.checklistItems || []).filter(
                                                  (_, idx) => idx !== cIdx
                                                );
                                                handleUpdateBlock(
                                                  block.id,
                                                  { checklistItems: copy },
                                                  mod.id,
                                                  modActiveLesson.id
                                                );
                                              }}
                                              className="text-xs text-rose-500 hover:text-rose-700 px-1"
                                            >
                                              ✕
                                            </button>
                                          </div>
                                        ))}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const copy = [
                                              ...(block.checklistItems || []),
                                              {
                                                id: `chk-${Date.now()}`,
                                                text: "New action item...",
                                                done: false,
                                              },
                                            ];
                                            handleUpdateBlock(
                                              block.id,
                                              { checklistItems: copy },
                                              mod.id,
                                              modActiveLesson.id
                                            );
                                          }}
                                          className="text-[11px] text-[var(--accent)] font-bold hover:underline"
                                        >
                                          + Add Item
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddModule}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--accent)] bg-[var(--surface-soft)]/50 hover:bg-[var(--surface-soft)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>+</span> Add New Module
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. LIVE STUDENT CLASSROOM PREVIEW VIEW */}
      {/* ===================================================================== */}
      {activeView === "preview" && (
        <div className="space-y-4 animate-in fade-in">
          {/* Preview Viewport Toolbar */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-[var(--foreground)]">Live Student Classroom Preview</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex rounded-xl bg-[var(--surface-soft)] p-0.5 border border-[var(--border)] text-xs">
                <button
                  onClick={() => setPreviewViewport("desktop")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    previewViewport === "desktop" ? "bg-[var(--accent)] text-white shadow-xs" : "text-[var(--muted)]"
                  }`}
                >
                  🖥️ Desktop (Full)
                </button>
                <button
                  onClick={() => setPreviewViewport("tablet")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    previewViewport === "tablet" ? "bg-[var(--accent)] text-white shadow-xs" : "text-[var(--muted)]"
                  }`}
                >
                  📱 Tablet (768px)
                </button>
                <button
                  onClick={() => setPreviewViewport("mobile")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    previewViewport === "mobile" ? "bg-[var(--accent)] text-white shadow-xs" : "text-[var(--muted)]"
                  }`}
                >
                  📲 Mobile (375px)
                </button>
              </div>

              <button
                onClick={() => setPreviewDarkTheme(!previewDarkTheme)}
                className="px-3 py-1.5 text-xs rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] font-semibold text-[var(--foreground)]"
              >
                {previewDarkTheme ? "🌙 Dark" : "☀️ Light"}
              </button>
            </div>
          </div>

          {/* Student Viewport Simulator — 2-Section Cisco Layout */}
          <div className="flex justify-center bg-slate-900/10 dark:bg-black/30 p-4 md:p-6 rounded-3xl border border-[var(--border)] overflow-x-auto min-h-[680px]">
            <div
              className={`transition-all duration-300 rounded-2xl border shadow-2xl overflow-hidden flex flex-col ${
                previewDarkTheme
                  ? "bg-[#0d1117] text-[#e6edf3] border-[#30363d]"
                  : "bg-white text-slate-900 border-slate-200"
              }`}
              style={{
                width:
                  previewViewport === "desktop"
                    ? "100%"
                    : previewViewport === "tablet"
                    ? "768px"
                    : "375px",
                minHeight: "640px",
              }}
            >
              {(() => {
                const flatTopics = (courseDraft?.modules || []).flatMap((m) =>
                  m.lessons.map((l) => ({ moduleId: m.id, moduleTitle: m.title, lesson: l }))
                );
                const currentIdx = flatTopics.findIndex((t) => t.lesson.id === activeLesson?.id);
                const prevTopic = currentIdx > 0 ? flatTopics[currentIdx - 1] : null;
                const nextTopic =
                  currentIdx >= 0 && currentIdx < flatTopics.length - 1
                    ? flatTopics[currentIdx + 1]
                    : null;
                const totalTopics = flatTopics.length;
                const overallPct =
                  totalTopics > 0 ? Math.round((previewCompletedIds.length / totalTopics) * 100) : 0;

                const goToTopic = (moduleId: string, lessonId: string) => {
                  setActiveModuleId(moduleId);
                  setActiveLessonId(lessonId);
                  setPreviewExpandedModules((prev) => ({ ...prev, [moduleId]: true }));
                };

                const markCompleteAndNext = () => {
                  if (activeLesson && !previewCompletedIds.includes(activeLesson.id)) {
                    setPreviewCompletedIds((prev) => [...prev, activeLesson.id]);
                  }
                  if (nextTopic) {
                    goToTopic(nextTopic.moduleId, nextTopic.lesson.id);
                  }
                };

                return (
                  <div className="flex flex-1 min-h-0 overflow-hidden relative">
                    {/* LEFT SECTION: Collapsible Course Outline Sidebar */}
                    {previewSidebarOpen && (
                      <aside
                        className={`w-64 md:w-72 shrink-0 border-r flex flex-col overflow-hidden ${
                          previewDarkTheme
                            ? "bg-[#161b22] border-[#30363d]"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        {/* Sidebar Header */}
                        <div
                          className={`px-4 py-3 border-b flex items-center justify-between ${
                            previewDarkTheme ? "border-[#30363d]" : "border-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs font-bold truncate">Course Outline</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
                              {overallPct}%
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPreviewSidebarOpen(false)}
                            title="Collapse Outline"
                            className="text-xs px-2 py-1 rounded hover:bg-slate-500/15 text-slate-400 hover:text-inherit"
                          >
                            ◀
                          </button>
                        </div>

                        {/* Search Input */}
                        <div
                          className={`p-3 border-b ${
                            previewDarkTheme ? "border-[#30363d]" : "border-slate-200"
                          }`}
                        >
                          <input
                            type="text"
                            value={previewSidebarQuery}
                            onChange={(e) => setPreviewSidebarQuery(e.target.value)}
                            placeholder="Search course outline..."
                            className={`w-full px-3 py-1.5 text-xs rounded-lg border outline-none ${
                              previewDarkTheme
                                ? "bg-[#0d1117] border-[#30363d] text-[#e6edf3] placeholder:text-slate-500"
                                : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
                            }`}
                          />
                        </div>

                        {/* Module Accordions */}
                        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                          {courseDraft?.modules.map((mod, mIdx) => {
                            const query = previewSidebarQuery.trim().toLowerCase();
                            const matchingLessons = query
                              ? mod.lessons.filter((l) => l.title.toLowerCase().includes(query))
                              : mod.lessons;
                            if (
                              query &&
                              matchingLessons.length === 0 &&
                              !mod.title.toLowerCase().includes(query)
                            ) {
                              return null;
                            }

                            const isExpanded =
                              previewExpandedModules[mod.id] !== undefined
                                ? previewExpandedModules[mod.id]
                                : mod.id === activeModule?.id || Boolean(query);

                            const modDoneCount = mod.lessons.filter((l) =>
                              previewCompletedIds.includes(l.id)
                            ).length;
                            const modPct =
                              mod.lessons.length > 0
                                ? Math.round((modDoneCount / mod.lessons.length) * 100)
                                : 0;

                            return (
                              <div
                                key={mod.id}
                                className={`rounded-lg border overflow-hidden ${
                                  previewDarkTheme
                                    ? "border-[#30363d] bg-[#0d1117]/60"
                                    : "border-slate-200 bg-white"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewExpandedModules((prev) => ({
                                      ...prev,
                                      [mod.id]: !isExpanded,
                                    }))
                                  }
                                  className="w-full px-3 py-2.5 text-left flex items-start justify-between gap-2 hover:bg-slate-500/10 transition-colors"
                                >
                                  <div className="min-w-0 flex-1 space-y-1.5">
                                    <div className="text-[11px] font-bold leading-snug line-clamp-2">
                                      {mIdx + 1}. {mod.title}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <div className="flex-1 h-1 rounded-full bg-slate-500/20 overflow-hidden">
                                        <div
                                          className="h-full bg-emerald-500 transition-all"
                                          style={{ width: `${modPct}%` }}
                                        />
                                      </div>
                                      <span className="text-[10px] font-semibold text-slate-400">
                                        {modPct}%
                                      </span>
                                    </div>
                                  </div>
                                  <span className="text-[10px] text-slate-400 mt-0.5">
                                    {isExpanded ? "▾" : "▸"}
                                  </span>
                                </button>

                                {isExpanded && (
                                  <div
                                    className={`border-t divide-y ${
                                      previewDarkTheme
                                        ? "border-[#30363d] divide-[#30363d]/60"
                                        : "border-slate-100 divide-slate-100"
                                    }`}
                                  >
                                    {matchingLessons.map((les) => {
                                      const isActive = les.id === activeLesson?.id;
                                      const isDone = previewCompletedIds.includes(les.id);
                                      return (
                                        <button
                                          key={les.id}
                                          type="button"
                                          onClick={() => goToTopic(mod.id, les.id)}
                                          className={`w-full px-3 py-2 text-left text-[11px] flex items-center gap-2 transition-colors ${
                                            isActive
                                              ? "bg-emerald-500/15 text-emerald-500 font-bold border-l-2 border-l-emerald-500"
                                              : "hover:bg-slate-500/10 text-slate-500 dark:text-slate-300"
                                          }`}
                                        >
                                          <span className="shrink-0 text-[11px]">
                                            {isDone ? "✓" : isActive ? "●" : "○"}
                                          </span>
                                          <span className="flex-1 truncate">{les.title}</span>
                                          <span className="text-[10px] text-slate-400 shrink-0">
                                            {les.duration}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </aside>
                    )}

                    {/* RIGHT SECTION: Unified Study Pane (No Horizontal Tabs) */}
                    <div className="flex-1 flex flex-col min-w-0 relative">
                      {/* Minimal Top Bar */}
                      <div
                        className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 text-xs ${
                          previewDarkTheme
                            ? "border-[#30363d] bg-[#161b22]/80"
                            : "border-slate-200 bg-slate-50/80"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {!previewSidebarOpen && (
                            <button
                              type="button"
                              onClick={() => setPreviewSidebarOpen(true)}
                              className="px-2.5 py-1 rounded-lg border border-inherit text-[11px] font-bold hover:bg-slate-500/10 shrink-0"
                            >
                              ▶ Outline
                            </button>
                          )}
                          <span className="font-bold text-emerald-500 shrink-0">Astra Classroom</span>
                          <span className="text-slate-400">/</span>
                          <span className="truncate text-slate-400">{activeLesson?.title}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={!prevTopic}
                            onClick={() =>
                              prevTopic && goToTopic(prevTopic.moduleId, prevTopic.lesson.id)
                            }
                            className="px-2.5 py-1 rounded-lg border border-inherit text-[11px] disabled:opacity-40 hover:bg-slate-500/10"
                          >
                            ◀ Prev
                          </button>
                          <button
                            type="button"
                            onClick={markCompleteAndNext}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-500"
                          >
                            {nextTopic ? "Complete & Next ▶" : "Mark Complete ✓"}
                          </button>
                        </div>
                      </div>

                      {/* Floating Side Arrows */}
                      {prevTopic && (
                        <button
                          type="button"
                          onClick={() => goToTopic(prevTopic.moduleId, prevTopic.lesson.id)}
                          title={`Previous: ${prevTopic.lesson.title}`}
                          className={`hidden md:flex items-center justify-center w-8 h-10 rounded-r-lg border border-l-0 absolute left-0 top-1/2 -translate-y-1/2 z-10 text-xs transition-colors ${
                            previewDarkTheme
                              ? "bg-[#161b22]/90 border-[#30363d] text-slate-300 hover:bg-[#21262d]"
                              : "bg-white/90 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          ‹
                        </button>
                      )}
                      {nextTopic && (
                        <button
                          type="button"
                          onClick={() => goToTopic(nextTopic.moduleId, nextTopic.lesson.id)}
                          title={`Next: ${nextTopic.lesson.title}`}
                          className={`hidden md:flex items-center justify-center w-8 h-10 rounded-l-lg border border-r-0 absolute right-0 top-1/2 -translate-y-1/2 z-10 text-xs transition-colors ${
                            previewDarkTheme
                              ? "bg-[#161b22]/90 border-[#30363d] text-slate-300 hover:bg-[#21262d]"
                              : "bg-white/90 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          ›
                        </button>
                      )}

                      {/* Unified Vertical Study Content */}
                      <div className="flex-1 overflow-y-auto">
                        <div className="max-w-3xl mx-auto p-6 md:p-8 space-y-6">
                          {/* Topic Header */}
                          <div
                            className={`pb-5 border-b space-y-1.5 ${
                              previewDarkTheme ? "border-[#30363d]" : "border-slate-200"
                            }`}
                          >
                            <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-500">
                              {activeModule?.title}
                            </div>
                            <h1 className="text-xl md:text-2xl font-black">{activeLesson?.title}</h1>
                            <div className="flex items-center gap-3 text-xs text-slate-400">
                              <span>⏱️ {activeLesson?.duration}</span>
                              <span>•</span>
                              <span>📚 {activeLesson?.blocks.length} Content Blocks</span>
                            </div>
                          </div>

                          {/* Stream of Blocks */}
                          {activeLesson?.blocks.length === 0 ? (
                            <div className="py-12 text-center text-slate-400 text-xs">
                              No content blocks in this topic. Switch back to Studio Editor to add
                              blocks.
                            </div>
                          ) : (
                            activeLesson?.blocks.map((block) => (
                              <DynamicBlockRenderer
                                key={block.id}
                                block={block}
                                darkTheme={previewDarkTheme}
                              />
                            ))
                          )}
                        </div>
                      </div>

                      {/* Classroom Bottom Buttons */}
                      <div
                        className={`px-5 py-3 border-t flex items-center justify-between text-xs ${
                          previewDarkTheme
                            ? "border-[#30363d] bg-[#161b22]/80"
                            : "border-slate-200 bg-slate-50/80"
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!prevTopic}
                          onClick={() =>
                            prevTopic && goToTopic(prevTopic.moduleId, prevTopic.lesson.id)
                          }
                          className="px-3 py-1.5 rounded-xl border border-inherit text-slate-400 hover:text-inherit disabled:opacity-40"
                        >
                          ← Previous Topic
                        </button>
                        <button
                          type="button"
                          onClick={markCompleteAndNext}
                          className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-500"
                        >
                          {nextTopic ? "Mark Complete & Next →" : "Mark Topic Complete ✓"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
