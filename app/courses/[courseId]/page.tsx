"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Play,
  Star,
} from "lucide-react";
import { useAuth } from "../../../src/app/context/AuthContext";
import { useCourses } from "../../../src/app/context/CourseContext";
import { StitchPublicShell } from "../../../src/components/stitch/StitchPublicShell";
import { Modal } from "../../../src/components/ui";

const COURSE_FAQS = [
  {
    q: "Do I get lifetime access and a verified certificate?",
    a: "Yes. Completing 100% of lessons unlocks a cryptographically verifiable Astra Academy credential you can share directly on LinkedIn.",
  },
  {
    q: "Can I preview the course before subscribing?",
    a: "Yes — the first lesson in Module 1 is available as a free preview directly on this page.",
  },
  {
    q: "Is this course included in the ₹100/month subscription?",
    a: "Yes. Every course track, DSA problem, visualizer, and certificate is unlocked with the single ₹100/month All-Access plan.",
  },
];

const SAMPLE_REVIEWS = [
  {
    name: "Rohan S.",
    role: "Backend Engineer",
    rating: 5,
    text: "Clear architecture walkthroughs and practical labs. Best ₹100/month I spend on learning.",
  },
  {
    name: "Maya L.",
    role: "Full-Stack Developer",
    rating: 5,
    text: "The module structure and hands-on checkpoints made complex concepts click quickly.",
  },
];

export default function CourseDetailsPage() {
  const params = useParams();
  const courseId = String(params?.courseId || "");
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { courses, getCourseById, loadCourseOutline, enrollInCourse, isEnrolled } = useCourses();
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (courseId) {
      loadCourseOutline(courseId).then((loaded) => {
        if (loaded?.modules?.[0]?.id) {
          setExpandedModules({ [loaded.modules[0].id]: true });
        }
      });
    }
  }, [courseId, loadCourseOutline]);

  const course = getCourseById(courseId);
  const enrolled = isEnrolled(courseId);
  const related = courses.filter((c) => c.id !== courseId).slice(0, 3);

  if (!course) {
    return (
      <StitchPublicShell>
        <div className="max-w-lg mx-auto py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[var(--st-on-surface)]">Course Not Found</h1>
          <p className="text-sm text-[var(--st-on-surface-variant)]">
            The requested course could not be located in the catalog.
          </p>
          <Link to="/courses" className="stitch-btn-primary">
            Browse All Courses
          </Link>
        </div>
      </StitchPublicShell>
    );
  }

  const totalLessons =
    course.modules.reduce((acc, m) => acc + m.lessons.length, 0) || course.lessonsCount;
  const firstLesson = course.modules?.[0]?.lessons?.[0];
  const learnPoints =
    course.skills.length > 0
      ? course.skills.map((s) => `Build production-ready patterns with ${s}`)
      : [
          "Architect scalable systems from first principles",
          "Apply hands-on coding exercises and benchmarks",
          "Earn a verified credential upon completion",
        ];

  const handleEnroll = () => {
    if (!isLoggedIn) {
      navigate("/signin");
      return;
    }
    if (enrolled) {
      navigate(`/learn/${course.id}`);
      return;
    }
    enrollInCourse(course.id);
    navigate(`/learn/${course.id}`);
  };

  return (
    <StitchPublicShell>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                to="/courses"
                className="inline-flex items-center gap-1 text-[var(--st-primary)] font-medium hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Courses
              </Link>
              <span className="text-[var(--st-on-surface-variant)]">/</span>
              <span className="stitch-badge stitch-badge-primary">{course.categoryLabel}</span>
              <span className="stitch-badge stitch-badge-neutral">{course.level}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--st-on-surface)]">
              {course.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--st-on-surface-variant)] leading-relaxed">
              {course.description || course.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--st-on-surface-variant)] tabular-nums pt-1">
              <div className="flex items-center gap-2 text-[var(--st-on-surface)]">
                <span className="w-7 h-7 rounded-full bg-[var(--st-primary-container)] text-white font-semibold flex items-center justify-center text-[11px]">
                  {course.instructor?.avatar || "AA"}
                </span>
                <span className="font-semibold">{course.instructor?.name || "Astra Faculty"}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[var(--st-on-surface)] font-medium">
                <Star className="w-3.5 h-3.5 text-[var(--st-warning)] fill-current" />
                {course.rating} ({course.reviewsCount.toLocaleString()} reviews)
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {course.duration}
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> {totalLessons} lessons
              </span>
            </div>
          </section>

          {/* What You'll Learn */}
          <section className="stitch-card p-6 space-y-4">
            <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
              What you&apos;ll learn
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {learnPoints.map((pt) => (
                <div key={pt} className="flex items-start gap-2.5 text-sm text-[var(--st-on-surface)]">
                  <CheckCircle2 className="w-4 h-4 text-[var(--st-success)] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Syllabus Accordion */}
          <section className="stitch-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                Curriculum ({course.modules.length} modules)
              </h2>
              {firstLesson && (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="stitch-btn-secondary text-xs py-1.5 px-3 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Free Preview
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {course.modules.map((mod, idx) => {
                const open = Boolean(expandedModules[mod.id]);
                return (
                  <div
                    key={mod.id}
                    className="rounded-lg border border-[var(--st-outline-variant)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedModules((prev) => ({ ...prev, [mod.id]: !open }))}
                      className="w-full px-4 py-3 bg-[var(--st-surface-container)] flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[var(--st-on-surface)]">
                          Module {idx + 1}: {mod.title}
                        </div>
                        <div className="text-xs text-[var(--st-on-surface-variant)] mt-0.5 tabular-nums">
                          {mod.lessons.length} lessons · {mod.duration}
                        </div>
                      </div>
                      {open ? (
                        <ChevronDown className="w-4 h-4 text-[var(--st-on-surface-variant)]" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[var(--st-on-surface-variant)]" />
                      )}
                    </button>

                    {open && (
                      <div className="divide-y divide-[var(--st-outline-variant)]">
                        {mod.lessons.map((les, lIdx) => (
                          <div
                            key={les.id}
                            className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="stitch-mono text-[var(--st-on-surface-variant)] tabular-nums">
                                {String(lIdx + 1).padStart(2, "0")}
                              </span>
                              <span className="font-medium text-[var(--st-on-surface)] truncate">
                                {les.title}
                              </span>
                              {idx === 0 && lIdx === 0 && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewOpen(true)}
                                  className="stitch-badge stitch-badge-primary text-[10px] cursor-pointer"
                                >
                                  Preview
                                </button>
                              )}
                            </div>
                            <span className="text-[var(--st-on-surface-variant)] tabular-nums shrink-0">
                              {les.duration}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reviews */}
          <section className="stitch-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
                Learner Reviews
              </h2>
              <span className="text-xs font-medium text-[var(--st-on-surface-variant)] tabular-nums">
                {course.rating} / 5.0 ({course.reviewsCount.toLocaleString()})
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SAMPLE_REVIEWS.map((r) => (
                <div
                  key={r.name}
                  className="p-4 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--st-on-surface)]">{r.name}</span>
                    <span className="text-[var(--st-warning)]">{"★".repeat(r.rating)}</span>
                  </div>
                  <p className="text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
                    {r.text}
                  </p>
                  <div className="text-[11px] text-[var(--st-on-surface-variant)]">{r.role}</div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="stitch-card p-6 space-y-3">
            <h2 className="text-base font-semibold text-[var(--st-on-surface)]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2">
              {COURSE_FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div
                    key={f.q}
                    className="rounded-lg border border-[var(--st-outline-variant)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-medium text-[var(--st-on-surface)] cursor-pointer"
                    >
                      <span>{f.q}</span>
                      {open ? (
                        <ChevronDown className="w-4 h-4 text-[var(--st-on-surface-variant)]" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[var(--st-on-surface-variant)]" />
                      )}
                    </button>
                    {open && (
                      <p className="px-4 pb-3 text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
                        {f.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sticky Enroll Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="stitch-card p-5 space-y-4">
            <div className="aspect-video rounded-lg overflow-hidden bg-[var(--st-surface-container)] relative">
              <img
                src={
                  course.thumbnailUrl ||
                  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"
                }
                alt={course.title}
                className="w-full h-full object-cover"
              />
              {firstLesson && (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="absolute bottom-2.5 left-2.5 px-3 py-1.5 rounded-lg bg-black/80 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-black cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Free Preview
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-2xl font-bold text-[var(--st-on-surface)] tabular-nums">
                  ₹100<span className="text-sm font-normal text-[var(--st-on-surface-variant)]">/mo</span>
                </div>
                <div className="text-[11px] text-[var(--st-on-surface-variant)]">
                  All-Access Subscription
                </div>
              </div>
              <span className="stitch-badge stitch-badge-easy">
                <Award className="w-3 h-3" /> Certificate
              </span>
            </div>

            <button
              type="button"
              onClick={handleEnroll}
              className="stitch-btn-primary w-full py-3 cursor-pointer"
            >
              {enrolled ? "Continue Learning" : isLoggedIn ? "Start Course" : "Sign In to Start"}
            </button>

            <ul className="space-y-2 pt-3 border-t border-[var(--st-outline-variant)] text-xs text-[var(--st-on-surface-variant)]">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[var(--st-success)]" /> {totalLessons} interactive lessons
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[var(--st-success)]" /> {course.duration} on-demand content
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[var(--st-success)]" /> All 18 tracks &amp; 450+ DSA problems included
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[var(--st-success)]" /> Verified LinkedIn credential
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Related Courses */}
      {related.length > 0 && (
        <section className="mt-12 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--st-on-surface)]">Related Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {related.map((rc) => (
              <Link
                key={rc.id}
                to={`/courses/${rc.id}`}
                className="stitch-card p-4 hover:border-[var(--st-primary-container)] transition-colors space-y-1.5"
              >
                <div className="text-xs font-medium text-[var(--st-primary)]">{rc.categoryLabel}</div>
                <h3 className="text-sm font-semibold text-[var(--st-on-surface)] line-clamp-1">
                  {rc.title}
                </h3>
                <p className="text-xs text-[var(--st-on-surface-variant)] line-clamp-2">
                  {rc.tagline}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Modal
        open={previewOpen}
        title={firstLesson ? `Preview: ${firstLesson.title}` : "Course Preview"}
        description={`${course.title} · Module 1`}
        onClose={() => setPreviewOpen(false)}
      >
        <div className="space-y-3 text-sm text-[var(--st-on-surface)]">
          <p className="text-xs text-[var(--st-on-surface-variant)] leading-relaxed">
            {firstLesson?.summary ||
              firstLesson?.notes ||
              course.description ||
              "Preview the first lesson structure, code examples, and learning objectives."}
          </p>
          {firstLesson?.codeSnippet && (
            <pre className="p-3 rounded-lg bg-[var(--st-surface-container)] border border-[var(--st-outline-variant)] text-xs stitch-mono overflow-x-auto">
              {firstLesson.codeSnippet}
            </pre>
          )}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                setPreviewOpen(false);
                handleEnroll();
              }}
              className="stitch-btn-primary text-xs cursor-pointer"
            >
              {enrolled ? "Continue Course" : "Start Course"}
            </button>
          </div>
        </div>
      </Modal>
    </StitchPublicShell>
  );
}
