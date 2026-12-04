"use client";

import { useState } from "react";
import { Link } from "react-router";
import { BookOpen, GripVertical, ListOrdered, Pencil, Trash2 } from "lucide-react";
import { useCourses } from "../../../src/app/context/CourseContext";
import { astraApi } from "../../../src/lib/api";
import AdminCourseStudio from "../../../src/app/admin/AdminCourseStudio";
import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import { Badge, Button, EmptyState, Input, Modal, PageHeader, useToast } from "../../../src/components/ui";

export default function AdminCoursesPage() {
  const { courses, deleteCourse } = useCourses();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [studioOpen, setStudioOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [orderingCourseId, setOrderingCourseId] = useState<string | null>(null);
  const [draftModules, setDraftModules] = useState<Array<{ id: string; title: string; lessons: Array<{ id: string; title: string }> }>>([]);
  const [draggedModIdx, setDraggedModIdx] = useState<number | null>(null);
  const [publishedMap, setPublishedMap] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor.name.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase())
  );

  if (orderingCourseId) {
    const orderingCourse = courses.find((c) => c.id === orderingCourseId);
    return (
      <RouteGuard allowedRoles={["admin"]}>
        <AppShell>
          <PageHeader
            title={`Reorder Modules: ${orderingCourse?.title || ""}`}
            description="Drag and drop modules to change their curriculum order, then save to PostgreSQL."
            action={
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={async () => {
                    try {
                      await astraApi.reorderLmsCourse(
                        orderingCourseId,
                        draftModules.map((m) => ({ id: m.id, lessonIds: m.lessons.map((l) => l.id) }))
                      );
                      toast("Curriculum order saved.", "success");
                      setOrderingCourseId(null);
                    } catch {
                      toast("Failed to save order.", "error");
                    }
                  }}
                >
                  Save Order
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setOrderingCourseId(null)}>
                  Cancel
                </Button>
              </div>
            }
          />
          <div className="space-y-3">
            {draftModules.map((m, idx) => (
              <div
                key={m.id}
                draggable
                onDragStart={() => setDraggedModIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedModIdx === null || draggedModIdx === idx) return;
                  const next = [...draftModules];
                  const [moved] = next.splice(draggedModIdx, 1);
                  next.splice(idx, 0, moved);
                  setDraftModules(next);
                  setDraggedModIdx(null);
                }}
                className="astra-card p-4 flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="w-4 h-4 text-[var(--muted)]" />
                  <div>
                    <div className="text-sm font-bold text-[var(--text)]">
                      {idx + 1}. {m.title}
                    </div>
                    <div className="text-xs text-[var(--muted)]">{m.lessons.length} lessons</div>
                  </div>
                </div>
                <Badge variant="neutral">Drag to reorder</Badge>
              </div>
            ))}
          </div>
        </AppShell>
      </RouteGuard>
    );
  }

  if (studioOpen) {
    return (
      <RouteGuard allowedRoles={["admin"]}>
        <AppShell>
          <PageHeader
            title={editingCourseId ? `Edit Course #${editingCourseId}` : "New Course"}
            description="Author multi-modal modules, lessons, code labs, and assessments."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStudioOpen(false);
                  setEditingCourseId(null);
                }}
              >
                ← Back to Courses
              </Button>
            }
          />
          <AdminCourseStudio
            key={editingCourseId || "new"}
            initialCourseId={editingCourseId}
            onSaved={() => {
              setStudioOpen(false);
              setEditingCourseId(null);
              toast("Course saved to catalog.", "success");
            }}
            onCancel={() => {
              setStudioOpen(false);
              setEditingCourseId(null);
            }}
            onManageCourses={() => {
              setStudioOpen(false);
              setEditingCourseId(null);
            }}
            onStudentPreview={() => {}}
          />
        </AppShell>
      </RouteGuard>
    );
  }

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title={`Courses (${courses.length})`}
          description="Create, edit, preview, and manage all courses in the catalog."
          action={
            <Button
              size="sm"
              onClick={() => {
                setEditingCourseId(null);
                setStudioOpen(true);
              }}
            >
              + New Course
            </Button>
          }
        />

        <div className="max-w-sm">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title, instructor, or category..."
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-5 h-5" />}
            title="No courses match your search"
            description="Try a different keyword or author a new course."
            action={
              <Button
                size="sm"
                onClick={() => {
                  setEditingCourseId(null);
                  setStudioOpen(true);
                }}
              >
                + New Course
              </Button>
            }
          />
        ) : (
          <div className="astra-card divide-y divide-[var(--border-soft)]">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--elevated)]/40 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0 bg-cover bg-center"
                    style={{
                      background: c.thumbnailUrl
                        ? `url(${c.thumbnailUrl}) center/cover`
                        : c.bannerGradient || "linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)",
                    }}
                  >
                    {!c.thumbnailUrl && c.category.toUpperCase().slice(0, 3)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[var(--text)] truncate">{c.title}</h3>
                      {c.featured && <Badge variant="warning">Featured</Badge>}
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                      {c.instructor.name} · {c.modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons · {c.studentsCount.toLocaleString()} students · {c.categoryLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      const nextPub = !(publishedMap[c.id] ?? true);
                      setPublishedMap((p) => ({ ...p, [c.id]: nextPub }));
                      await astraApi.setLmsCourseStatus(c.id, nextPub).catch(() => {});
                      toast(nextPub ? "Course published." : "Course set to draft.", "info");
                    }}
                  >
                    {(publishedMap[c.id] ?? true) ? "Published" : "Draft"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<ListOrdered className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setOrderingCourseId(c.id);
                      setDraftModules(
                        c.modules.map((m) => ({
                          id: m.id,
                          title: m.title,
                          lessons: m.lessons.map((l) => ({ id: l.id, title: l.title })),
                        }))
                      );
                    }}
                  >
                    Reorder
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Pencil className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setEditingCourseId(c.id);
                      setStudioOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Link to={`/learn/${c.id}`}>
                    <Button variant="secondary" size="sm">Preview as Student</Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    aria-label={`Delete ${c.title}`}
                    onClick={() => setConfirmDeleteId(c.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal
          open={Boolean(confirmDeleteId)}
          title="Delete course?"
          description="This permanently removes the course from the catalog."
          confirmLabel="Delete"
          danger
          onClose={() => setConfirmDeleteId(null)}
          onConfirm={() => {
            if (confirmDeleteId) {
              deleteCourse(confirmDeleteId);
              toast("Course deleted.", "info");
            }
            setConfirmDeleteId(null);
          }}
        />
      </AppShell>
    </RouteGuard>
  );
}
