"use client";

import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  Code2,
  GraduationCap,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import "./HomeHeroSection.css";

const TRENDING_TOPICS = [
  { label: "React", to: "/courses?q=React" },
  { label: "System Design", to: "/courses?q=System%20Design" },
  { label: "AI & LLMs", to: "/courses?category=ai" },
  { label: "Docker", to: "/courses?q=Docker" },
  { label: "DSA Sheet", to: "/dsa-sheet" },
];

export default function HomeHeroSection({ seamless = false }: { seamless?: boolean }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  return (
    <section
      id="top"
      className={`relative overflow-hidden bg-gradient-to-br from-[#f6f3ff] via-[#fdfcff] to-[#eceaff] dark:from-[#0f1629] dark:via-[#121a31] dark:to-[#181f3a] ${
        seamless
          ? "w-full px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
          : "rounded-[22px] border border-[var(--border)] p-6 shadow-[0_14px_40px_rgba(79,53,229,.08)] dark:shadow-none lg:p-9"
      }`}
    >
      {/* Animated background grid & ambient gradient orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(rgba(79,53,229,0.12)_1px,transparent_1px)] [background-size:24px_24px] dark:opacity-25 dark:[background-image:radial-gradient(rgba(129,140,248,0.22)_1px,transparent_1px)]"
      />
      <div
        aria-hidden="true"
        className="hero-orb-drift pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl dark:bg-indigo-500/20"
      />
      <div
        aria-hidden="true"
        className="hero-orb-drift-reverse pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl dark:bg-cyan-500/15"
      />

      <div className={`relative z-10 grid items-center gap-8 lg:grid-cols-12 ${seamless ? "mx-auto max-w-[1340px]" : ""}`}>
        {/* Left Column: Copy, Search, Trending Chips & Animated Metrics */}
        <div className="hero-fade-in-up flex flex-col gap-4 lg:col-span-6">
          <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-[-0.04em] text-[var(--text)] sm:text-[44px] xl:text-[48px]">
            Learn engineering skills.
            <span className="hero-gradient-text mt-0.5 block">Build real systems.</span>
          </h1>

          <p className="max-w-xl text-[14px] leading-6 text-[var(--muted)] sm:text-[15px]">
            Explore curated courses, practice hands-on in live sandboxes, and accelerate your engineering career with industry-ready skills.
          </p>

          <form
            className="flex max-w-xl items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1.5 pl-4 shadow-sm transition-all focus-within:border-[#4f35e5] focus-within:ring-4 focus-within:ring-[#4f35e5]/12"
            onSubmit={(event) => {
              event.preventDefault();
              navigate(query.trim() ? `/courses?q=${encodeURIComponent(query.trim())}` : "/courses");
            }}
          >
            <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search courses... (e.g. React, System Design, AI)"
              className="min-w-0 flex-1 bg-transparent px-3 text-[13px] text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
            />
            <button
              type="submit"
              className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#4f35e5] to-[#6366f1] px-5 py-2.5 text-[12px] font-bold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98]"
            >
              Search
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </form>

          {/* Trending Course Quick Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="mr-1 text-[11px] font-semibold text-[var(--muted)]">Trending:</span>
            {TRENDING_TOPICS.map((topic) => (
              <Link
                key={topic.label}
                to={topic.to}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)]/85 px-2.5 py-1 text-[11px] font-semibold text-[var(--text)] transition hover:-translate-y-0.5 hover:border-[#6366f1] hover:text-[#4f35e5] dark:hover:text-indigo-300"
              >
                {topic.label}
              </Link>
            ))}
          </div>

          {/* Metrics Cards */}
          <div className="grid max-w-xl grid-cols-3 gap-2.5 pt-2 sm:gap-3">
            {[
              { value: "500+", label: "Courses", icon: GraduationCap, accent: "bg-[#eeecff] text-[#4f35e5] dark:bg-indigo-500/20 dark:text-indigo-300" },
              { value: "1M+", label: "Learners", icon: Users, accent: "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-300" },
              { value: "10K+", label: "Practice Labs", icon: Code2, accent: "bg-violet-50 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300" },
            ].map(({ value, label, icon: MetricIcon, accent }) => (
              <div
                key={label}
                className="group flex items-center gap-2.5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)]/85 px-3 py-2.5 shadow-xs backdrop-blur-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#9b91ef]"
              >
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform group-hover:scale-105 ${accent}`}>
                  <MetricIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <b className="block text-[15px] leading-4 text-[var(--text)]">{value}</b>
                  <small className="block truncate text-[10px] font-medium text-[var(--muted)] sm:text-[11px]">{label}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Original Laptop Image & Badge */}
        <div className="relative hidden justify-center lg:col-span-6 lg:flex">
          <div className="relative w-full max-w-[520px] overflow-hidden rounded-[16px] border border-[var(--border)] bg-[#e9eefc] shadow-[0_12px_30px_rgba(79,53,229,.10)]">
            <img
              src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900"
              alt="Developer laptop with code on screen"
              className="h-[288px] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/25 via-transparent to-white/10" />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#4f35e5] shadow-sm">
              Your Career Starts Here <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
