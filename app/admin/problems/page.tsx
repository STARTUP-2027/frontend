"use client";

import { useState } from "react";
import { Link } from "react-router";
import { Edit3, Plus, Search } from "lucide-react";
import { StitchAdminShell } from "../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../src/components/RouteGuard";

const PROBLEMS = [
  { id: "two-sum", title: "Two Sum", topic: "Arrays & Hashing", difficulty: "Easy", acceptance: "53.2%", status: "Published" },
  { id: "valid-parentheses", title: "Valid Parentheses", topic: "Stack", difficulty: "Easy", acceptance: "41.8%", status: "Published" },
  { id: "longest-substring", title: "Longest Substring Without Repeating Characters", topic: "Sliding Window", difficulty: "Medium", acceptance: "35.6%", status: "Published" },
  { id: "lru-cache", title: "LRU Cache", topic: "Design", difficulty: "Medium", acceptance: "43.1%", status: "Published" },
  { id: "merge-k-sorted", title: "Merge k Sorted Lists", topic: "Heap", difficulty: "Hard", acceptance: "54.4%", status: "Draft" },
];

export default function AdminProblemsPage() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("all");

  const filtered = PROBLEMS.filter((p) => {
    const matchSearch =
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.topic.toLowerCase().includes(search.toLowerCase());
    const matchDiff =
      difficulty === "all" || p.difficulty.toLowerCase() === difficulty;
    return matchSearch && matchDiff;
  });

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title="All Problems"
        subtitle="Manage the DSA practice problem bank, difficulty tags, and publish status."
        action={
          <Link to="/admin/problems/new" className="stitch-btn-primary text-xs py-2 px-3.5">
            <Plus className="w-3.5 h-3.5" /> New Problem
          </Link>
        }
      >
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--st-on-surface-variant)]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problems by title or topic..."
                className="stitch-input pl-10"
              />
            </div>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="stitch-input sm:w-44"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="stitch-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--st-outline-variant)] bg-[var(--st-surface-container)] text-[var(--st-on-surface-variant)]">
                    <th className="py-3.5 px-5 font-medium">Title</th>
                    <th className="py-3.5 px-5 font-medium">Topic</th>
                    <th className="py-3.5 px-5 font-medium">Difficulty</th>
                    <th className="py-3.5 px-5 font-medium">Acceptance</th>
                    <th className="py-3.5 px-5 font-medium">Status</th>
                    <th className="py-3.5 px-5 font-medium text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--st-outline-variant)]">
                  {filtered.map((prob) => (
                    <tr key={prob.id} className="hover:bg-[var(--st-surface-container)]/40">
                      <td className="py-3.5 px-5 font-semibold text-[var(--st-on-surface)]">
                        {prob.title}
                      </td>
                      <td className="py-3.5 px-5 text-[var(--st-on-surface-variant)]">
                        {prob.topic}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`stitch-badge text-[10px] ${
                            prob.difficulty === "Easy"
                              ? "stitch-badge-easy"
                              : prob.difficulty === "Medium"
                              ? "stitch-badge-medium"
                              : "stitch-badge-hard"
                          }`}
                        >
                          {prob.difficulty}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-[var(--st-on-surface)]">
                        {prob.acceptance}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`stitch-badge text-[10px] ${
                            prob.status === "Published"
                              ? "stitch-badge-primary"
                              : "stitch-badge-neutral"
                          }`}
                        >
                          {prob.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link
                          to={`/admin/problems/${prob.id}`}
                          className="stitch-btn-secondary text-[11px] py-1 px-2.5"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </StitchAdminShell>
    </RouteGuard>
  );
}
