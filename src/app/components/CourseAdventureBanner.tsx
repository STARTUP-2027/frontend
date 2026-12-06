"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Quote } from "lucide-react";
import { useTheme } from "../theme";
import "./CourseAdventureBanner.css";

interface CourseQuote {
  text: string;
  author: string;
}

const ALL_COURSE_QUOTES: CourseQuote[] = [
  { text: "Small, consistent study sessions beat a last-minute cram every single time.", author: "Astra Learning Principle" },
  { text: "Tell me and I forget, teach me and I may remember, involve me and I learn.", author: "Benjamin Franklin" },
  { text: "The expert in anything was once a beginner who refused to stop practicing.", author: "Helen Hayes" },
  { text: "Build one real feature for every new concept you learn, and it will stick for years.", author: "Hands-On Mastery" },
  { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
  { text: "Programming isn't about what you know; it's about what you can figure out.", author: "Chris Pine" },
  { text: "Every great engineer you admire got there by solving problems they once found intimidating.", author: "Engineering Mindset" },
  { text: "A clear mental model is worth ten times more than memorizing syntax.", author: "Astra Academy Faculty" },
  { text: "Review your mistakes; every bug you diagnose teaches you how systems actually work.", author: "Debugging Wisdom" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Break an overwhelming syllabus into small, finishable milestones.", author: "Guided Roadmaps" },
  { text: "Any fool can write code that a computer can understand. Good engineers write code humans can understand.", author: "Martin Fowler" },
  { text: "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.", author: "Brian Herbert" },
  { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
  { text: "Learn fundamentals deeply; frameworks change, strong foundations compound forever.", author: "Systems Thinking" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "Practice with purpose: test your understanding with quizzes, sandboxes, and code reviews.", author: "Active Recall" },
  { text: "Programs must be written for people to read, and only incidentally for machines to execute.", author: "Harold Abelson" },
  { text: "One finished project teaches more than ten half-watched tutorials.", author: "Project-Based Learning" },
  { text: "Experience is the name everyone gives to their mistakes.", author: "Oscar Wilde" },
  { text: "Dry-run your logic on paper before typing; clear thinking writes clean code.", author: "Logic First" },
  { text: "Every algorithm starts as a simple step-by-step pattern you already understand.", author: "DSA & Problem Solving" },
];

function shuffleIndices(arr: number[]) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const QUOTE_LS_KEY = "astraCourseQuoteQueue";

function getOrInitQuoteQueue(): number[] {
  if (typeof window === "undefined") {
    return ALL_COURSE_QUOTES.map((_, i) => i);
  }
  try {
    const raw = window.localStorage.getItem(QUOTE_LS_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every((n) => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < ALL_COURSE_QUOTES.length)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  const fresh = shuffleIndices(ALL_COURSE_QUOTES.map((_, i) => i));
  try {
    window.localStorage.setItem(QUOTE_LS_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage write errors
  }
  return fresh;
}

function consumeNextQuote(currentText = ""): CourseQuote {
  let queue = getOrInitQuoteQueue();
  let idx = queue.shift() ?? 0;
  if (queue.length === 0) queue = shuffleIndices(ALL_COURSE_QUOTES.map((_, i) => i));
  let picked = ALL_COURSE_QUOTES[idx] || ALL_COURSE_QUOTES[0];
  if (currentText && picked.text === currentText && ALL_COURSE_QUOTES.length > 1) {
    idx = queue.shift() ?? 1;
    if (queue.length === 0) queue = shuffleIndices(ALL_COURSE_QUOTES.map((_, i) => i));
    picked = ALL_COURSE_QUOTES[idx] || ALL_COURSE_QUOTES[1];
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(QUOTE_LS_KEY, JSON.stringify(queue));
    } catch {
      // Ignore storage write errors
    }
  }
  return picked;
}

const WISDOM_ACCENT_COLORS = [
  "#00D4FF",
  "#7C3AED",
  "#F472B6",
  "#10B981",
  "#F59E0B",
  "#6366F1",
  "#C026D3",
  "#38BDF8",
];

function CourseWisdomStrip({ dark }: { dark: boolean }) {
  const [quote, setQuote] = useState<CourseQuote>(ALL_COURSE_QUOTES[0]);
  const [accentIdx, setAccentIdx] = useState(0);

  const accent = WISDOM_ACCENT_COLORS[accentIdx];

  useEffect(() => {
    setQuote(consumeNextQuote());
  }, []);

  const advanceQuote = () => {
    setQuote((prev) => consumeNextQuote(prev?.text || ""));
    setAccentIdx((i) => (i + 1) % WISDOM_ACCENT_COLORS.length);
  };

  useEffect(() => {
    const timer = window.setTimeout(advanceQuote, 5000);
    return () => window.clearTimeout(timer);
  }, [quote]);

  return (
    <div className="mx-auto mt-5 w-full max-w-3xl">
      <div className="mb-3.5 flex items-center justify-center gap-3 sm:mb-4 sm:gap-5">
        <div
          className="h-px flex-1"
          style={{
            background: dark
              ? "linear-gradient(to right, transparent, rgba(0, 212, 255, 0.3), rgba(255, 255, 255, 0.1))"
              : "linear-gradient(to right, transparent, rgba(2, 132, 199, 0.35), rgba(15, 23, 42, 0.1))",
          }}
        />
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold uppercase tracking-[3px] transition-all duration-300 ${
            dark
              ? "border-cyan-500/25 bg-cyan-500/10 text-[#00D4FF]"
              : "border-sky-200 bg-white/85 text-[#0284C7] shadow-sm"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
          Course Wisdom
        </span>
        <div
          className="h-px flex-1"
          style={{
            background: dark
              ? "linear-gradient(to left, transparent, rgba(168, 85, 247, 0.3), rgba(255, 255, 255, 0.1))"
              : "linear-gradient(to left, transparent, rgba(168, 85, 247, 0.35), rgba(15, 23, 42, 0.1))",
          }}
        />
      </div>

      <button
        type="button"
        onClick={advanceQuote}
        className="group relative flex w-full cursor-pointer select-none flex-col items-center px-3 text-center transition-transform active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
        title="Click to see another course insight"
        aria-label="Course wisdom insight. Click to view another."
      >
        <div className="mb-2">
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition-all duration-500 sm:h-8 sm:w-8"
            style={{
              backgroundColor: `${accent}14`,
              borderColor: `${accent}40`,
              color: accent,
            }}
          >
            <Quote className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </span>
        </div>

        <div className="relative flex min-h-[60px] w-full items-center justify-center sm:min-h-[52px]">
          <div key={quote.text} className="course-tip-enter" aria-live="polite">
            <blockquote
              className={`text-[15px] font-medium italic leading-[1.6] tracking-tight sm:text-[17px] md:text-[18px] ${
                dark ? "text-slate-200" : "text-slate-800"
              }`}
            >
              &ldquo;{quote.text}&rdquo;
            </blockquote>

            <div className="mt-2.5 flex items-center justify-center gap-2.5">
              <span
                className="inline-block h-[1.5px] w-5 rounded-full transition-all duration-500 sm:w-7"
                style={{ backgroundColor: accent }}
              />
              <span
                className="text-xs font-bold tracking-wide transition-colors duration-500 sm:text-sm"
                style={{ color: accent }}
              >
                {quote.author}
              </span>
              <span
                className="inline-block h-[1.5px] w-5 rounded-full transition-all duration-500 sm:w-7"
                style={{ backgroundColor: accent }}
              />
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

const COURSE_STAGES = [
  {
    id: "learn",
    label: "LEARN",
    title: "Learn",
    detail: "Guided Video Courses & Roadmaps",
    bubbleLine1: "Guided Video",
    bubbleLine2: "Courses >",
    positionClass: "left-[17%] sm:left-[18%]",
    jumpPct: 20,
    range: [0, 38] as const,
  },
  {
    id: "practice",
    label: "PRACTICE",
    title: "Practice",
    detail: "Coding Sandbox, Labs & DSA",
    bubbleLine1: "Hands-on Labs",
    bubbleLine2: "& DSA Sheets >",
    positionClass: "left-[50%]",
    jumpPct: 50,
    range: [38, 68] as const,
  },
  {
    id: "certify",
    label: "CERTIFY",
    title: "Certify",
    detail: "Verified Projects & Certificates",
    bubbleLine1: "Course Completed",
    bubbleLine2: "& Certified >",
    positionClass: "left-[80%] sm:left-[81%]",
    jumpPct: 78,
    range: [68, 101] as const,
  },
];

const LOOP_DURATION_MS = 16000;

const FIREWORK_BURSTS = [
  { id: "fw-1", left: "12%", top: "22%", scale: 1.05, delay: 0.0, ringColor: "#F59E0B", palette: ["#F59E0B", "#EF4444", "#FDE047", "#FB923C"] },
  { id: "fw-2", left: "29%", top: "42%", scale: 0.95, delay: 0.16, ringColor: "#0EA5E9", palette: ["#00D4FF", "#3B82F6", "#A855F7", "#FDE047"] },
  { id: "fw-3", left: "50%", top: "18%", scale: 1.15, delay: 0.08, ringColor: "#EC4899", palette: ["#F472B6", "#EC4899", "#A855F7", "#FACC15"] },
  { id: "fw-4", left: "72%", top: "34%", scale: 1.05, delay: 0.24, ringColor: "#10B981", palette: ["#22C55E", "#10B981", "#00D4FF", "#FDE047"] },
  { id: "fw-5", left: "88%", top: "24%", scale: 1.1, delay: 0.12, ringColor: "#F97316", palette: ["#FB923C", "#FACC15", "#F43F5E", "#38BDF8"] },
  { id: "fw-6", left: "20%", top: "66%", scale: 0.9, delay: 0.28, ringColor: "#8B5CF6", palette: ["#A855F7", "#F472B6", "#38BDF8", "#FDE047"] },
  { id: "fw-7", left: "83%", top: "64%", scale: 1.08, delay: 0.05, ringColor: "#EAB308", palette: ["#FACC15", "#22C55E", "#EC4899", "#00D4FF"] },
];

const BURST_RAYS = Array.from({ length: 20 }, (_, i) => {
  const angle = (i * 360) / 20;
  const rad = (angle * Math.PI) / 180;
  const dist = i % 2 === 0 ? 112 : 76;
  return {
    angle,
    dx: Math.round(Math.cos(rad) * dist),
    dy: Math.round(Math.sin(rad) * dist),
    isMajor: i % 2 === 0,
  };
});

function FireworksCelebration({ dark, active }: { dark: boolean; active: boolean }) {
  if (!active) return null;

  return (
    <div className="course-fireworks pointer-events-none absolute inset-0 z-40 overflow-hidden" aria-hidden="true">
      {FIREWORK_BURSTS.map((burst) => (
        <div
          key={burst.id}
          style={{ left: burst.left, top: burst.top, transform: `scale(${burst.scale})` }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          {/* Crisp flash core */}
          <span
            style={{
              backgroundColor: burst.palette[0],
              boxShadow: dark ? `0 0 14px 3px ${burst.palette[0]}` : `0 0 8px 2px ${burst.palette[0]}`,
              animationDelay: `${burst.delay}s`,
            }}
            className="course-fw-core absolute left-1/2 top-1/2 h-3 w-3 rounded-full"
          />

          {/* Balanced 1.5px shockwave ring */}
          <span
            style={{
              borderColor: burst.ringColor,
              animationDelay: `${burst.delay}s`,
            }}
            className="course-fw-ring absolute left-1/2 top-1/2 h-24 w-24 rounded-full border-[1.5px] sm:h-32 sm:w-32"
          />

          {/* 20 Medium-Crisp Tapered Cracker Streaks */}
          {BURST_RAYS.map((ray, rIdx) => {
            const color = burst.palette[rIdx % burst.palette.length];
            const rayStyle = {
              width: ray.isMajor ? 3 : 2,
              height: ray.isMajor ? 22 : 14,
              background: `linear-gradient(to bottom, ${color} 0%, ${color}CC 55%, transparent 100%)`,
              boxShadow: dark ? `0 0 8px 1px ${color}99` : `0 0 5px ${color}88`,
              animationDelay: `${burst.delay + (rIdx % 3) * 0.02}s`,
              "--fw-rot": `${ray.angle + 90}deg`,
              "--fw-dx-mid": `${Math.round(ray.dx * 0.72)}px`,
              "--fw-dy-mid": `${Math.round(ray.dy * 0.72)}px`,
              "--fw-dx": `${ray.dx}px`,
              "--fw-dy": `${ray.dy + 16}px`,
            } as CSSProperties;

            return (
              <span
                key={rIdx}
                style={rayStyle}
                className="course-fw-ray absolute left-1/2 top-1/2 rounded-full"
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

function PixelCloud({
  dark,
  className = "",
  variant = "wide",
}: {
  dark: boolean;
  className?: string;
  variant?: "wide" | "puff";
}) {
  const modeKey = dark ? "dark" : "light";
  const gradId = variant === "puff" ? `courseCloudPuff-${modeKey}` : `courseCloudWide-${modeKey}`;
  const topColor = dark ? "#7DD3FC" : "#FFFFFF";
  const midColor = dark ? "#33486E" : "#F8FAFC";
  const bottomColor = dark ? "#17223B" : "#DCEBF7";

  if (variant === "puff") {
    return (
      <svg
        viewBox="0 0 180 86"
        className={`h-auto w-36 sm:w-44 ${
          dark
            ? "opacity-65 drop-shadow-[0_10px_22px_rgba(56,189,248,0.15)]"
            : "opacity-95 drop-shadow-[0_10px_18px_rgba(148,163,184,0.28)]"
        } ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={topColor} stopOpacity={dark ? 0.65 : 1} />
            <stop offset="52%" stopColor={midColor} stopOpacity={dark ? 0.85 : 1} />
            <stop offset="100%" stopColor={bottomColor} stopOpacity={dark ? 0.95 : 1} />
          </linearGradient>
        </defs>
        <path
          d="M36 70 C20 70 10 60 10 47 C10 35 20 26 32 26 C37 14 50 6 66 6 C84 6 98 16 103 30 C108 26 115 24 122 24 C138 24 150 35 151 49 C162 50 170 58 170 66 C170 72 162 74 150 74 L40 74 C38 74 37 72 36 70 Z"
          fill={`url(#${gradId})`}
        />
        <ellipse cx="68" cy="24" rx="22" ry="11" fill={dark ? "rgba(186,230,253,0.24)" : "rgba(255,255,255,0.85)"} />
        <ellipse cx="122" cy="37" rx="16" ry="8" fill={dark ? "rgba(165,180,252,0.18)" : "rgba(255,255,255,0.75)"} />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 100"
      className={`h-auto w-48 sm:w-60 ${
        dark
          ? "opacity-70 drop-shadow-[0_12px_24px_rgba(56,189,248,0.16)]"
          : "opacity-95 drop-shadow-[0_12px_20px_rgba(148,163,184,0.3)]"
      } ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={topColor} stopOpacity={dark ? 0.65 : 1} />
          <stop offset="52%" stopColor={midColor} stopOpacity={dark ? 0.85 : 1} />
          <stop offset="100%" stopColor={bottomColor} stopOpacity={dark ? 0.95 : 1} />
        </linearGradient>
      </defs>
      <path
        d="M34 82 C17 82 6 71 6 57 C6 45 15 35 27 33 C31 19 44 10 60 10 C70 10 79 14 86 20 C95 9 110 3 127 3 C151 3 171 18 176 38 C181 35 188 33 195 33 C214 33 228 46 228 63 C234 65 236 70 236 74 C236 80 228 84 214 84 L42 84 C38 84 36 83 34 82 Z"
        fill={`url(#${gradId})`}
      />
      <ellipse cx="126" cy="22" rx="34" ry="14" fill={dark ? "rgba(186,230,253,0.26)" : "rgba(255,255,255,0.9)"} />
      <ellipse cx="62" cy="26" rx="20" ry="10" fill={dark ? "rgba(165,180,252,0.18)" : "rgba(255,255,255,0.8)"} />
      <ellipse cx="192" cy="48" rx="18" ry="9" fill={dark ? "rgba(148,163,184,0.16)" : "rgba(255,255,255,0.75)"} />
    </svg>
  );
}

function PixelCoderCat({ stepFrame }: { stepFrame: number }) {
  return (
    <svg
      viewBox="0 0 22 24"
      className="h-[78px] w-[70px] drop-shadow-[0_4px_6px_rgba(0,0,0,0.32)] sm:h-[92px] sm:w-[82px]"
      shapeRendering="crispEdges"
      aria-label="Cute pixel coder cat walking"
    >
      {/* Ground shadow */}
      <rect x="5" y="22" width="11" height="2" fill="rgba(0,0,0,0.26)" />

      {/* Cute wagging tail (alternates height with walk frame) */}
      <rect x="2" y={stepFrame === 0 ? 15 : 14} width="2" height="2" fill="#D97706" />
      <rect x="1" y={stepFrame === 0 ? 13 : 11} width="2" height="3" fill="#F59E0B" />
      <rect x="1" y={stepFrame === 0 ? 12 : 10} width="1" height="1" fill="#FEF3C7" />

      {/* Tiny cute wizard / coder hat with gold emblem */}
      <rect x="9" y="0" width="4" height="1" fill="#4C1D95" />
      <rect x="8" y="1" width="6" height="2" fill="#6D28D9" />
      <rect x="10" y="2" width="2" height="1" fill="#FBBF24" />
      <rect x="5" y="3" width="12" height="2" fill="#5B21B6" />
      <rect x="6" y="4" width="10" height="1" fill="#00D4FF" />

      {/* Cute Kitty Ears peeking on both sides */}
      <rect x="5" y="4" width="2" height="2" fill="#F59E0B" />
      <rect x="6" y="5" width="1" height="1" fill="#FDE68A" />
      <rect x="14" y="4" width="2" height="2" fill="#F59E0B" />
      <rect x="14" y="5" width="1" height="1" fill="#FDE68A" />

      {/* Fluffy Kitty Head & Face */}
      <rect x="5" y="5" width="11" height="6" fill="#FBBF24" />
      <rect x="6" y="6" width="9" height="4" fill="#FDE68A" />
      {/* Top forehead tabby stripes */}
      <rect x="9" y="5" width="1" height="1" fill="#B45309" />
      <rect x="11" y="5" width="1" height="1" fill="#B45309" />

      {/* Big Cute Shiny Eyes */}
      <rect x="7" y="7" width="2" height="2" fill="#0F172A" />
      <rect x="7" y="7" width="1" height="1" fill="#FFFFFF" />
      <rect x="12" y="7" width="2" height="2" fill="#0F172A" />
      <rect x="12" y="7" width="1" height="1" fill="#FFFFFF" />

      {/* Rosy Kawaii Cheeks */}
      <rect x="6" y="9" width="2" height="1" fill="#FB7185" />
      <rect x="13" y="9" width="2" height="1" fill="#FB7185" />

      {/* Cute Pink Nose & ":3" Smile */}
      <rect x="10" y="8" width="1" height="1" fill="#F43F5E" />
      <rect x="9" y="9" width="3" height="1" fill="#92400E" />

      {/* Cozy Violet/Indigo Coder Robe & Cyan Neck Ribbon */}
      <rect x="5" y="11" width="11" height="1" fill="#00D4FF" />
      <rect x="5" y="12" width="11" height="6" fill="#6D28D9" />
      <rect x="6" y="12" width="9" height="5" fill="#7C3AED" />
      {/* Gold star/code buttons down center */}
      <rect x="10" y="13" width="1" height="1" fill="#FDE047" />
      <rect x="10" y="15" width="1" height="1" fill="#FDE047" />

      {/* Cute Paw holding a Glowing Cyan Code Crystal / Orb */}
      <rect x={stepFrame === 0 ? 15 : 14} y="13" width="2" height="2" fill="#FDE68A" />
      <rect x="17" y="11" width="4" height="4" fill="#0EA5E9" />
      <rect x="18" y="12" width="2" height="2" fill="#67E8F9" />
      <rect x="18" y="12" width="1" height="1" fill="#FFFFFF" />

      {/* Cute Animated Kitty Paws (2-frame walk stride) */}
      {stepFrame === 0 ? (
        <>
          <rect x="6" y="18" width="3" height="3" fill="#F59E0B" />
          <rect x="6" y="21" width="4" height="1" fill="#FEF3C7" />
          <rect x="12" y="18" width="3" height="2" fill="#D97706" />
          <rect x="12" y="20" width="3" height="1" fill="#FEF3C7" />
        </>
      ) : (
        <>
          <rect x="7" y="18" width="3" height="2" fill="#D97706" />
          <rect x="7" y="20" width="3" height="1" fill="#FEF3C7" />
          <rect x="11" y="18" width="3" height="3" fill="#F59E0B" />
          <rect x="11" y="21" width="4" height="1" fill="#FEF3C7" />
        </>
      )}
    </svg>
  );
}

function PixelTree({ dark, tall = false }: { dark: boolean; tall?: boolean }) {
  return (
    <svg
      viewBox={tall ? "0 0 16 28" : "0 0 16 20"}
      className={tall ? "h-20 w-12 sm:h-28 sm:w-16" : "h-14 w-11 sm:h-[72px] sm:w-14"}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="6" y={tall ? 18 : 12} width="4" height={tall ? 9 : 7} fill={dark ? "#563928" : "#8B6F47"} />
      <rect x="7" y={tall ? 19 : 13} width="1" height={tall ? 7 : 5} fill={dark ? "#744F38" : "#A6895B"} />
      <rect x="3" y="4" width="10" height={tall ? 15 : 9} fill={dark ? "#1F2E14" : "#557A46"} />
      <rect x="2" y="6" width="12" height={tall ? 11 : 6} fill={dark ? "#314720" : "#6A9356"} />
      <rect x="4" y="2" width="8" height={tall ? 13 : 8} fill={dark ? "#44632D" : "#85AD6D"} />
      <rect x="5" y="3" width="4" height={tall ? 8 : 5} fill={dark ? "#597E3D" : "#A4C88B"} />
    </svg>
  );
}

function PixelChest({ dark, active }: { dark: boolean; active: boolean }) {
  return (
    <div className="relative flex flex-col items-center">
      <span
        className={`mb-1 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold transition-colors ${
          active ? "course-chest-badge-active" : "course-chest-badge"
        } ${
          active
            ? dark
              ? "border-emerald-400 bg-emerald-500/25 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.65)]"
              : "border-emerald-600 bg-emerald-100 text-emerald-800 shadow-md"
            : dark
              ? "border-cyan-400/50 bg-[#0B1221]/90 text-cyan-300 shadow-[0_0_12px_rgba(0,212,255,0.45)]"
              : "border-amber-400 bg-amber-100 text-amber-800 shadow-sm"
        }`}
      >
        {active ? "CERTIFIED!" : "REWARD"}
      </span>
      <svg
        viewBox="0 0 16 14"
        className="h-10 w-11 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] sm:h-12 sm:w-14"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="1" y="2" width="14" height="11" fill="#451A03" />
        <rect x="2" y={active ? 1 : 3} width="12" height="4" fill="#B45309" />
        <rect x="2" y="7" width="12" height="5" fill="#92400E" />
        {active && <rect x="4" y="5" width="8" height="2" fill="#38BDF8" />}
        <rect x="1" y="6" width="14" height="2" fill="#F59E0B" />
        <rect x="3" y="3" width="2" height="9" fill="#FBBF24" />
        <rect x="11" y="3" width="2" height="9" fill="#FBBF24" />
        <rect x="7" y="5" width="2" height="4" fill="#FDE68A" />
        <rect x="7" y="7" width="2" height="1" fill="#78350F" />
      </svg>
    </div>
  );
}

function GreenCourseJourney({ dark }: { dark: boolean }) {
  const uid = dark ? "dark" : "light";
  return (
    <div className="pointer-events-none flex select-none items-center justify-center" aria-hidden="true">
      <svg
        viewBox="0 0 260 150"
        className="h-[70px] w-[122px] overflow-visible sm:h-[112px] sm:w-[196px] lg:h-[130px] lg:w-[228px]"
      >
        <defs>
          <radialGradient id={`courseMeadowMist-${uid}`} cx="50%" cy="56%" r="50%">
            <stop offset="0%" stopColor={dark ? "#4ADE80" : "#DCFCE7"} stopOpacity={dark ? "0.26" : "0.48"} />
            <stop offset="65%" stopColor={dark ? "#16A34A" : "#86EFAC"} stopOpacity={dark ? "0.1" : "0.18"} />
            <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`coursePadTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="55%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>

          <linearGradient id={`courseRoadPath-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="50%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#86EFAC" />
          </linearGradient>

          <linearGradient id={`coursePeakLit-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BBF7D0" />
            <stop offset="45%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>

          <linearGradient id={`coursePeakShade-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>

        {/* Soft luminous green hillside backdrop */}
        <ellipse cx="132" cy="84" rx="116" ry="56" fill={`url(#courseMeadowMist-${uid})`} />

        {/* Orbiting dotted branch arcs around the S-curve (course learning milestones) */}
        <path
          d="M 48 104 C 14 70, 32 34, 92 26"
          fill="none"
          stroke={dark ? "#86EFAC" : "#166534"}
          strokeOpacity="0.35"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />
        <path
          d="M 116 66 C 174 52, 226 84, 212 118 C 194 140, 118 140, 74 126"
          fill="none"
          stroke={dark ? "#86EFAC" : "#166534"}
          strokeOpacity="0.35"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />
        <path
          d="M 96 92 C 138 112, 198 110, 224 88"
          fill="none"
          stroke={dark ? "#4ADE80" : "#15803D"}
          strokeOpacity={dark ? "0.3" : "0.28"}
          strokeWidth="1.2"
          strokeDasharray="2.5 3.5"
        />

        {/* 3D Sculpted Green Mastery Summit Peak */}
        <g transform="translate(0, 2)">
          <ellipse cx="198" cy="64" rx="34" ry="8" fill={dark ? "rgba(0,0,0,0.35)" : "rgba(20,83,45,0.22)"} />
          <path d="M 164 62 Q 186 52 198 20 L 201 66 Q 182 67 164 62 Z" fill={`url(#coursePeakLit-${uid})`} />
          <path d="M 198 20 Q 212 52 234 62 Q 216 68 201 66 Z" fill={`url(#coursePeakShade-${uid})`} />
          <path
            d="M 198 20 L 194 42 L 201 58"
            fill="none"
            stroke="#ECFDF5"
            strokeOpacity="0.6"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* Flagpole + Waving Green Course Flag */}
          <rect x="197" y="4" width="2.2" height="17" rx="1" fill={dark ? "#DCFCE7" : "#14532D"} />
          <circle cx="198.1" cy="20" r="2.6" fill="#4ADE80" stroke={dark ? "#052E16" : "#14532D"} strokeWidth="1" />
          <path
            className="course-flag-wave"
            d="M 199 4.5 Q 210 2.5 220 5.5 L 214 9.5 L 220 13.5 Q 210 11 199 13 Z"
            fill="#22C55E"
            stroke={dark ? "#ECFDF5" : "#14532D"}
            strokeWidth="0.9"
          />
        </g>

        {/* Smooth S-Curve Winding Course Path (Extruded 3D edge + top gradient + glowing pulse) */}
        <path
          d="M 68 119 C 122 126, 178 116, 166 93 C 154 71, 68 74, 82 54 C 95 36, 152 38, 180 56"
          fill="none"
          stroke={dark ? "#052E16" : "#14532D"}
          strokeWidth="13"
          strokeLinecap="round"
          transform="translate(0, 3.5)"
        />
        <path
          d="M 68 119 C 122 126, 178 116, 166 93 C 154 71, 68 74, 82 54 C 95 36, 152 38, 180 56"
          fill="none"
          stroke={`url(#courseRoadPath-${uid})`}
          strokeWidth="10.5"
          strokeLinecap="round"
        />
        <path
          className="course-route-pulse"
          d="M 68 119 C 122 126, 178 116, 166 93 C 154 71, 68 74, 82 54 C 95 36, 152 38, 180 56"
          fill="none"
          stroke="#ECFDF5"
          strokeOpacity="0.82"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 14"
        />

        {/* Milestone Nodes on Winding Curve & Orbit Branches */}
        {[
          { cx: 165, cy: 96, tag: "{}" },
          { cx: 83, cy: 55, tag: "<>" },
          { cx: 42, cy: 56, tag: "lab" },
          { cx: 212, cy: 112, tag: "⚡" },
        ].map((node, idx) => (
          <g key={idx}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="7.5"
              fill={dark ? "#064E3B" : "#DCFCE7"}
              stroke="#22C55E"
              strokeWidth="1.6"
            />
            <text
              x={node.cx}
              y={node.cy + 2.4}
              textAnchor="middle"
              fontSize="6.4"
              fontWeight="800"
              fontFamily="monospace"
              fill={dark ? "#86EFAC" : "#14532D"}
            >
              {node.tag}
            </text>
          </g>
        ))}

        {/* Bottom-Left 3D Glowing Green Code Launch Platform (< />) */}
        <g transform="translate(48, 114)">
          <ellipse cx="0" cy="6" rx="30" ry="13.5" fill={dark ? "rgba(0,0,0,0.4)" : "rgba(20,83,45,0.25)"} />
          <ellipse cx="0" cy="4" rx="28" ry="12.5" fill="#14532D" />
          <ellipse cx="0" cy="0" rx="28" ry="12.5" fill={`url(#coursePadTop-${uid})`} stroke="#BBF7D0" strokeWidth="1.1" />
          <ellipse cx="0" cy="0" rx="19" ry="8" fill="#052E16" fillOpacity="0.35" />

          <g className="course-pad-float">
            <rect
              x="-11"
              y="-9"
              width="22"
              height="13"
              rx="3.5"
              fill="#ECFDF5"
              stroke="#16A34A"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="0.5"
              textAnchor="middle"
              fontSize="7.8"
              fontWeight="900"
              fontFamily="monospace"
              fill="#15803D"
            >
              &lt;/&gt;
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}

function PixelSignpost({
  stage,
  isActive,
  dark,
  onSelect,
}: {
  stage: (typeof COURSE_STAGES)[number];
  isActive: boolean;
  dark: boolean;
  onSelect: (pct: number) => void;
}) {
  const palette = isActive
    ? dark
      ? {
          board: "#8B6242",
          highlight: "#B0825B",
          shadow: "#5C3D26",
          border: "#FCD34D",
          grain: "#6E4B30",
          post: "#5F412B",
          postHighlight: "#7E593D",
          postBorder: "#26180F",
          text: "text-[#FEF3C7]",
        }
      : {
          board: "#A87C56",
          highlight: "#C79B74",
          shadow: "#755236",
          border: "#24140B",
          grain: "#855E3E",
          post: "#76563D",
          postHighlight: "#967152",
          postBorder: "#3B2516",
          text: "text-[#1E1008]",
        }
    : dark
      ? {
          board: "#6F4E35",
          highlight: "#896346",
          shadow: "#4C3320",
          border: "#26180F",
          grain: "#573B26",
          post: "#543A26",
          postHighlight: "#6D4D34",
          postBorder: "#26180F",
          text: "text-[#FDE68A]/90",
        }
      : {
          board: "#8F6B4D",
          highlight: "#AF8868",
          shadow: "#664830",
          border: "#3B2516",
          grain: "#725137",
          post: "#6F523B",
          postHighlight: "#8D6B4F",
          postBorder: "#3B2516",
          text: "text-[#24140B]",
        };

  return (
    <button
      type="button"
      onClick={() => onSelect(stage.jumpPct)}
      aria-pressed={isActive}
      title={`${stage.title}: ${stage.detail}`}
      className={`group absolute top-[40px] z-20 flex -translate-x-1/2 cursor-pointer flex-col items-center transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.07] active:scale-[0.96] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:top-[44px] ${
        isActive ? "-translate-y-[3px] scale-[1.06]" : ""
      } ${stage.positionClass}`}
    >
      {/* Top wooden post finial knob */}
      <div
        className="h-2 w-3 border-2 border-b-0 sm:h-2.5 sm:w-3.5"
        style={{ backgroundColor: palette.post, borderColor: palette.postBorder }}
        aria-hidden="true"
      />

      {/* Proper Wooden Arrow Signboard with Complete Outline & Wood Grain */}
      <div
        className={`relative flex h-[38px] w-[114px] items-center justify-center transition-all duration-300 sm:h-[48px] sm:w-[152px] ${
          isActive && dark
            ? "drop-shadow-[0_0_12px_rgba(251,191,36,0.32)]"
            : "drop-shadow-[0_4px_4px_rgba(0,0,0,0.28)]"
        }`}
      >
        <svg viewBox="0 0 156 50" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="3,3 122,3 152,25 122,47 3,47" fill={palette.board} />
          <polygon points="6,6 121,6 146,24 140,24 120,10 6,10" fill={palette.highlight} />
          <polygon points="6,44 121,44 146,26 140,26 120,40 6,40" fill={palette.shadow} />
          <rect x="14" y="13" width="16" height="2" fill={palette.grain} opacity="0.55" />
          <rect x="86" y="34" width="22" height="2" fill={palette.grain} opacity="0.55" />
          <rect x="11" y="14" width="3" height="3" fill={palette.postBorder} opacity="0.65" />
          <rect x="11" y="33" width="3" height="3" fill={palette.postBorder} opacity="0.65" />
          <polygon
            points="3,3 122,3 152,25 122,47 3,47"
            fill="none"
            stroke={palette.border}
            strokeWidth="3.2"
            strokeLinejoin="miter"
          />
        </svg>

        <span
          className={`relative z-10 pr-4 font-mono text-[10.5px] font-extrabold uppercase leading-none tracking-[1.5px] transition-colors duration-300 sm:pr-5 sm:text-[13px] ${palette.text}`}
        >
          {stage.label}
        </span>
      </div>

      {/* Wooden Support Post */}
      <div
        className="relative h-11 w-3 border-x-2 sm:h-14 sm:w-3.5"
        style={{ backgroundColor: palette.post, borderColor: palette.postBorder }}
        aria-hidden="true"
      >
        <div className="absolute inset-y-0 left-0 w-1 opacity-75" style={{ backgroundColor: palette.postHighlight }} />
      </div>
    </button>
  );
}

const SKY_CLOUDS: Array<{
  dur: string;
  delay: string;
  pos: string;
  variant: "wide" | "puff";
  bobY: number;
  bobDur: string;
}> = [
  { dur: "26s", delay: "-2s", pos: "top-2 sm:top-3", variant: "wide", bobY: -5, bobDur: "5s" },
  { dur: "34s", delay: "-7s", pos: "top-14 sm:top-16 opacity-85 scale-90", variant: "puff", bobY: 4, bobDur: "6s" },
  { dur: "22s", delay: "-12s", pos: "bottom-2 sm:bottom-3 opacity-80 scale-75", variant: "wide", bobY: -4, bobDur: "4.5s" },
  { dur: "30s", delay: "-17s", pos: "top-4 sm:top-5 opacity-90 scale-95", variant: "puff", bobY: 5, bobDur: "5.5s" },
  { dur: "28s", delay: "-23s", pos: "top-20 sm:top-24 opacity-80 scale-75", variant: "wide", bobY: -4, bobDur: "5.2s" },
  { dur: "36s", delay: "-29s", pos: "top-8 opacity-85 scale-90", variant: "puff", bobY: 4, bobDur: "6.2s" },
  { dur: "24s", delay: "-5s", pos: "hidden sm:block bottom-5 opacity-75 scale-[0.7]", variant: "puff", bobY: -3, bobDur: "4.8s" },
  { dur: "32s", delay: "-14s", pos: "hidden sm:block top-1 opacity-85 scale-[0.85]", variant: "wide", bobY: 4, bobDur: "5.8s" },
  { dur: "25s", delay: "-20s", pos: "hidden md:block bottom-1 opacity-75 scale-90", variant: "puff", bobY: -4, bobDur: "5s" },
  { dur: "38s", delay: "-33s", pos: "hidden md:block top-16 opacity-75 scale-105", variant: "wide", bobY: 5, bobDur: "6.4s" },
  { dur: "21s", delay: "-10s", pos: "hidden lg:block top-10 opacity-70 scale-[0.68]", variant: "puff", bobY: -3, bobDur: "4.4s" },
  { dur: "29s", delay: "-25s", pos: "hidden lg:block bottom-6 opacity-85 scale-80", variant: "wide", bobY: 4, bobDur: "5.4s" },
];

export default function CourseAdventureBanner() {
  const { dark } = useTheme();
  const [themeReady, setThemeReady] = useState(false);
  const [stepFrame, setStepFrame] = useState(0);
  const [walkPct, setWalkPct] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const progressRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const isDark = themeReady && dark;

  useEffect(() => {
    setThemeReady(true);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    lastFrameTimeRef.current = null;
    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameTimeRef.current !== null && !paused) {
        const dt = now - lastFrameTimeRef.current;
        progressRef.current = (progressRef.current + (dt / LOOP_DURATION_MS) * 100) % 100;
        setWalkPct(progressRef.current);
      }
      lastFrameTimeRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    const walkTimer = window.setInterval(() => {
      if (!paused) {
        setStepFrame((prev) => (prev === 0 ? 1 : 0));
      }
    }, 200);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(walkTimer);
      lastFrameTimeRef.current = null;
    };
  }, [paused, reducedMotion]);

  const jumpToPct = (pct: number) => {
    progressRef.current = pct;
    setWalkPct(pct);
  };

  const activeStage =
    COURSE_STAGES.find((s) => walkPct >= s.range[0] && walkPct < s.range[1]) || COURSE_STAGES[0];
  const boyLeftPercent = -6 + (walkPct / 100) * 112;

  return (
    <section
      aria-labelledby="course-adventure-title"
      className={`relative w-full overflow-hidden transition-colors duration-300 ${
        isDark ? "bg-[#0B1221]" : "bg-[#DDEAF2]"
      }`}
    >
      {/* Full-Banner Fireworks & Crackers Celebration on Completing Step 3 (Certify) */}
      <FireworksCelebration dark={isDark} active={walkPct >= 81 && !reducedMotion} />

      {/* SKY BACKDROP LAYER */}
      <div
        className={`relative pb-6 pt-4 sm:pb-7 md:pt-6 ${
          isDark
            ? "bg-gradient-to-b from-[#0A0D14] via-[#131C2E] to-[#233227]"
            : "bg-gradient-to-b from-[#F8FAFC] via-[#E5F0F7] to-[#D8EAF4]"
        }`}
      >
        {/* Ambient Radial Spotlight */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-4 h-[220px] w-[540px] -translate-x-1/2 rounded-full blur-[90px] ${
            isDark ? "bg-cyan-500/15" : "bg-sky-300/30"
          }`}
        />

        {/* Twinkling Stars (Dark Mode) */}
        {isDark && (
          <div className="pointer-events-none absolute inset-0 opacity-80" aria-hidden="true">
            {[
              { top: "16%", left: "12%", delay: "0s" },
              { top: "28%", left: "30%", delay: "0.7s" },
              { top: "15%", left: "68%", delay: "1.3s" },
              { top: "34%", left: "84%", delay: "0.4s" },
              { top: "20%", left: "92%", delay: "1.1s" },
            ].map((star, idx) => (
              <span
                key={idx}
                style={{ top: star.top, left: star.left, animationDelay: star.delay }}
                className="course-star-pulse absolute h-1.5 w-1.5 bg-cyan-300"
              />
            ))}
          </div>
        )}

        {/* Continuous Moving Realistic Clouds across the Sky */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
          {SKY_CLOUDS.map((cloud, idx) => (
            <div
              key={idx}
              style={{ animationDuration: cloud.dur, animationDelay: cloud.delay }}
              className={`course-cloud-drift absolute left-0 ${cloud.pos}`}
            >
              <div
                className="course-cloud-bob"
                style={{ "--bob-y": `${cloud.bobY}px`, "--bob-dur": cloud.bobDur } as CSSProperties}
              >
                <PixelCloud dark={isDark} variant={cloud.variant} />
              </div>
            </div>
          ))}
        </div>

        {/* CENTERED COURSE JOURNEY HEADING & COURSE WISDOM STRIP */}
        <div className="relative z-20 mx-auto max-w-5xl px-4 text-center md:px-6">
          <div className="mx-auto max-w-3xl">
            <h2
              id="course-adventure-title"
              className="text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl lg:text-[42px] 2xl:text-5xl"
            >
              <span className={isDark ? "text-white" : "text-[#0F172A]"}>Master Every </span>
              <span className="course-gradient-text-cyan-purple">Engineering Course</span>
            </h2>

            <p
              className={`mx-auto mt-3 max-w-2xl text-sm font-medium leading-relaxed sm:text-base 2xl:text-lg ${
                isDark ? "text-slate-300" : "text-slate-600"
              }`}
            >
              Need structured roadmaps, interactive coding labs, and portfolio-ready skills? Astra Academy guides you smoothly from first lesson to verified certification.
            </p>

            {/* Course Wisdom Quote Carousel */}
            <CourseWisdomStrip dark={isDark} />
          </div>
        </div>
      </div>

      {/* PIXEL MEADOW + 3 SIGNPOST STAGES (LEARN -> PRACTICE -> CERTIFY) + CUTE CODER CAT */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        role="group"
        aria-label="Interactive course journey. Select a milestone to move the learner."
        className={`relative h-[220px] w-full select-none sm:h-[246px] ${
          isDark
            ? "bg-gradient-to-b from-[#334623] via-[#3A5026] to-[#2B3D1C]"
            : "bg-gradient-to-b from-[#91B568] via-[#84AA5B] to-[#749B4B]"
        }`}
      >
        {/* Grass horizon blend */}
        <div
          className={`absolute inset-x-0 top-0 ${
            isDark ? "h-6 bg-gradient-to-b from-[#233227] to-transparent" : "h-2 bg-[#739B49]"
          }`}
          aria-hidden="true"
        />

        {/* Green Course Journey Peak & S-Curve Pipeline */}
        <div className="pointer-events-none absolute left-[64.5%] top-[6px] z-[4] -translate-x-1/2">
          <GreenCourseJourney dark={isDark} />
        </div>

        {/* Right-side Pixel Trees */}
        <div
          className="pointer-events-none absolute -top-6 right-2 z-[5] flex items-end gap-1 opacity-95 sm:-top-8 sm:right-10 sm:gap-2"
          aria-hidden="true"
        >
          <PixelTree dark={isDark} />
          <PixelTree dark={isDark} tall />
          <PixelTree dark={isDark} />
          <PixelTree dark={isDark} tall />
        </div>

        {/* 3 Clickable Wooden Pixel Signposts: LEARN, PRACTICE, CERTIFY */}
        {COURSE_STAGES.map((stage) => (
          <PixelSignpost
            key={stage.id}
            stage={stage}
            isActive={activeStage.id === stage.id}
            dark={isDark}
            onSelect={jumpToPct}
          />
        ))}

        {/* Continuous Horizontal Pixel Stone Road */}
        <div
          className={`absolute inset-x-0 top-[128px] z-10 h-12 overflow-hidden border-y-2 sm:top-[142px] sm:h-14 ${
            isDark ? "border-[#26282E] bg-[#63666D]" : "border-[#888E96] bg-[#B2B7BE]"
          }`}
          style={{
            boxShadow: isDark ? "inset 0 3px 0 rgba(0,0,0,0.28), inset 0 -3px 0 rgba(0,0,0,0.35)" : undefined,
            backgroundImage: isDark
              ? "repeating-linear-gradient(90deg, rgba(0,0,0,0.14) 0px, rgba(0,0,0,0.14) 2px, transparent 2px, transparent 28px), repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 20px)"
              : "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 2px, transparent 2px, transparent 28px), repeating-linear-gradient(0deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0.25) 2px, transparent 2px, transparent 20px)",
          }}
          aria-hidden="true"
        />

        {/* Far-Right Live Treasure Chest */}
        <div className="pointer-events-none absolute right-4 top-[86px] z-20 sm:right-12 md:right-16 sm:top-[94px]" aria-live="polite">
          <PixelChest dark={isDark} active={activeStage.id === "certify"} />
        </div>

        {/* CUTE WALKING PIXEL CODER CAT MOVING FROM START TO END ACROSS ALL 3 STAGES */}
        <div
          style={{ left: `${boyLeftPercent}%` }}
          className="absolute top-[74px] z-30 flex items-end will-change-[left] sm:top-[78px]"
        >
          <div className={`course-cat-bob relative flex items-end ${paused || reducedMotion ? "course-cat-paused" : ""}`}>
            <PixelCoderCat stepFrame={stepFrame} />

            {/* Big 2-Line Retro RPG Speech Bubble */}
            <div
              className={`absolute bottom-9 whitespace-nowrap border-[3px] px-4 py-2.5 text-center font-mono text-xs font-bold leading-snug sm:bottom-11 sm:px-6 sm:py-3.5 sm:text-sm ${
                walkPct > 68 ? "right-full mr-3" : "left-full ml-3"
              } ${
                isDark
                  ? "border-[#1F1814] bg-white text-[#1E140F] shadow-[6px_6px_0px_rgba(0,0,0,0.42)]"
                  : "border-[#291C16] bg-white text-[#291C16] shadow-[6px_6px_0px_rgba(41,28,22,0.22)]"
              }`}
            >
              <span
                className={`absolute bottom-4 h-3.5 w-3.5 rotate-45 ${
                  walkPct > 68
                    ? "-right-[9px] border-r-[3px] border-t-[3px]"
                    : "-left-[9px] border-b-[3px] border-l-[3px]"
                } ${isDark ? "border-[#1F1814] bg-white" : "border-[#291C16] bg-white"}`}
                aria-hidden="true"
              />
              <div key={activeStage.id} className="course-bubble-enter relative z-10">
                <span className="block">{activeStage.bubbleLine1}</span>
                <span className="block">{activeStage.bubbleLine2}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
