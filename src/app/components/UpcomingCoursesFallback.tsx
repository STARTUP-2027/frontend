"use client";

import { Link } from "react-router";
import { ArrowRight, Bell, GraduationCap, Sparkles } from "lucide-react";

const UPCOMING_COURSES = [
  {
    title: "Autonomous AI Agents",
    details: "32 Lessons · Tool Use & Memory",
    status: "Coming Soon",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=80",
    hoverImage: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1000&q=80",
    art: "from-violet-500 via-indigo-500 to-blue-500",
  },
  {
    title: "Kubernetes & Cloud Native",
    details: "28 Labs · Production Clusters",
    status: "In Production",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80",
    hoverImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80",
    art: "from-sky-400 via-cyan-500 to-blue-600",
  },
  {
    title: "Rust Systems Engineering",
    details: "40 Lessons · Async & Memory",
    status: "Next Month",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
    hoverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
    art: "from-orange-400 via-rose-500 to-red-600",
  },
  {
    title: "Distributed System Design",
    details: "36 Lessons · Scale & Caching",
    status: "Upcoming",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80",
    hoverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
    art: "from-emerald-400 via-teal-500 to-cyan-600",
  },
];

export default function UpcomingCoursesFallback({
  browseHref = "/courses",
  heading = "More courses are on the way",
  subtext = "Preview upcoming tracks in production or browse our 500+ live courses.",
}: {
  browseHref?: string;
  heading?: string;
  subtext?: string;
}) {
  return (
    <div className="w-full rounded-2xl border border-dashed border-indigo-200 bg-gradient-to-b from-slate-50/80 to-white p-5 sm:p-7 dark:border-indigo-500/30 dark:from-[var(--surface)] dark:to-[var(--elevated)]">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 dark:border-white/10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4f35e5] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-[17px] font-extrabold text-[var(--text)]">{heading}</h3>
            <p className="mt-1 text-[13px] leading-5 text-[var(--muted)]">{subtext}</p>
          </div>
        </div>
        <Link
          to={browseHref}
          style={{ color: "#ffffff" }}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4f35e5] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#4029c7]"
        >
          Browse full catalog <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {UPCOMING_COURSES.map((course) => (
          <article
            key={course.title}
            className="group isolate flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#9b91ef] hover:shadow-md"
          >
            <div className={`relative isolate h-36 overflow-hidden rounded-t-[11px] bg-gradient-to-br [transform:translateZ(0)] ${course.art}`}>
              <img
                src={course.image}
                alt={course.title}
                loading="lazy"
                className="h-full w-full object-cover transition-all duration-500 ease-out group-hover:-translate-x-3 group-hover:-translate-y-1 group-hover:scale-105"
              />
              {/* Secondary hover image sliding in from bottom to left */}
              <img
                src={course.hoverImage}
                alt=""
                loading="lazy"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full translate-x-6 translate-y-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold text-indigo-700 shadow-sm">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {course.status}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-between gap-2.5 p-3.5">
              <div className="min-w-0">
                <h4 className="truncate text-[13px] font-bold text-[var(--text)]">{course.title}</h4>
                <p className="mt-1 truncate text-[11px] text-[var(--muted)]">{course.details}</p>
              </div>
              <button
                type="button"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300"
              >
                <Bell className="h-3 w-3" aria-hidden="true" />
                Notify
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
