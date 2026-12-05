"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { useTheme } from "../theme";
import "./CourseAdventureBanner.css";

const COURSE_STAGES = [
  {
    id: "learn",
    label: "LEARN",
    title: "Start with a course",
    detail: "Build strong foundations with expert-led lessons.",
    bubbleLine1: "Choose your next",
    bubbleLine2: "course →",
    position: "16%",
    jumpPct: 10,
    range: [0, 36],
  },
  {
    id: "practice",
    label: "PRACTICE",
    title: "Practice with purpose",
    detail: "Turn new concepts into confidence with hands-on labs.",
    bubbleLine1: "Practice makes",
    bubbleLine2: "progress →",
    position: "50%",
    jumpPct: 52,
    range: [36, 68],
  },
  {
    id: "build",
    label: "BUILD",
    title: "Build something real",
    detail: "Apply your skills to projects you can share.",
    bubbleLine1: "Ship your next",
    bubbleLine2: "big idea →",
    position: "84%",
    jumpPct: 95,
    range: [68, 101],
  },
];

const LEARNING_TIPS = [
  "Small, consistent practice beats a last-minute sprint.",
  "Build a tiny project to make a new concept stick.",
  "When you get stuck, explain the problem one step at a time.",
  "Review your mistakes; they show you what to learn next.",
  "Learn one concept, then use it in a real feature.",
  "A clear understanding is more valuable than memorizing syntax.",
  "Break a big project into small, finishable milestones.",
  "Every bug you solve makes the next one easier to understand.",
];

const TIP_QUEUE_KEY = "astraAcademyCourseTipQueue";
const TIP_ACCENTS = ["#315DE8", "#0EA5E9", "#8B5CF6", "#16A34A", "#D97706"];
const LOOP_DURATION_MS = 16000;

function shuffleTipIndices() {
  const indices = LEARNING_TIPS.map((_, index) => index);
  for (let index = indices.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
  }
  return indices;
}

function isValidTipQueue(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (index): index is number =>
        typeof index === "number" &&
        Number.isInteger(index) &&
        index >= 0 &&
        index < LEARNING_TIPS.length,
    )
  );
}

function getTipQueue() {
  if (typeof window !== "undefined") {
    try {
      const storedQueue = window.localStorage.getItem(TIP_QUEUE_KEY);
      if (storedQueue) {
        const parsed: unknown = JSON.parse(storedQueue);
        if (isValidTipQueue(parsed)) return parsed;
      }
    } catch {
      // Storage can be unavailable or contain malformed data; start a fresh queue.
    }
  }
  return shuffleTipIndices();
}

function consumeNextTip(currentIndex?: number) {
  const queue = getTipQueue();
  let nextIndex = queue.shift() ?? 0;
  if (nextIndex === currentIndex) {
    if (queue.length === 0) queue.push(...shuffleTipIndices());
    nextIndex = queue.shift() ?? (nextIndex + 1) % LEARNING_TIPS.length;
  }
  if (queue.length === 0) queue.push(...shuffleTipIndices());

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(TIP_QUEUE_KEY, JSON.stringify(queue));
    } catch {
      // The carousel still works when browser storage is unavailable.
    }
  }
  return nextIndex;
}

function PixelCloud({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const cloudColor = dark ? "#52617E" : "#FFFFFF";
  const highlightColor = dark ? "#A5D7F2" : "#FFFFFF";
  return (
    <svg
      viewBox="0 0 240 100"
      className={`h-auto w-44 drop-shadow-[0_12px_20px_rgba(148,163,184,.24)] sm:w-60 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M34 82C17 82 6 71 6 57c0-12 9-22 21-24C31 18 44 10 60 10c10 0 19 4 26 10C95 9 110 3 127 3c24 0 44 15 49 35 5-3 12-5 19-5 19 0 33 13 33 30 6 2 8 7 8 11 0 6-8 10-22 10H42c-4 0-6-1-8-2Z"
        fill={cloudColor}
        fillOpacity={dark ? ".78" : ".82"}
      />
      <ellipse cx="126" cy="22" rx="34" ry="14" fill={highlightColor} fillOpacity={dark ? ".3" : ".68"} />
    </svg>
  );
}

function PixelCoderCat({ stepFrame }: { stepFrame: number }) {
  return (
    <svg
      viewBox="0 0 32 40"
      className="course-sprite-bob h-[68px] w-[56px] drop-shadow-[0_4px_6px_rgba(0,0,0,.3)] sm:h-[82px] sm:w-[68px]"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <ellipse cx="16" cy="38" rx="10" ry="1.5" fill="rgba(0,0,0,.25)" />
      <rect x="3" y={stepFrame ? 19 : 18} width="3" height="5" fill="#D97706" />
      <rect x="1" y={stepFrame ? 16 : 15} width="3" height="4" fill="#F59E0B" />
      <rect x="5" y="6" width="5" height="5" fill="#F59E0B" />
      <rect x="7" y="8" width="2" height="2" fill="#FDE68A" />
      <rect x="22" y="6" width="5" height="5" fill="#F59E0B" />
      <rect x="23" y="8" width="2" height="2" fill="#FDE68A" />
      <rect x="8" y="6" width="16" height="12" fill="#FBBF24" />
      <rect x="10" y="8" width="12" height="8" fill="#FEF3C7" />
      <rect x="12" y="10" width="3" height="3" fill="#172554" />
      <rect x="18" y="10" width="3" height="3" fill="#172554" />
      <rect x="13" y="10" width="1" height="1" fill="#FFFFFF" />
      <rect x="19" y="10" width="1" height="1" fill="#FFFFFF" />
      <rect x="15" y="14" width="3" height="1" fill="#92400E" />
      <rect x="9" y="17" width="14" height="2" fill="#06B6D4" />
      <rect x="7" y="19" width="18" height="12" fill="#6D28D9" />
      <rect x="10" y="21" width="12" height="8" fill="#8B5CF6" />
      <rect x="14" y="22" width="3" height="3" fill="#FDE047" />
      <rect x="7" y="22" width="3" height="6" fill="#FBBF24" />
      <rect x="24" y="21" width="3" height="5" fill="#FBBF24" />
      <rect x="27" y="18" width="5" height="6" fill="#0EA5E9" />
      <rect x="28" y="19" width="3" height="3" fill="#67E8F9" />
      <rect x="10" y="31" width="5" height={stepFrame ? 5 : 6} fill="#312E81" />
      <rect x="18" y="31" width="5" height={stepFrame ? 6 : 5} fill="#312E81" />
      <rect x="9" y="36" width="7" height="2" fill="#FDE68A" />
      <rect x="17" y="36" width="7" height="2" fill="#FDE68A" />
    </svg>
  );
}

function PixelTree({ tall = false, dark = false }: { tall?: boolean; dark?: boolean }) {
  const trunk = dark ? "#4C453A" : "#76563D";
  const lowerLeaves = dark ? "#315B47" : "#557A46";
  const middleLeaves = dark ? "#3E7355" : "#6A9356";
  const upperLeaves = dark ? "#4A8B60" : "#85AD6D";
  const highlight = dark ? "#69A876" : "#A4C88B";
  return (
    <svg
      viewBox={tall ? "0 0 16 28" : "0 0 16 20"}
      className={tall ? "h-20 w-12 sm:h-28 sm:w-16" : "h-14 w-11 sm:h-[72px] sm:w-14"}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="6" y={tall ? 18 : 12} width="4" height={tall ? 9 : 7} fill={trunk} />
      <rect x="3" y="4" width="10" height={tall ? 15 : 9} fill={lowerLeaves} />
      <rect x="2" y="6" width="12" height={tall ? 11 : 6} fill={middleLeaves} />
      <rect x="4" y="2" width="8" height={tall ? 13 : 8} fill={upperLeaves} />
      <rect x="5" y="3" width="4" height={tall ? 8 : 5} fill={highlight} />
    </svg>
  );
}

function CourseRouteIllustration() {
  return (
    <svg
      viewBox="0 0 260 150"
      className="h-[112px] w-[194px] overflow-visible drop-shadow-sm sm:h-[140px] sm:w-[244px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="course-route" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="55%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#86EFAC" />
        </linearGradient>
        <linearGradient id="course-peak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BBF7D0" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
      </defs>
      <ellipse cx="132" cy="84" rx="116" ry="56" fill="#86EFAC" fillOpacity=".2" />
      <path d="M48 104C14 70 32 34 92 26M116 66c58-14 110 18 96 52-18 22-94 22-138 8" fill="none" stroke="#166534" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="3 4" />
      <path d="M68 119c54 7 110-3 98-26S80 68 94 48s70-18 98 0" fill="none" stroke="#14532D" strokeWidth="14" strokeLinecap="round" transform="translate(0 4)" />
      <path d="M68 119c54 7 110-3 98-26S80 68 94 48s70-18 98 0" fill="none" stroke="url(#course-route)" strokeWidth="11" strokeLinecap="round" />
      <path className="course-route-pulse" d="M68 119c54 7 110-3 98-26S80 68 94 48s70-18 98 0" fill="none" stroke="#ECFDF5" strokeOpacity=".9" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 13" />
      <path d="m166 62 32-42 34 42c-20 8-46 8-66 0Z" fill="url(#course-peak)" />
      <path d="m198 20 34 42c-11 5-22 7-34 7Z" fill="#14532D" fillOpacity=".55" />
      <path d="M197 21V5" stroke="#14532D" strokeWidth="2" />
      <path d="M199 5c9-2 15 0 21 2l-5 4 5 4c-7-2-13-2-21 0Z" fill="#22C55E" />
      <circle cx="165" cy="96" r="7" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
      <circle cx="94" cy="48" r="7" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
      <circle cx="212" cy="112" r="7" fill="#DCFCE7" stroke="#22C55E" strokeWidth="2" />
      <g transform="translate(48 114)">
        <ellipse cy="6" rx="30" ry="13" fill="#14532D" />
        <ellipse rx="28" ry="12" fill="#22C55E" stroke="#BBF7D0" strokeWidth="2" />
        <rect x="-12" y="-10" width="24" height="15" rx="3" fill="#ECFDF5" stroke="#16A34A" strokeWidth="2" />
        <text x="0" y="1" textAnchor="middle" fontSize="8" fontWeight="900" fontFamily="monospace" fill="#15803D">&lt;/&gt;</text>
      </g>
    </svg>
  );
}

function WoodenSignpost({
  stage,
  active,
  onSelect,
  dark,
}: {
  stage: (typeof COURSE_STAGES)[number];
  active: boolean;
  onSelect: (progress: number) => void;
  dark: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(stage.jumpPct)}
      aria-pressed={active}
      title={`${stage.title}: ${stage.detail}`}
      className="absolute top-6 z-20 flex -translate-x-1/2 flex-col items-center transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:top-8"
      style={{ left: stage.position }}
    >
      <span className="h-2 w-3 border-2 border-b-0 border-[#3b2516] bg-[#76563d] sm:h-2.5 sm:w-3.5" aria-hidden="true" />
      <span className={`relative flex h-[38px] w-[108px] items-center justify-center drop-shadow-[0_4px_4px_rgba(0,0,0,.28)] sm:h-[48px] sm:w-[148px] ${active ? "brightness-110" : ""}`}>
        <svg viewBox="0 0 156 50" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="3,3 122,3 152,25 122,47 3,47" fill={dark ? (active ? "#53677F" : "#3C4B61") : (active ? "#A87C56" : "#8F6B4D")} />
          <polygon points="6,6 121,6 146,24 140,24 120,10 6,10" fill={dark ? "#758BA3" : "#C79B74"} />
          <polygon points="6,44 121,44 146,26 140,26 120,40 6,40" fill={dark ? "#283548" : "#664830"} />
          <rect x="14" y="13" width="16" height="2" fill="#725137" opacity=".65" />
          <rect x="86" y="34" width="22" height="2" fill="#725137" opacity=".65" />
          <polygon points="3,3 122,3 152,25 122,47 3,47" fill="none" stroke={active ? "#FCD34D" : (dark ? "#192435" : "#3B2516")} strokeWidth="3" />
        </svg>
        <span className="relative z-10 pr-4 font-mono text-[10px] font-black tracking-[1px] text-[#FFF3CF] sm:pr-5 sm:text-[13px]">
          {stage.label}
        </span>
      </span>
      <span className={`relative h-10 w-3 border-x-2 sm:h-14 sm:w-3.5 ${dark ? "border-[#192435] bg-[#34445B]" : "border-[#3b2516] bg-[#6f523b]"}`} aria-hidden="true">
        <span className={`absolute inset-y-0 left-0 w-1 ${dark ? "bg-[#617890]" : "bg-[#967152]"}`} />
      </span>
    </button>
  );
}

function FireworksCelebration({ active }: { active: boolean }) {
  if (!active) return null;

  const bursts = [
    { left: "18%", top: "21%", delay: "0s", color: "#FDE047" },
    { left: "43%", top: "15%", delay: ".45s", color: "#67E8F9" },
    { left: "72%", top: "24%", delay: ".9s", color: "#C4B5FD" },
    { left: "89%", top: "13%", delay: "1.3s", color: "#FDA4AF" },
  ];

  return (
    <div className="course-fireworks" aria-hidden="true">
      {bursts.map((burst) => (
        <div
          key={burst.left}
          className="course-firework-burst"
          style={{ left: burst.left, top: burst.top, animationDelay: burst.delay }}
        >
          {Array.from({ length: 12 }, (_, index) => (
            <span
              key={index}
              className="course-firework-ray"
              style={{
                backgroundColor: burst.color,
                color: burst.color,
                transform: `rotate(${index * 30}deg) translateY(-${24 + (index % 3) * 5}px)`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function CourseAdventureBanner() {
  const { dark } = useTheme();
  const [themeReady, setThemeReady] = useState(false);
  const [walkPct, setWalkPct] = useState(0);
  const [stepFrame, setStepFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [accentIndex, setAccentIndex] = useState(0);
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
    let frameId = 0;
    const tick = (now: number) => {
      if (lastFrameTimeRef.current !== null && !paused) {
        const elapsed = now - lastFrameTimeRef.current;
        progressRef.current = (progressRef.current + (elapsed / LOOP_DURATION_MS) * 100) % 100;
        setWalkPct(progressRef.current);
      }
      lastFrameTimeRef.current = now;
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    const stepTimer = window.setInterval(() => {
      if (!paused) setStepFrame((current) => (current === 0 ? 1 : 0));
    }, 220);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearInterval(stepTimer);
      lastFrameTimeRef.current = null;
    };
  }, [paused, reducedMotion]);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const tipTimer = window.setTimeout(advanceTip, 6000);
    return () => window.clearTimeout(tipTimer);
  }, [paused, reducedMotion, tipIndex]);

  useEffect(() => {
    setTipIndex(consumeNextTip());
  }, []);

  const activeStage =
    COURSE_STAGES.find((stage) => walkPct >= stage.range[0] && walkPct < stage.range[1]) ??
    COURSE_STAGES[0];
  const activeStageIndex = COURSE_STAGES.findIndex((stage) => stage.id === activeStage.id);
  const learnerLeft = `${7 + (walkPct / 100) * 78}%`;

  const jumpToStage = (progress: number) => {
    progressRef.current = progress;
    setWalkPct(progress);
  };

  function advanceTip() {
    setTipIndex(consumeNextTip(tipIndex));
    setAccentIndex((current) => (current + 1) % TIP_ACCENTS.length);
  };

  return (
    <section
      aria-labelledby="course-adventure-title"
      className="relative isolate -mx-4 overflow-hidden rounded-[22px] border border-[var(--border)] shadow-[0_18px_50px_rgba(30,41,59,.12)] sm:-mx-6 lg:-mx-8"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <FireworksCelebration active={activeStage.id === "build" && !reducedMotion} />
      <div className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-[#E5F0F7] to-[#D8EAF4] px-5 pb-7 pt-8 dark:from-[#0A0D14] dark:via-[#131C2E] dark:to-[#233227] sm:px-8 sm:pb-8 sm:pt-10">
        <div className="pointer-events-none absolute left-1/2 top-4 h-52 w-[min(90%,760px)] -translate-x-1/2 rounded-full bg-sky-300/30 blur-[90px] dark:bg-cyan-500/15" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="course-cloud-drift absolute left-0 top-3">
            <PixelCloud dark={isDark} />
          </div>
          <div className="course-cloud-drift absolute left-0 top-20 [animation-delay:-16s] [animation-duration:48s]">
            <PixelCloud dark={isDark} className="w-36 opacity-70 sm:w-48" />
          </div>
          <div className="course-cloud-drift absolute left-0 bottom-0 [animation-delay:-29s] [animation-duration:54s]">
            <PixelCloud dark={isDark} className="w-40 opacity-60 sm:w-52" />
          </div>
          {isDark && (
            <>
              <span className="course-star-pulse absolute left-[13%] top-[24%] h-1.5 w-1.5 bg-cyan-200" />
              <span className="course-star-pulse absolute right-[17%] top-[20%] h-1.5 w-1.5 bg-cyan-200" style={{ animationDelay: "700ms" }} />
              <span className="course-star-pulse absolute right-[30%] top-[39%] h-1 w-1 bg-cyan-200" style={{ animationDelay: "1200ms" }} />
            </>
          )}
        </div>

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <h2 id="course-adventure-title" className="mt-5 max-w-4xl text-[30px] font-black leading-[1.08] tracking-[-0.05em] text-[#111827] dark:text-white sm:text-4xl lg:text-[52px]">
            From first lesson to
            <span className="block text-[#315DE8] dark:text-cyan-300">your next big build.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-[13px] leading-6 text-slate-600 dark:text-slate-300 sm:text-base sm:leading-7">
            Follow a guided path through modern engineering courses, hands-on practice, and portfolio-ready projects.
          </p>

          <div className="mt-6 flex w-full max-w-3xl items-center justify-center gap-3 sm:gap-5">
            <span className="hidden h-px flex-1 bg-gradient-to-r from-transparent via-sky-400/40 to-violet-400/40 sm:block" />
            <div className="flex w-full max-w-2xl flex-col items-center">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-sky-700 shadow-sm dark:border-cyan-400/20 dark:bg-slate-950/45 dark:text-cyan-300 sm:text-[10px]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Course wisdom
              </span>
              <button
                type="button"
                onClick={advanceTip}
                className="group flex min-h-[74px] w-full items-center gap-3 rounded-2xl border border-white/75 bg-white/70 px-4 py-3 text-left shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-950/45 sm:gap-4 sm:px-5"
                aria-label="Show another course insight"
                title="Click to see another course insight"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-sky-200 bg-sky-50 text-sky-700 transition-colors dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300" aria-hidden="true">
                  <BookOpen className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span key={tipIndex} className="course-tip-enter block text-[11px] font-medium italic leading-5 text-slate-700 dark:text-slate-200 sm:text-[13px]" aria-live="polite">
                    &ldquo;{LEARNING_TIPS[tipIndex]}&rdquo;
                  </span>
                  <span className="mt-1.5 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                    <span className="h-px w-5 rounded-full" style={{ backgroundColor: TIP_ACCENTS[accentIndex] }} />
                    Astra Academy learning note
                  </span>
                </span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-500 transition group-hover:bg-sky-50 group-hover:text-sky-700 dark:text-slate-300 dark:group-hover:bg-slate-800 dark:group-hover:text-cyan-300" aria-hidden="true">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </div>
            <span className="hidden h-px flex-1 bg-gradient-to-l from-transparent via-sky-400/40 to-violet-400/40 sm:block" />
          </div>
        </div>
      </div>

      <div
        className="relative h-[224px] select-none overflow-hidden bg-gradient-to-b from-[#91B568] via-[#84AA5B] to-[#749B4B] dark:from-[#334623] dark:via-[#3A5026] dark:to-[#2B3D1C] sm:h-[246px]"
        role="group"
        aria-label="Interactive course journey. Select a milestone to move the learner."
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-white/15 to-transparent dark:from-black/15" aria-hidden="true" />
        <div className="pointer-events-none absolute left-[62%] top-0 z-[4] -translate-x-1/2 opacity-90">
          <CourseRouteIllustration />
        </div>
        <div className="pointer-events-none absolute -right-2 -top-5 z-[5] flex items-end gap-1 opacity-95 sm:right-8 sm:-top-7 sm:gap-2" aria-hidden="true">
          <PixelTree dark={isDark} />
          <PixelTree dark={isDark} tall />
          <PixelTree dark={isDark} />
          <PixelTree dark={isDark} tall />
        </div>
        <div className="pointer-events-none absolute bottom-7 left-4 z-[5] flex items-end gap-1 opacity-80 sm:bottom-5 sm:left-10">
          <PixelTree dark={isDark} />
          <span className="mb-1 h-5 w-5 rounded-full bg-amber-200/70" />
        </div>

        {COURSE_STAGES.map((stage, index) => (
          <WoodenSignpost
            key={stage.id}
            stage={stage}
            active={activeStageIndex === index}
            onSelect={jumpToStage}
            dark={isDark}
          />
        ))}

        <div
          className="absolute inset-x-0 top-[128px] z-10 h-12 overflow-hidden border-y-2 border-[#888E96] bg-[#B2B7BE] sm:top-[142px] sm:h-14 dark:border-[#26282E] dark:bg-[#63666D]"
          style={{
            boxShadow: "inset 0 3px 0 rgba(0,0,0,.2), inset 0 -3px 0 rgba(0,0,0,.28)",
            backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 2px, transparent 2px 28px), repeating-linear-gradient(0deg, rgba(255,255,255,.2) 0 2px, transparent 2px 20px)",
          }}
          aria-hidden="true"
        />

        <div className="pointer-events-none absolute right-3 top-[87px] z-20 sm:right-8 sm:top-[94px]" aria-live="polite">
          <div className={`course-treasure ${activeStage.id === "build" ? "course-treasure-open" : ""}`}>
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-amber-950 bg-amber-100 px-1.5 py-0.5 font-mono text-[8px] font-black text-amber-900 shadow-sm">
              {activeStage.id === "build" ? "PROJECT SHIPPED!" : "SKILL REWARD"}
            </span>
            <svg viewBox="0 0 40 34" className="h-10 w-12 drop-shadow-[0_4px_5px_rgba(0,0,0,.3)] sm:h-12 sm:w-14" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="4" y="10" width="32" height="22" fill="#92400E" />
              <rect x="5" y="7" width="30" height="10" fill="#B45309" />
              <rect x="4" y="16" width="32" height="5" fill="#F59E0B" />
              <rect x="8" y="9" width="4" height="20" fill="#FBBF24" />
              <rect x="28" y="9" width="4" height="20" fill="#FBBF24" />
              <rect x="18" y="15" width="5" height="8" fill="#FEF3C7" />
              <rect x="19" y="18" width="3" height="2" fill="#78350F" />
              {activeStage.id === "build" && <rect x="11" y="5" width="18" height="3" fill="#67E8F9" />}
            </svg>
          </div>
        </div>

        <div
          className="absolute top-[72px] z-30 will-change-[left] sm:top-[78px]"
          style={{ left: learnerLeft }}
        >
          <div className="relative flex items-end">
            <PixelCoderCat stepFrame={stepFrame} />
            <div
              className={`absolute bottom-9 z-10 border-[3px] border-[#291C16] bg-white px-3 py-2 font-mono text-[10px] font-bold leading-snug text-[#291C16] shadow-[5px_5px_0_rgba(41,28,22,.24)] sm:bottom-11 sm:px-5 sm:py-3 sm:text-[12px] ${walkPct > 68 ? "right-full mr-2" : "left-full ml-2"}`}
            >
              <span
                className={`absolute bottom-3 h-3 w-3 rotate-45 border-[#291C16] bg-white ${walkPct > 68 ? "-right-[8px] border-r-[3px] border-t-[3px]" : "-left-[8px] border-b-[3px] border-l-[3px]"}`}
                aria-hidden="true"
              />
              <span className="relative z-10 block">{activeStage.bubbleLine1}</span>
              <span className="relative z-10 block">{activeStage.bubbleLine2}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
