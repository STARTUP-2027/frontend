"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../../src/app/context/AuthContext";
import { useCourses } from "../../../src/app/context/CourseContext";
import { useTheme } from "../../../src/app/theme";
import { astraApi } from "../../../src/lib/api";
import { SiteNav, SiteFooter } from "../../../src/App";
import RouteGuard from "../../../src/components/RouteGuard";

export default function EnterpriseAssignCoursesPage() {
  const { dark } = useTheme();
  const { user } = useAuth();
  const { courses, enrolledCourseIds } = useCourses();
  const [members, setMembers] = useState<any[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string>("");
  const [assignedIds, setAssignedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const ownerEnrolledCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));

  const loadMembers = () => {
    if (user?.subscriptionTier === "enterprise" && !user?.enterpriseOwnerId) {
      astraApi
        .getEnterpriseTeam()
        .then((res) => {
          if (res?.success) {
            setMembers(res.members);
            const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
            const initialId = params?.get("member") || res.members[0]?.id || "";
            if (initialId) {
              setSelectedMemberId(initialId);
              const found = res.members.find((m) => m.id === initialId);
              setAssignedIds(found?.assignedCourseIds || []);
            }
          }
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    loadMembers();
  }, [user?.id, user?.subscriptionTier, user?.enterpriseOwnerId]);

  const handleSelectMember = (m: any) => {
    setSelectedMemberId(m.id);
    setAssignedIds(Array.isArray(m.assignedCourseIds) ? m.assignedCourseIds : []);
    setMessage("");
  };

  const toggleCourse = (courseId: string) => {
    setAssignedIds((prev) => (prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]));
  };

  const handleSave = async () => {
    if (!selectedMemberId) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await astraApi.assignEnterpriseCourses({ memberId: selectedMemberId, courseIds: assignedIds });
      setMessage(res.message);
      setMembers((prev) =>
        prev.map((m) => (m.id === selectedMemberId ? { ...m, assignedCourseIds: res.assignedCourseIds } : m))
      );
    } catch (err: any) {
      setMessage(err?.message || "Failed to save course assignments.");
    } finally {
      setSaving(false);
    }
  };

  const selectedMember = members.find((m) => m.id === selectedMemberId);

  return (
    <RouteGuard requireEnterpriseHolder>
    <div className={`subpage app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]`}>
      <SiteNav />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">🎯 Assign Courses to Students</h1>
            <p className="text-xs text-[var(--muted)] mt-1">
              Select any student under your Enterprise subscription and choose exactly which of your enrolled courses they can study.
            </p>
          </div>
          <Link to="/courses" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
            + Enroll in More Courses
          </Link>
        </div>

        {message && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-500">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Students List */}
          <div className="lg:col-span-4 rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-4 space-y-2 h-fit">
            <h2 className="text-xs font-black uppercase tracking-wider text-[var(--muted)] px-2 pb-1">
              Students ({members.length})
            </h2>
            {members.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--muted)] space-y-2">
                <p>No students under your subscription yet.</p>
                <Link to="/enterprise/team" className="text-blue-500 font-bold hover:underline">
                  Create Students →
                </Link>
              </div>
            ) : (
              members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMember(m)}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    selectedMemberId === m.id
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-[var(--border)] bg-[var(--surface-soft)]/50 hover:border-blue-400"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{m.name}</div>
                    <div className="text-[11px] text-[var(--muted)] truncate">{m.email}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600/15 text-blue-500 shrink-0">
                    {m.assignedCourseIds?.length || 0}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Right: Course Checkboxes for Selected Student */}
          <div className="lg:col-span-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 space-y-5">
            {!selectedMember ? (
              <div className="py-12 text-center text-xs text-[var(--muted)]">
                Select a student on the left to assign courses.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <h2 className="text-base font-black">Assigning Courses to {selectedMember.name}</h2>
                    <p className="text-xs text-[var(--muted)]">
                      {assignedIds.length} of {ownerEnrolledCourses.length} enrolled courses selected
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAssignedIds([])}
                      className="px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-semibold cursor-pointer"
                    >
                      Clear All (0)
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSave}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      {saving ? "Saving..." : `Save Assignments (${assignedIds.length})`}
                    </button>
                  </div>
                </div>

                {ownerEnrolledCourses.length === 0 ? (
                  <div className="p-8 rounded-2xl border border-dashed border-[var(--border)] text-center text-xs text-[var(--muted)] space-y-2">
                    <p>You have not enrolled in any courses yet.</p>
                    <Link to="/courses" className="text-blue-500 font-bold hover:underline">
                      Enroll in courses from the Catalog first →
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ownerEnrolledCourses.map((c) => {
                      const checked = assignedIds.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                            checked
                              ? "border-emerald-500 bg-emerald-500/10"
                              : "border-[var(--border)] bg-[var(--surface-soft)]/50"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCourse(c.id)}
                            className="mt-1 accent-emerald-500"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold line-clamp-1">{c.title}</div>
                            <div className="text-[11px] text-[var(--muted)] mt-0.5">
                              {c.categoryLabel} • {c.duration}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
    </RouteGuard>
  );
}
