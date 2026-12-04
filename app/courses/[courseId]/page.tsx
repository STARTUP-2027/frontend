"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Link, useNavigate } from "react-router";
import { BookOpen, Check, ChevronDown, ChevronRight, Clock, Play, Star } from "lucide-react";
import { useAuth } from "../../../src/app/context/AuthContext";
import { useCourses } from "../../../src/app/context/CourseContext";
import { SiteFooter, SiteNav } from "../../../src/App";
import { Badge, Button, Modal } from "../../../src/components/ui";

const COURSE_FAQS = [
  {
    q: "Do I get lifetime access and a verified certificate?",
    a: "Yes. Completing 100% of lessons unlocks a verifiable Astra Academy credential you can add directly to LinkedIn.",
  },
  {
    q: "Can I preview the course before enrolling?",
    a: "Yes — the first lesson in Module 1 is available as a free interactive preview.",
  },
  {
    q: "Can Enterprise managers assign this course to team members?",
    a: "Yes. Enterprise subscription holders can enroll once and assign the course to any number of seats.",
  },
];

const SAMPLE_REVIEWS = [
  { name: "Rohan S.", role: "Backend Engineer", rating: 5, text: "Clear architecture walkthroughs and practical labs. Worth every hour." },
  { name: "Maya L.", role: "Full-Stack Developer", rating: 5, text: "The module structure and hands-on checkpoints made complex concepts click quickly." },
];

export default function CourseDetailsPage() {
  const params = useParams();
  const courseId = String(params?.courseId || "");
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();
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
      <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <SiteNav />
        <main className="flex-1 max-w-4xl mx-auto px-4 pt-28 pb-20 text-center space-y-4">
          <h1 className="text-2xl font-bold">Course Not Found</h1>
          <p className="text-sm text-[var(--muted)]">The requested course could not be located in the catalog.</p>
          <Link to="/courses">
            <Button size="sm">Browse All Courses</Button>
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0) || course.lessonsCount;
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
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <SiteNav />

      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-20 ${isLoggedIn ? "pt-20" : "pt-24"}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Course Header */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link to="/courses" className="text-[var(--primary)] font-semibold hover:underline">
                  ← Courses
                </Link>
                <span className="text-[var(--muted)]">/</span>
                <Badge variant="primary">{course.categoryLabel}</Badge>
                <Badge variant="neutral">{course.level}</Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
                {course.title}
              </h1>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                {course.description || course.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)] tabular-nums pt-1">
                <div className="flex items-center gap-2 text-[var(--text)]">
                  <span className="w-7 h-7 rounded-full bg-[var(--primary)] text-white font-bold flex items-center justify-center text-[11px]">
                    {course.instructor?.avatar || "AA"}
                  </span>
                  <span className="font-semibold">{course.instructor?.name}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[var(--text)] font-semibold">
                  <Star className="w-3.5 h-3.5 text-[var(--warning)] fill-current" />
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
            <section className="astra-card p-6 space-y-4">
              <h2 className="text-base font-bold text-[var(--text)]">What you&apos;ll learn</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {learnPoints.map((pt) => (
                  <div key={pt} className="flex items-start gap-2.5 text-sm text-[var(--text)]">
                    <Check className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Syllabus Accordion */}
            <section className="astra-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text)]">
                  Syllabus ({course.modules.length} modules)
                </h2>
                {firstLesson && (
                  <Button variant="outline" size="sm" leftIcon={<Play className="w-3.5 h-3.5" />} onClick={() => setPreviewOpen(true)}>
                    Free Preview
                  </Button>
                )}
              </div>

              <div className="space-y-2.5">
                {course.modules.map((mod, idx) => {
                  const open = Boolean(expandedModules[mod.id]);
                  return (
                    <div key={mod.id} className="rounded-xl border border-[var(--border)] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedModules((prev) => ({ ...prev, [mod.id]: !open }))}
                        className="w-full px-4 py-3 bg-[var(--elevated)]/60 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[var(--text)]">
                            Module {idx + 1}: {mod.title}
                          </div>
                          <div className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                            {mod.lessons.length} lessons · {mod.duration}
                          </div>
                        </div>
                        {open ? <ChevronDown className="w-4 h-4 text-[var(--muted)]" /> : <ChevronRight className="w-4 h-4 text-[var(--muted)]" />}
                      </button>

                      {open && (
                        <div className="divide-y divide-[var(--border-soft)]">
                          {mod.lessons.map((les, lIdx) => (
                            <div key={les.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="font-mono text-[var(--muted)] tabular-nums">{lIdx + 1}.</span>
                                <span className="font-medium text-[var(--text)] truncate">{les.title}</span>
                                {idx === 0 && lIdx === 0 && (
                                  <button
                                    type="button"
                                    onClick={() => setPreviewOpen(true)}
                                    className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--primary)] font-semibold cursor-pointer"
                                  >
                                    Preview
                                  </button>
                                )}
                              </div>
                              <span className="text-[var(--muted)] tabular-nums shrink-0">{les.duration}</span>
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
            <section className="astra-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text)]">Student Reviews</h2>
                <span className="text-xs font-semibold text-[var(--muted)] tabular-nums">
                  {course.rating} / 5.0 ({course.reviewsCount.toLocaleString()})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SAMPLE_REVIEWS.map((r) => (
                  <div key={r.name} className="p-4 rounded-xl bg-[var(--elevated)] border border-[var(--border)] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--text)]">{r.name}</span>
                      <span className="text-[var(--warning)] font-bold">{"★".repeat(r.rating)}</span>
                    </div>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">{r.text}</p>
                    <div className="text-[11px] text-[var(--muted)]">{r.role}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* FAQ */}
            <section className="astra-card p-6 space-y-3">
              <h2 className="text-base font-bold text-[var(--text)]">Frequently Asked Questions</h2>
              <div className="space-y-2">
                {COURSE_FAQS.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className="rounded-xl border border-[var(--border)] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : i)}
                        className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-semibold text-[var(--text)] cursor-pointer"
                      >
                        <span>{f.q}</span>
                        {open ? <ChevronDown className="w-4 h-4 text-[var(--muted)]" /> : <ChevronRight className="w-4 h-4 text-[var(--muted)]" />}
                      </button>
                      {open && <p className="px-4 pb-3 text-xs text-[var(--muted)] leading-relaxed">{f.a}</p>}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Sticky Enroll / Price Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20">
            <div className="astra-card p-5 space-y-4">
              <div className="aspect-video rounded-xl overflow-hidden bg-[var(--elevated)] relative">
                <img
                  src={course.thumbnailUrl || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                {firstLesson && (
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="absolute bottom-2.5 left-2.5 px-3 py-1.5 rounded-lg bg-slate-950/80 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-950 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Free Preview
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-[var(--text)] tabular-nums">
                  {course.price === 0 ? "Free" : `$${course.price}`}
                </span>
                <Badge variant="success">Certificate Included</Badge>
              </div>

              {user?.enterpriseOwnerId ? (
                enrolled ? (
                  <Link to={`/learn/${course.id}`} className="block">
                    <Button size="lg" className="w-full">Continue</Button>
                  </Link>
                ) : (
                  <div className="p-3 rounded-xl bg-[var(--warning)]/10 border border-[var(--warning)]/30 text-xs text-[var(--text)] font-medium text-center">
                    Only your Enterprise manager can assign this course.
                  </div>
                )
              ) : (
                <Button size="lg" className="w-full" onClick={handleEnroll}>
                  {enrolled ? "Continue" : isLoggedIn ? "Enroll Now" : "Sign In to Enroll"}
                </Button>
              )}

              <ul className="space-y-2 pt-2 border-t border-[var(--border)] text-xs text-[var(--muted)]">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[var(--success)]" /> {totalLessons} interactive lessons</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[var(--success)]" /> {course.duration} on-demand content</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[var(--success)]" /> Verified LinkedIn badge</li>
              </ul>
            </div>
          </aside>
        </div>

        {/* Related Courses */}
        {related.length > 0 && (
          <section className="mt-10 space-y-4">
            <h2 className="text-lg font-bold text-[var(--text)]">Related Courses</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((rc) => (
                <Link
                  key={rc.id}
                  to={`/courses/${rc.id}`}
                  className="astra-card p-4 hover:border-[var(--primary)] transition-colors space-y-1.5"
                >
                  <div className="text-xs font-semibold text-[var(--primary)]">{rc.categoryLabel}</div>
                  <h3 className="text-sm font-bold text-[var(--text)] line-clamp-1">{rc.title}</h3>
                  <p className="text-xs text-[var(--muted)] line-clamp-2">{rc.tagline}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Modal
        open={previewOpen}
        title={firstLesson ? `Preview: ${firstLesson.title}` : "Course Preview"}
        description={`${course.title} · Module 1`}
        onClose={() => setPreviewOpen(false)}
      >
        <div className="space-y-3 text-sm text-[var(--text)]">
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            {firstLesson?.summary || firstLesson?.notes || course.description || "Preview the first lesson structure, code examples, and learning objectives."}
          </p>
          {firstLesson?.codeSnippet && (
            <pre className="p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] text-xs font-mono overflow-x-auto">
              {firstLesson.codeSnippet}
            </pre>
          )}
          <div className="flex justify-end pt-2">
            <Button size="sm" onClick={() => { setPreviewOpen(false); handleEnroll(); }}>
              {enrolled ? "Continue Course" : "Enroll to Unlock Full Course"}
            </Button>
          </div>
        </div>
      </Modal>

      <SiteFooter />
    </div>
  );
}
