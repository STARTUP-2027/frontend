"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Link } from "react-router";
import { ArrowLeft, Save } from "lucide-react";
import { StitchAdminShell } from "../../../../src/components/stitch/StitchAdminShell";
import RouteGuard from "../../../../src/components/RouteGuard";
import { useToast } from "../../../../src/components/ui";

export default function AdminProblemEditorPage() {
  const params = useParams();
  const id = String(params?.id || "new");
  const isNew = id === "new";
  const { toast } = useToast();

  const [title, setTitle] = useState(isNew ? "" : "Two Sum");
  const [difficulty, setDifficulty] = useState("Easy");
  const [topic, setTopic] = useState("Arrays & Hashing");
  const [statement, setStatement] = useState(
    isNew
      ? ""
      : "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target."
  );
  const [constraints, setConstraints] = useState(
    isNew ? "" : "2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9"
  );
  const [starterCode, setStarterCode] = useState(
    "function twoSum(nums: number[], target: number): number[] {\n  // Write your solution here\n}"
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast("Problem saved to draft bank.", "success");
  };

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <StitchAdminShell
        title={isNew ? "New Problem" : `Edit: ${title || id}`}
        subtitle="Configure problem statement, constraints, difficulty, and starter code."
        action={
          <Link to="/admin/problems" className="stitch-btn-secondary text-xs py-2 px-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="stitch-card p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Reverse Linked List"
                  className="stitch-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">
                  Problem Statement (Markdown)
                </label>
                <textarea
                  rows={6}
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  className="stitch-input stitch-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Constraints</label>
                <textarea
                  rows={3}
                  value={constraints}
                  onChange={(e) => setConstraints(e.target.value)}
                  className="stitch-input stitch-mono text-xs"
                />
              </div>
            </div>

            <div className="stitch-card p-6 space-y-3">
              <label className="text-xs font-medium text-[var(--st-on-surface)]">
                Starter Code (TypeScript)
              </label>
              <textarea
                rows={7}
                value={starterCode}
                onChange={(e) => setStarterCode(e.target.value)}
                className="stitch-input stitch-mono text-xs"
              />
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="stitch-card p-5 space-y-4">
              <h2 className="text-sm font-semibold text-[var(--st-on-surface)]">Metadata</h2>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="stitch-input"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--st-on-surface)]">Topic Tag</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="stitch-input"
                />
              </div>
              <button type="submit" className="stitch-btn-primary w-full py-2.5 cursor-pointer">
                <Save className="w-4 h-4" />
                <span>Save Problem</span>
              </button>
            </div>
          </aside>
        </form>
      </StitchAdminShell>
    </RouteGuard>
  );
}
