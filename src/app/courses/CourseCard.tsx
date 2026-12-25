"use client";

import { Link } from "react-router";
import { ArrowRight, BookOpen, Clock, Star } from "lucide-react";
import type { Course } from "../context/CourseContext";

export default function CourseCard({
  course,
  isEnrolled,
  onPreview,
  onStartLearning,
}: {
  course: Course;
  isEnrolled?: boolean;
  onPreview?: (course: Course) => void;
  onStartLearning?: (course: Course) => void;
}) {
  const lessonsCount =
    course.modules?.reduce((acc, m) => acc + m.lessons.length, 0) ||
    course.lessonsCount ||
    0;

  const levelBadgeClass =
    String(course.level || "").toLowerCase() === "advanced"
      ? "stitch-badge-hard"
      : String(course.level || "").toLowerCase() === "intermediate"
      ? "stitch-badge-medium"
      : "stitch-badge-easy";

  return (
    <article className="stitch-card overflow-hidden flex flex-col transition-colors hover:border-[var(--st-primary-container)]">
      <Link
        to={`/courses/${course.id}`}
        className="block aspect-video bg-[var(--st-surface-container)] overflow-hidden relative"
      >
        <img
          src={
            course.thumbnailUrl ||
            "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"
          }
          alt={course.title}
          className="w-full h-full object-cover"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className={`stitch-badge ${levelBadgeClass} text-[11px]`}>
              {course.level || "Foundations"}
            </span>
            <span className="stitch-badge stitch-badge-primary stitch-mono text-[11px]">
              ₹100/mo Plan
            </span>
          </div>

          <Link to={`/courses/${course.id}`} className="block">
            <h3 className="text-base font-semibold text-[var(--st-on-surface)] line-clamp-2 hover:text-[var(--st-primary)] transition-colors">
              {course.title}
            </h3>
          </Link>

          <p className="text-xs text-[var(--st-on-surface-variant)] line-clamp-2 leading-relaxed">
            {course.tagline || course.description}
          </p>

          {course.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {course.skills.slice(0, 3).map((sk) => (
                <span
                  key={sk}
                  className="px-2 py-0.5 rounded bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] stitch-mono text-[10px] text-[var(--st-on-surface-variant)]"
                >
                  {sk}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-[var(--st-on-surface-variant)]">
            <span className="w-5 h-5 rounded-full bg-[var(--st-primary-container)] text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
              {course.instructor?.avatar || "AA"}
            </span>
            <span className="truncate">{course.instructor?.name || "Astra Faculty"}</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-[var(--st-on-surface-variant)] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {course.duration}
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> {lessonsCount} lessons
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--st-on-surface)]">
              <Star className="w-3.5 h-3.5 text-[var(--st-warning)] fill-current" />
              {course.rating}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--st-outline-variant)] flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--st-on-surface)]">
            Included in ₹100/mo
          </span>
          {onStartLearning ? (
            <button
              type="button"
              onClick={() => onStartLearning(course)}
              className="stitch-btn-primary text-xs py-1.5 px-3 cursor-pointer"
            >
              {isEnrolled ? "Continue" : "Start Course"} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : onPreview ? (
            <button
              type="button"
              onClick={() => onPreview(course)}
              className="stitch-btn-secondary text-xs py-1.5 px-3 cursor-pointer"
            >
              Preview Course <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Link
              to={`/courses/${course.id}`}
              className="stitch-btn-primary text-xs py-1.5 px-3"
            >
              Start Course <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
