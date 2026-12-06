"use client";

import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  GraduationCap,
  Star,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCourses, type Course } from "../context/CourseContext";

const COURSE_CATEGORIES: Array<{ id: Course["category"]; label: string }> = [
  { id: "ai", label: "Artificial Intelligence (AI)" },
  { id: "fullstack", label: "Full-Stack & Systems" },
  { id: "security", label: "Cybersecurity" },
  { id: "devops", label: "Cloud & DevOps" },
  { id: "design", label: "Design & Professional Skills" },
];

const UPCOMING_COURSES = [
  {
    title: "Autonomous AI Agents",
    details: "32 Lessons · Tool Use & Memory",
    status: "Coming Soon",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    art: "from-violet-500 via-indigo-500 to-blue-500",
  },
  {
    title: "Kubernetes & Cloud Native",
    details: "28 Labs · Production Clusters",
    status: "In Production",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
    art: "from-sky-400 via-cyan-500 to-blue-600",
  },
  {
    title: "Rust Systems Engineering",
    details: "40 Lessons · Async & Memory",
    status: "Next Month",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
    art: "from-orange-400 via-rose-500 to-red-600",
  },
];

function ShowcaseCourseCard({ course, owned }: { course: Course; owned: boolean }) {
  const courseHref = owned ? `/learn/${course.id}` : `/courses/${course.id}`;

  return (
    <article className="group flex w-[min(82vw,292px)] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)] transition duration-200 hover:-translate-y-1 hover:border-[#9b91ef] hover:shadow-[0_12px_30px_rgba(47,35,110,.12)] lg:w-[calc((100%-3rem)/4)] lg:min-w-[220px]">
      <Link to={courseHref} className="relative block aspect-[16/9] overflow-hidden bg-[var(--elevated)]">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="grid h-full w-full place-items-center"
            style={{ background: course.bannerGradient }}
          >
            <GraduationCap className="h-12 w-12 text-white/90" aria-hidden="true" />
          </div>
        )}
        {(course.bestseller || course.featured) && (
          <span className="absolute left-3 top-3 rounded-md bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
            {course.bestseller ? "Bestseller" : "Featured"}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={courseHref}
          className="line-clamp-2 min-h-[48px] text-[16px] font-bold leading-6 text-[var(--text)] transition group-hover:text-[#4f35e5]"
        >
          {course.title}
        </Link>
        <p className="mt-1 truncate text-[12px] text-[var(--muted)]">{course.instructor.name}</p>

        <div className="mt-3 flex items-center gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1 font-bold text-amber-600">
            {course.rating.toFixed(1)}
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
          </span>
          <span className="truncate text-[var(--muted)]">
            ({course.reviewsCount.toLocaleString()} reviews)
          </span>
        </div>

        <div className="mt-2 flex items-center gap-3 text-[11px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            {course.duration}
          </span>
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {course.lessonsCount} lessons
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4 mt-4">
          <strong className="text-[17px] font-extrabold text-[var(--text)]">
            {course.price === 0 ? "Free" : `$${course.price.toLocaleString()}`}
          </strong>
          <Link
            to={courseHref}
            className="inline-flex min-h-10 items-center justify-center rounded-[10px] border border-[#7c3aed] px-4 text-[12px] font-bold text-[#6d28d9] transition hover:bg-[#6d28d9] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d28d9]"
          >
            {owned ? "Continue" : "Explore course"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function CareerSkillsSection() {
  const { courses, isEnrolled, isLoadingCourses } = useCourses();
  const { isLoggedIn } = useAuth();
  const [activeCategory, setActiveCategory] = useState<Course["category"]>("ai");
  const courseTrackRef = useRef<HTMLDivElement>(null);

  const visibleCourses = useMemo(
    () =>
      courses
        .filter((course) => course.category === activeCategory)
        .sort(
          (a, b) =>
            Number(b.bestseller || b.featured) - Number(a.bestseller || a.featured) ||
            b.studentsCount - a.studentsCount,
        ),
    [activeCategory, courses],
  );

  const scrollCourses = (direction: -1 | 1) => {
    courseTrackRef.current?.scrollBy({
      left: direction * (courseTrackRef.current.clientWidth * 0.8),
      behavior: "smooth",
    });
  };

  return (
    <section aria-labelledby="career-skills-heading" className="flex flex-col gap-5">
      <header>
        <h2
          id="career-skills-heading"
          className="text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-[var(--text)] sm:text-[30px]"
        >
          Skills to transform your career and life
        </h2>
        <p className="mt-2 text-[14px] leading-6 text-[var(--muted)] sm:text-[16px]">
          Build practical engineering skills with expert-led courses, hands-on projects, and guided learning.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Course categories"
        className="flex overflow-x-auto border-b border-[var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {COURSE_CATEGORIES.map((category) => {
          const selected = activeCategory === category.id;
          return (
            <button
              key={category.id}
              id={`career-category-${category.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="career-category-courses"
              onClick={() => {
                setActiveCategory(category.id);
                courseTrackRef.current?.scrollTo({ left: 0 });
              }}
              className={`shrink-0 border-b-2 px-4 py-3 text-[13px] font-semibold transition-colors sm:text-[14px] ${
                selected
                  ? "border-[#4f35e5] text-[var(--text)]"
                  : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      <div className="relative">
        <div
          id="career-category-courses"
          ref={courseTrackRef}
          role="tabpanel"
          aria-labelledby={`career-category-${activeCategory}`}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {isLoadingCourses && (
            <p className="w-full py-12 text-center text-[13px] text-[var(--muted)]" aria-live="polite">
              Loading courses...
            </p>
          )}
          {!isLoadingCourses && visibleCourses.map((course) => (
            <ShowcaseCourseCard
              key={course.id}
              course={course}
              owned={isLoggedIn && isEnrolled(course.id)}
            />
          ))}
          {!isLoadingCourses && visibleCourses.length === 0 && (
            <div className="w-full rounded-2xl border border-dashed border-indigo-200 bg-gradient-to-b from-slate-50/70 to-white p-5 sm:p-8">
              <div className="flex flex-col gap-4 border-b border-slate-200/70 pb-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4f35e5] text-white shadow-sm">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-extrabold text-slate-900">
                      More courses are on the way
                    </h3>
                    <p className="mt-1 text-[13px] leading-5 text-slate-600">
                      Preview upcoming tracks in production or browse our 500+ live courses.
                    </p>
                  </div>
                </div>
                <Link
                  to={`/courses?category=${activeCategory}`}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4f35e5] px-4 py-2.5 text-xs font-semibold !text-white transition hover:bg-[#4029c7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f35e5]"
                >
                  Browse full catalog <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {UPCOMING_COURSES.map((course) => {
                  return (
                    <article
                      key={course.title}
                      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div
                        className={`relative h-32 overflow-hidden bg-gradient-to-br ${course.art}`}
                      >
                        <img
                          src={course.image}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/10 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-sm">
                          {course.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <h4 className="truncate text-[13px] font-bold text-slate-900">
                            {course.title}
                          </h4>
                          <p className="mt-1 text-[11px] text-slate-500">{course.details}</p>
                        </div>
                        <button
                          type="button"
                          className="shrink-0 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          Notify me
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {visibleCourses.length > 4 && (
          <>
            <button
              type="button"
              aria-label="Scroll to previous courses"
              onClick={() => scrollCourses(-1)}
              className="absolute left-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-lg transition hover:text-[#4f35e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f35e5]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll to more courses"
              onClick={() => scrollCourses(1)}
              className="absolute right-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-lg transition hover:text-[#4f35e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f35e5]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
