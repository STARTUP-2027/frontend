"use client";

import { useState } from "react";
import { useTheme } from "../../src/app/theme";
import { SiteNav, SiteFooter } from "../../src/App";

const PRESETS: Record<string, { label: string; lang: string; code: string; hint: string }> = {
  sliding_window: {
    label: "DSA: Sliding Window Max Sum",
    lang: "javascript",
    hint: "Computes maximum contiguous subarray sum of size k in O(N) time.",
    code: `function maxSubarraySum(nums, k) {
  let windowSum = 0;
  let maxSum = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    windowSum += nums[i];
    if (i >= k - 1) {
      maxSum = Math.max(maxSum, windowSum);
      windowSum -= nums[i - (k - 1)];
    }
  }
  return maxSum;
}

console.log("Max Sum (k=3):", maxSubarraySum([2, 1, 5, 1, 3, 2], 3));`,
  },
  consistent_hash: {
    label: "System Design: Hash Ring Lookup",
    lang: "javascript",
    hint: "Simulates mapping a request key to the nearest clockwise node.",
    code: `const ring = [120, 340, 680, 910];
function routeKey(hashVal) {
  for (const node of ring) {
    if (hashVal <= node) return "Node@" + node;
  }
  return "Node@" + ring[0] + " (wrap-around)";
}

console.log("Key 250 ->", routeKey(250));
console.log("Key 950 ->", routeKey(950));`,
  },
  rrf_fusion: {
    label: "AI: Reciprocal Rank Fusion (RAG)",
    lang: "javascript",
    hint: "Combines dense vector & sparse BM25 rankings via RRF.",
    code: `function rrfFuse(denseIds, bm25Ids, k = 60) {
  const scores = {};
  denseIds.forEach((id, i) => (scores[id] = (scores[id] || 0) + 1 / (k + i + 1)));
  bm25Ids.forEach((id, i) => (scores[id] = (scores[id] || 0) + 1 / (k + i + 1)));
  return Object.entries(scores).sort((a, b) => b[1] - a[1]);
}

console.log(rrfFuse(["docA", "docB"], ["docB", "docC"]));`,
  },
};

export default function CodingPlaygroundPage() {
  const { dark } = useTheme();
  const [presetKey, setPresetKey] = useState<string>("sliding_window");
  const [code, setCode] = useState<string>(PRESETS.sliding_window.code);
  const [output, setOutput] = useState<string>("Click 'Run Code ▶' to execute in the browser sandbox.");

  const handleSelectPreset = (key: string) => {
    setPresetKey(key);
    setCode(PRESETS[key].code);
    setOutput("Ready to run.");
  };

  const handleRun = () => {
    const logs: string[] = [];
    const customConsole = {
      log: (...args: any[]) => {
        logs.push(
          args
            .map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a)))
            .join(" ")
        );
      },
    };
    try {
      const fn = new Function("console", code);
      fn(customConsole);
      setOutput(logs.length > 0 ? logs.join("\n") : "Executed with no console output.");
    } catch (err: any) {
      setOutput(`Runtime Error: ${err?.message || String(err)}`);
    }
  };

  return (
    <div className={`subpage app ${dark ? "dark" : ""} min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]`}>
      <SiteNav />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6">
        <div className="p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">⚡ Interactive Coding Playground</h1>
            <p className="text-xs text-[var(--muted)] mt-1">
              Experiment with DSA algorithms, System Design simulations, and AI RAG logic directly in your browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(PRESETS).map(([k, p]) => (
              <button
                key={k}
                type="button"
                onClick={() => handleSelectPreset(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  presetKey === k
                    ? "bg-[#2863F2] text-white"
                    : "bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Code Editor */}
          <div className="lg:col-span-7 rounded-2xl border border-[#1E2C46] bg-[#080D19] overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 bg-[#111A2B] border-b border-[#1E2C46] flex items-center justify-between text-xs text-slate-300">
              <span className="font-mono font-bold">sandbox.js (JavaScript)</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCode(PRESETS[presetKey].code)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  className="px-3.5 py-1 rounded-lg bg-[#21C99A] text-slate-950 font-extrabold text-[11px] cursor-pointer"
                >
                  Run Code ▶
                </button>
              </div>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={16}
              spellCheck={false}
              className="w-full p-4 bg-[#080D19] text-emerald-300 font-mono text-xs leading-relaxed outline-none resize-none"
            />
          </div>

          {/* Output & Notes */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-[#1E2C46] bg-[#080D19] overflow-hidden">
              <div className="px-4 py-2.5 bg-[#111A2B] border-b border-[#1E2C46] text-xs font-mono font-bold text-slate-300">
                Console Output
              </div>
              <pre className="p-4 text-xs font-mono text-[#F5F7FC] whitespace-pre-wrap min-h-[220px]">
                {output}
              </pre>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-xs space-y-1">
              <div className="font-bold text-[#2863F2]">Challenge Hint</div>
              <p className="text-[var(--muted)]">{PRESETS[presetKey].hint}</p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
