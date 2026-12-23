"use client";

import { Link } from "react-router";
import { BookOpen, Clock, Star } from "lucide-react";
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

  return (
    <article className="stitch-card overflow-hidden flex flex-col transition-colors hover:border-[var(--st-primary-container)]">
      <Link to={`/courses/${course.id}`} className="block aspect-video bg-[var(--st-surface-container)] overflow-hidden relative">
        <img
          src={
            course.thumbnailUrl ||
            "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"
          }
          alt={course.title}
          className="w-full h-full object-cover"
        />
        <span className="absolute top-3 left-3 stitch-badge bg-[var(--st-bg)]/90 text-[var(--st-on-surface)] border border-[var(--st-outline-variant)]">
          {course.categoryLabel || "Engineering"}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--st-on-surface-variant)]">
            <span className="stitch-badge stitch-badge-neutral text-[11px]">{course.level}</span>
            <span className="inline-flex items-center gap-1 tabular-nums font-medium text-[var(--st-on-surface)]">
              <Star className="w-3.5 h-3.5 text-[var(--st-warning)] fill-current" />
              {course.rating}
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
        </div>

        <div className="pt-3 border-t border-[var(--st-outline-variant)] space-y-3">
          <div className="flex items-center justify-between text-xs text-[var(--st-on-surface-variant)] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> {lessonsCount} lessons
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {course.duration}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--st-primary)] stitch-mono">
              Included · ₹100/mo
            </span>
            {onStartLearning ? (
              <button
                type="button"
                onClick={() => onStartLearning(course)}
                className="stitch-btn-primary text-xs py-1.5 px-3 cursor-pointer"
              >
                {isEnrolled ? "Continue" : "Start"}
              </button>
            ) : onPreview ? (
              <button
                type="button"
                onClick={() => onPreview(course)}
                className="stitch-btn-secondary text-xs py-1.5 px-3 cursor-pointer"
              >
                Preview
              </button>
            ) : (
              <Link
                to={`/courses/${course.id}`}
                className="stitch-btn-primary text-xs py-1.5 px-3"
              >
                View Course
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
