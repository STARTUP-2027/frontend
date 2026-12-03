"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { astraApi } from "../../lib/api";

export type ContentBlockType =
  | "video"
  | "rich_text"
  | "image"
  | "diagram"
  | "code"
  | "callout"
  | "quiz"
  | "checklist"
  | "animation"
  | "resources";

export interface FlowchartNode {
  id: string;
  label: string;
  subtitle?: string;
  shape: "start" | "process" | "decision" | "database" | "io";
  x: number;
  y: number;
  color?: "emerald" | "blue" | "indigo" | "amber" | "rose" | "slate";
}

export interface FlowchartEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface InlineDownloadLink {
  id: string;
  label: string;
  url: string;
  size?: string;
  format?: string;
  position?: "top" | "middle" | "bottom";
}

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  title?: string;
  cardStyle?: "default" | "bordered" | "elevated" | "minimal" | "accent";
  videoUrl?: string;
  videoDuration?: string;
  videoProvider?: "youtube" | "vimeo" | "mp4" | "stream";
  videoWidthPct?: number;
  timestamps?: Array<{ time: string; label: string; seconds?: number }>;
  transcript?: string;
  content?: string;
  textAlign?: "left" | "center" | "right" | "justify";
  textLayout?: "single" | "two_column" | "split_left" | "split_right";
  fontSize?: "sm" | "base" | "lg";
  sidePanelTitle?: string;
  sidePanelBody?: string;
  inlineDownloads?: InlineDownloadLink[];
  imageUrl?: string;
  imageCaption?: string;
  imageLayout?: "full" | "contained" | "side";
  imageWidthPct?: number;
  imageMaxHeightPx?: number;
  imageAlign?: "left" | "center" | "right";
  imageFit?: "cover" | "contain";
  imageRounded?: "none" | "lg" | "2xl";
  diagramMode?: "visual" | "mermaid";
  diagramType?: "flowchart" | "architecture" | "sequence" | "state" | "pipeline";
  diagramCode?: string;
  flowchartNodes?: FlowchartNode[];
  flowchartEdges?: FlowchartEdge[];
  codeLanguage?: string;
  codeSnippet?: string;
  codeOutput?: string;
  calloutTone?: "tip" | "warning" | "info" | "success" | "protip";
  calloutMessage?: string;
  quizQuestion?: string;
  quizOptions?: string[];
  quizCorrectIndex?: number;
  quizExplanation?: string;
  quizPoints?: number;
  quizHint?: string;
  checklistItems?: Array<{ id: string; text: string; done?: boolean }>;
  embedUrl?: string;
  animationType?: "lottie" | "codepen" | "figma" | "interactive";
  resourceFiles?: Array<{ name: string; url: string; size: string; type: string }>;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points?: number;
}

export interface CourseResource {
  id: string;
  name: string;
  type: "pdf" | "code" | "cheat-sheet" | "doc" | "diagram";
  url?: string;
  size?: string;
  description?: string;
}

export interface ChapterTimestamp {
  time: string;
  seconds: number;
  label: string;
}

export interface HierarchyItem {
  id: string;
  title: string;
  type: "module" | "submodule" | "lesson" | "video" | "reading" | "lab" | "quiz" | "exercise";
  duration?: string;
  summary?: string;
  notes?: string;
  videoUrl?: string;
  transcript?: string;
  timestamps?: ChapterTimestamp[];
  codeSnippet?: string;
  labObjective?: string;
  expectedOutput?: string;
  quizzes?: QuizQuestion[];
  resources?: CourseResource[];
  flashcards?: Array<{ front: string; back: string }>;
  blocks?: ContentBlock[];
  children?: HierarchyItem[];
  isFreePreview?: boolean;
  isLocked?: boolean;
  requiredTier?: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  type: "video" | "code" | "quiz" | "reading" | "lab";
  isFreePreview?: boolean;
  isLocked?: boolean;
  requiredTier?: string;
  videoUrl?: string;
  transcript?: string;
  timestamps?: ChapterTimestamp[];
  summary: string;
  notes: string;
  codeSnippet?: string;
  labObjective?: string;
  expectedOutput?: string;
  blocks?: ContentBlock[];
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  quizzes?: QuizQuestion[];
  resources?: CourseResource[];
  flashcards?: Array<{ front: string; back: string }>;
  children?: HierarchyItem[];
}

export interface Module {
  id: string;
  title: string;
  duration: string;
  isFreePreview?: boolean;
  isLocked?: boolean;
  requiredTier?: string;
  lessons: Lesson[];
  submodules?: HierarchyItem[];
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: "ai" | "fullstack" | "security" | "devops" | "design";
  categoryLabel: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  duration: string;
  lessonsCount: number;
  studentsCount: number;
  rating: number;
  reviewsCount: number;
  price: number;
  requiredTier?: string;
  featured?: boolean;
  bestseller?: boolean;
  bannerGradient: string;
  thumbnailUrl?: string;
  instructor: {
    name: string;
    role: string;
    avatar: string;
    company: string;
  };
  skills: string[];
  modules: Module[];
}

export interface Certificate {
  id: string;
  courseId: string;
  courseTitle: string;
  studentName: string;
  issueDate: string;
  credentialId: string;
  skills?: string[];
  instructorName?: string;
}

export interface BookmarkNote {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  snippet?: string;
  noteText: string;
  language?: string;
  folder?: string;
  tags?: string[];
  createdAt: string;
}

export interface Flashcard {
  id: string;
  courseId?: string;
  category: string;
  front: string;
  back: string;
  mastered?: boolean;
}

export interface CourseContextType {
  courses: Course[];
  isLoadingCourses: boolean;
  enrolledCourseIds: string[];
  completedLessonIds: string[];
  certificates: Certificate[];
  bookmarks: BookmarkNote[];
  flashcards: Flashcard[];
  getCourseById: (idOrSlug: string) => Course | undefined;
  loadCourseOutline: (idOrSlug: string) => Promise<Course | undefined>;
  refreshCourses: () => Promise<void>;
  enrollInCourse: (courseId: string) => void;
  unenrollFromCourse: (courseId: string) => void;
  isEnrolled: (courseId: string) => boolean;
  completeLesson: (courseId: string, lessonId: string) => void;
  isLessonCompleted: (lessonId: string) => boolean;
  getCourseProgress: (courseId: string) => { completed: number; total: number; percentage: number };
  createCourse: (course: Omit<Course, "id" | "studentsCount" | "rating" | "reviewsCount">) => Course;
  updateCourse: (courseId: string, updated: Partial<Course>) => void;
  deleteCourse: (courseId: string) => void;
  claimCertificate: (courseId: string) => Certificate;
  addBookmark: (bookmark: Omit<BookmarkNote, "id" | "createdAt">) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (lessonId: string) => boolean;
  toggleFlashcardMastered: (id: string) => void;
  addFlashcard: (card: Omit<Flashcard, "id">) => void;
}

const CourseContext = createContext<CourseContextType | null>(null);

function mapApiCourse(raw: any): Course {
  return {
    id: raw.id,
    slug: raw.slug || raw.id,
    title: raw.title,
    tagline: raw.tagline || "",
    description: raw.description || "",
    category: raw.category || "ai",
    categoryLabel: raw.categoryLabel || raw.category_label || "AI & Machine Learning",
    level: raw.level || "Intermediate",
    duration: raw.duration || "10 Hours",
    lessonsCount: Number(raw.lessonsCount ?? raw.lessons_count ?? 0),
    studentsCount: Number(raw.studentsCount ?? raw.students_count ?? 0),
    rating: Number(raw.rating ?? 5.0),
    reviewsCount: Number(raw.reviewsCount ?? raw.reviews_count ?? 0),
    price: Number(raw.price ?? 0),
    requiredTier: raw.requiredTier || raw.required_tier || "free",
    featured: Boolean(raw.featured),
    bestseller: Boolean(raw.bestseller),
    bannerGradient: raw.bannerGradient || raw.banner_gradient || "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
    thumbnailUrl: raw.thumbnailUrl || raw.thumbnail_url || undefined,
    instructor: raw.instructor || { name: "Astra Faculty", role: "Lead Architect", avatar: "AF", company: "Astra Academy" },
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    modules: Array.isArray(raw.modules) ? raw.modules : [],
  };
}

function mapApiNote(raw: any): BookmarkNote {
  return {
    id: raw.id,
    courseId: raw.course_id || raw.courseId || "",
    courseTitle: raw.course_title || raw.courseTitle || "General",
    lessonId: raw.lesson_id || raw.lessonId || "",
    lessonTitle: raw.lesson_title || raw.lessonTitle || "Note",
    snippet: raw.snippet || undefined,
    noteText: raw.note_text || raw.noteText || "",
    language: raw.language || "TypeScript",
    folder: raw.folder || "Architecture",
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    createdAt: raw.created_at
      ? new Date(raw.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : raw.createdAt || "Today",
  };
}

export function CourseProvider({ children }: { children: ReactNode }) {
  const { user, isLoggedIn, updateUserStats } = useAuth();

  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkNote[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  const refreshCourses = useCallback(async () => {
    try {
      const res = await astraApi.getCourses({ page: 1, limit: 50 });
      if (Array.isArray(res?.data)) {
        setCourses(res.data.map(mapApiCourse));
      }
    } catch (err) {
      console.error("Failed to load courses from PostgreSQL:", err);
    } finally {
      setIsLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    refreshCourses();
  }, [refreshCourses]);

  // Sync user-owned records from PostgreSQL when authenticated
  useEffect(() => {
    if (!isLoggedIn || !user) {
      setEnrolledCourseIds([]);
      setCompletedLessonIds([]);
      setCertificates([]);
      setBookmarks([]);
      setFlashcards([]);
      return;
    }

    setEnrolledCourseIds(user.enrolledCourseIds || []);
    setCompletedLessonIds(user.completedLessonIds || []);

    Promise.all([
      astraApi.getCertificates().catch(() => ({ data: [] })),
      astraApi.getNotes(1, 50).catch(() => ({ data: [] })),
      astraApi.getFlashcards().catch(() => ({ data: [] })),
    ]).then(([certRes, noteRes, fcRes]) => {
      setCertificates(
        (certRes?.data || []).map((c: any) => ({
          ...c,
          issueDate: c.issueDate
            ? new Date(c.issueDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
            : "",
        }))
      );
      setBookmarks((noteRes?.data || []).map(mapApiNote));
      setFlashcards(fcRes?.data || []);
    });
  }, [isLoggedIn, user]);

  const getCourseById = (idOrSlug: string) => {
    return courses.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
  };

  const loadCourseOutline = useCallback(async (idOrSlug: string): Promise<Course | undefined> => {
    try {
      const res = await astraApi.getCourseById(idOrSlug);
      if (res?.data) {
        const mapped = mapApiCourse(res.data);
        setCourses((prev) => {
          const exists = prev.some((c) => c.id === mapped.id);
          if (exists) {
            return prev.map((c) => (c.id === mapped.id ? mapped : c));
          }
          return [...prev, mapped];
        });
        return mapped;
      }
    } catch (err) {
      console.error("Failed to fetch course outline:", err);
    }
    return undefined;
  }, []);

  const enrollInCourse = (courseId: string) => {
    if (user?.enterpriseOwnerId) {
      if (typeof window !== "undefined") {
        window.alert(
          "Enterprise team members cannot enroll in courses on their own. Only your Enterprise subscription holder can enroll in courses."
        );
      }
      return;
    }
    if (!enrolledCourseIds.includes(courseId)) {
      if (isLoggedIn) {
        astraApi
          .enroll(courseId)
          .then(() => {
            setEnrolledCourseIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]));
            updateUserStats(50);
          })
          .catch((err: any) => {
            if (typeof window !== "undefined") {
              window.alert(err?.message || "Unable to enroll in this course with your current plan.");
            }
          });
      } else {
        setEnrolledCourseIds((prev) => [...prev, courseId]);
      }
    }
  };

  const unenrollFromCourse = (courseId: string) => {
    setEnrolledCourseIds((prev) => prev.filter((id) => id !== courseId));
    if (isLoggedIn) {
      astraApi.unenroll(courseId).catch(console.error);
    }
  };

  const isEnrolled = (courseId: string) => enrolledCourseIds.includes(courseId);

  const completeLesson = (courseId: string, lessonId: string) => {
    if (!completedLessonIds.includes(lessonId)) {
      const updated = [...completedLessonIds, lessonId];
      setCompletedLessonIds(updated);
      updateUserStats(100, lessonId);
      if (isLoggedIn) {
        astraApi.completeLesson(courseId, lessonId).catch(console.error);
      }

      const course = getCourseById(courseId);
      if (course && course.modules.length > 0) {
        const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
        const allDone = allLessonIds.length > 0 && allLessonIds.every((id) => id === lessonId || updated.includes(id));
        if (allDone) {
          claimCertificate(courseId);
        }
      }
    }
  };

  const isLessonCompleted = (lessonId: string) => completedLessonIds.includes(lessonId);

  const getCourseProgress = (courseId: string) => {
    const course = getCourseById(courseId);
    if (!course) return { completed: 0, total: 0, percentage: 0 };
    const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
    const total = allLessonIds.length || course.lessonsCount || 0;
    if (total === 0) return { completed: 0, total: 0, percentage: 0 };
    const completed = allLessonIds.filter((id) => completedLessonIds.includes(id)).length;
    const percentage = Math.round((completed / total) * 100);
    return { completed, total, percentage };
  };

  const createCourse = (newCourseData: Omit<Course, "id" | "studentsCount" | "rating" | "reviewsCount">): Course => {
    const newId = newCourseData.slug || "course-" + Date.now();
    const newCourse: Course = {
      ...newCourseData,
      id: newId,
      studentsCount: 1,
      rating: 5.0,
      reviewsCount: 1,
    };
    setCourses((prev) => [newCourse, ...prev]);
    astraApi.saveCourse(newCourse).catch(console.error);
    return newCourse;
  };

  const updateCourse = (courseId: string, updated: Partial<Course>) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id === courseId) {
          const next = { ...c, ...updated };
          astraApi.saveCourse(next).catch(console.error);
          return next;
        }
        return c;
      })
    );
  };

  const deleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    astraApi.deleteCourse(courseId).catch(console.error);
  };

  const claimCertificate = (courseId: string): Certificate => {
    const existing = certificates.find((cert) => cert.courseId === courseId);
    if (existing) return existing;

    const course = getCourseById(courseId);
    const optimistic: Certificate = {
      id: `cert-${Date.now()}`,
      courseId,
      courseTitle: course ? course.title : "Course Completion",
      studentName: user ? user.name : "Alex Morgan",
      issueDate: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      credentialId: `ASTRA-CERT-${Math.floor(1000 + Math.random() * 9000)}-2026`,
      skills: course ? course.skills : [],
      instructorName: course ? course.instructor.name : "Dr. Sarah Chen",
    };
    setCertificates((prev) => [optimistic, ...prev]);

    if (isLoggedIn) {
      astraApi
        .claimCertificate(courseId)
        .then((res) => {
          if (res?.data) {
            setCertificates((prev) => [
              {
                id: res.data.id,
                courseId: res.data.course_id || courseId,
                courseTitle: res.data.course_title || optimistic.courseTitle,
                studentName: res.data.student_name || optimistic.studentName,
                issueDate: new Date(res.data.issued_at || Date.now()).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }),
                credentialId: res.data.credential_id || optimistic.credentialId,
                skills: res.data.skills || optimistic.skills,
                instructorName: res.data.instructor_name || optimistic.instructorName,
              },
              ...prev.filter((p) => p.id !== optimistic.id),
            ]);
          }
        })
        .catch(console.error);
    }
    return optimistic;
  };

  const addBookmark = (bookmark: Omit<BookmarkNote, "id" | "createdAt">) => {
    const tempId = `bm-${Date.now()}`;
    const newBm: BookmarkNote = {
      ...bookmark,
      id: tempId,
      createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };
    setBookmarks((prev) => [newBm, ...prev]);

    if (isLoggedIn) {
      astraApi
        .createNote(bookmark)
        .then((res) => {
          if (res?.data) {
            setBookmarks((prev) => [mapApiNote(res.data), ...prev.filter((b) => b.id !== tempId)]);
          }
        })
        .catch(console.error);
    }
  };

  const removeBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    if (isLoggedIn) {
      astraApi.deleteNote(id).catch(console.error);
    }
  };

  const isBookmarked = (lessonId: string) => bookmarks.some((b) => b.lessonId === lessonId);

  const toggleFlashcardMastered = (id: string) => {
    setFlashcards((prev) =>
      prev.map((fc) => (fc.id === id ? { ...fc, mastered: !fc.mastered } : fc))
    );
    if (isLoggedIn) {
      astraApi.toggleFlashcardMastered(id).catch(console.error);
    }
  };

  const addFlashcard = (card: Omit<Flashcard, "id">) => {
    const tempId = `fc-${Date.now()}`;
    const newFc: Flashcard = { ...card, id: tempId, mastered: false };
    setFlashcards((prev) => [newFc, ...prev]);
    if (isLoggedIn) {
      astraApi
        .createFlashcard(card)
        .then((res) => {
          if (res?.data) {
            setFlashcards((prev) => [res.data, ...prev.filter((f) => f.id !== tempId)]);
          }
        })
        .catch(console.error);
    }
  };

  return (
    <CourseContext.Provider
      value={{
        courses,
        isLoadingCourses,
        enrolledCourseIds,
        completedLessonIds,
        certificates,
        bookmarks,
        flashcards,
        getCourseById,
        loadCourseOutline,
        refreshCourses,
        enrollInCourse,
        unenrollFromCourse,
        isEnrolled,
        completeLesson,
        isLessonCompleted,
        getCourseProgress,
        createCourse,
        updateCourse,
        deleteCourse,
        claimCertificate,
        addBookmark,
        removeBookmark,
        isBookmarked,
        toggleFlashcardMastered,
        addFlashcard,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
}

export function useCourses() {
  const context = useContext(CourseContext);
  if (!context) {
    throw new Error("useCourses must be used within a CourseProvider");
  }
  return context;
}
