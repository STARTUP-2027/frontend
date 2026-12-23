"use client";

import { useState } from "react";
import { Link } from "react-router";
import { BookOpen, Clock, Search, Star } from "lucide-react";
import { useCourses } from "../context/CourseContext";
import { StitchPublicShell } from "../../components/stitch/StitchPublicShell";
import CourseCard from "./CourseCard";

const CATEGORIES = [
  { id: "all", label: "All Tracks" },
  { id: "dsa", label: "DSA & Algorithms" },
  { id: "ai", label: "AI & Agents" },
  { id: "fullstack", label: "Full-Stack" },
  { id: "systems", label: "Systems" },
  { id: "devops", label: "Cloud & DevOps" },
  { id: "security", label: "Security" },
];

export default function CoursesCatalogPage() {
  const { courses } = useCourses();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");

  const filtered = courses.filter((c) => {
    const matchesSearch =
      !search.trim() ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.tagline || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.categoryLabel || "").toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      category === "all" ||
      String(c.category || "").toLowerCase().includes(category) ||
      String(c.categoryLabel || "").toLowerCase().includes(category);
    const matchesLevel =
      level === "all" || String(c.level || "").toLowerCase() === level;
    return matchesSearch && matchesCat && matchesLevel;
  });

  return (
    <StitchPublicShell fullWidth>
      {/* Header Banner */}
      <section className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-low)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="stitch-badge stitch-badge-primary stitch-mono">
                All-Access · ₹100/mo
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--st-on-surface)]">
                Structured Engineering Courses
              </h1>
              <p className="text-sm sm:text-base text-[var(--st-on-surface-variant)]">
                Deep, hands-on tracks covering algorithms, systems engineering, full-stack architecture, and AI agents. Every course is included in your single ₹100/month subscription.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--st-on-surface-variant)] tabular-nums shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[var(--st-primary)]" />
                {courses.length} Courses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[var(--st-warning)]" />
                4.9 Avg Rating
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[var(--st-success)]" />
                Self-paced
              </span>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses by topic, language, or skill..."
                className="stitch-input pl-10"
              />
            </div>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="stitch-input sm:w-48 cursor-pointer"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--st-primary-container)] text-[var(--st-on-primary-container)]"
                      : "bg-[var(--st-surface-lowest)] dark:bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] text-[var(--st-on-surface-variant)] hover:text-[var(--st-on-surface)]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filtered.length === 0 ? (
          <div className="stitch-card p-12 text-center space-y-3">
            <h2 className="text-lg font-semibold text-[var(--st-on-surface)]">No matching courses</h2>
            <p className="text-sm text-[var(--st-on-surface-variant)]">
              Try clearing your search query or switching category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setLevel("all");
              }}
              className="stitch-btn-secondary mt-2 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-14 stitch-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-[var(--st-surface-low)]">
          <div className="space-y-1.5">
            <h3 className="text-lg font-semibold text-[var(--st-on-surface)]">
              Unlock all {courses.length} courses with one subscription
            </h3>
            <p className="text-sm text-[var(--st-on-surface-variant)]">
              Flat ₹100/month — includes every track, interactive sandbox, and verified certificate.
            </p>
          </div>
          <Link to="/pricing" className="stitch-btn-primary shrink-0">
            View ₹100/mo Plan
          </Link>
        </div>
      </section>
    </StitchPublicShell>
  );
}
