"use client";

import React, { useRef, useState } from "react";
import type { FlowchartNode, FlowchartEdge } from "../app/context/CourseContext";

interface VisualFlowchartBuilderProps {
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
  editable?: boolean;
  darkTheme?: boolean;
  onChange?: (nodes: FlowchartNode[], edges: FlowchartEdge[]) => void;
}

const COLOR_STYLES: Record<
  NonNullable<FlowchartNode["color"]>,
  { bg: string; border: string; text: string; badge: string }
> = {
  emerald: {
    bg: "bg-emerald-500/12",
    border: "border-emerald-500/60",
    text: "text-emerald-600 dark:text-emerald-300",
    badge: "bg-emerald-500 text-white",
  },
  blue: {
    bg: "bg-blue-500/12",
    border: "border-blue-500/60",
    text: "text-blue-600 dark:text-blue-300",
    badge: "bg-blue-500 text-white",
  },
  indigo: {
    bg: "bg-indigo-500/12",
    border: "border-indigo-500/60",
    text: "text-indigo-600 dark:text-indigo-300",
    badge: "bg-indigo-500 text-white",
  },
  amber: {
    bg: "bg-amber-500/12",
    border: "border-amber-500/60",
    text: "text-amber-600 dark:text-amber-300",
    badge: "bg-amber-500 text-white",
  },
  rose: {
    bg: "bg-rose-500/12",
    border: "border-rose-500/60",
    text: "text-rose-600 dark:text-rose-300",
    badge: "bg-rose-500 text-white",
  },
  slate: {
    bg: "bg-slate-500/12",
    border: "border-slate-500/50",
    text: "text-slate-700 dark:text-slate-200",
    badge: "bg-slate-600 text-white",
  },
};

export default function VisualFlowchartBuilder({
  nodes,
  edges,
  editable = false,
  darkTheme,
  onChange,
}: VisualFlowchartBuilderProps) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [edgeLabelInput, setEdgeLabelInput] = useState<string>("");
  const [zoomPct, setZoomPct] = useState<number>(100);

  const CANVAS_W = 720;
  const CANVAS_H = 380;
  const NODE_W = 152;
  const NODE_H = 56;

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  const handlePointerDown = (e: React.PointerEvent, node: FlowchartNode) => {
    if (!editable || !canvasRef.current) return;
    e.stopPropagation();

    // If user is in "Connect From" mode, create edge!
    if (connectFromId && connectFromId !== node.id) {
      const exists = edges.some((ed) => ed.from === connectFromId && ed.to === node.id);
      if (!exists && onChange) {
        onChange(nodes, [
          ...edges,
          {
            id: `edge-${Date.now()}`,
            from: connectFromId,
            to: node.id,
            label: edgeLabelInput.trim() || undefined,
          },
        ]);
      }
      setConnectFromId(null);
      setEdgeLabelInput("");
      return;
    }

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const pointerX = (e.clientX - rect.left) * scaleX;
    const pointerY = (e.clientY - rect.top) * scaleY;

    setSelectedNodeId(node.id);
    setDraggingId(node.id);
    setDragOffset({ x: pointerX - node.x, y: pointerY - node.y });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!editable || !draggingId || !canvasRef.current || !onChange) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const pointerX = (e.clientX - rect.left) * scaleX;
    const pointerY = (e.clientY - rect.top) * scaleY;

    const nx = Math.max(8, Math.min(CANVAS_W - NODE_W - 8, Math.round(pointerX - dragOffset.x)));
    const ny = Math.max(8, Math.min(CANVAS_H - NODE_H - 8, Math.round(pointerY - dragOffset.y)));

    onChange(
      nodes.map((n) => (n.id === draggingId ? { ...n, x: nx, y: ny } : n)),
      edges
    );
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const addNode = (shape: FlowchartNode["shape"]) => {
    if (!onChange) return;
    const idx = nodes.length;
    const newNode: FlowchartNode = {
      id: `node-${Date.now()}`,
      label:
        shape === "start"
          ? "Start / End"
          : shape === "decision"
          ? "Condition?"
          : shape === "database"
          ? "Database"
          : shape === "io"
          ? "Input / Output"
          : `Step ${idx + 1}`,
      subtitle: shape === "decision" ? "Branch" : undefined,
      shape,
      x: 36 + ((idx * 175) % (CANVAS_W - 180)),
      y: 36 + Math.floor((idx * 175) / (CANVAS_W - 180)) * 96,
      color:
        shape === "start"
          ? "emerald"
          : shape === "decision"
          ? "amber"
          : shape === "database"
          ? "indigo"
          : "blue",
    };
    onChange([...nodes, newNode], edges);
    setSelectedNodeId(newNode.id);
  };

  const updateSelectedNode = (patch: Partial<FlowchartNode>) => {
    if (!selectedNodeId || !onChange) return;
    onChange(
      nodes.map((n) => (n.id === selectedNodeId ? { ...n, ...patch } : n)),
      edges
    );
  };

  const deleteSelectedNode = () => {
    if (!selectedNodeId || !onChange) return;
    onChange(
      nodes.filter((n) => n.id !== selectedNodeId),
      edges.filter((e) => e.from !== selectedNodeId && e.to !== selectedNodeId)
    );
    setSelectedNodeId(null);
  };

  const deleteEdge = (edgeId: string) => {
    if (!onChange) return;
    onChange(
      nodes,
      edges.filter((e) => e.id !== edgeId)
    );
  };

  const surfaceCls =
    darkTheme === true
      ? "bg-[#0d1117] border-[#30363d] text-[#e6edf3]"
      : darkTheme === false
      ? "bg-slate-50 border-slate-200 text-slate-900"
      : "bg-slate-50 dark:bg-[#0d1117] border-slate-200 dark:border-[#30363d]";

  return (
    <div className="space-y-3">
      {/* Studio Toolbar (Editable Mode Only) */}
      {editable && (
        <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] mr-1">
                Add Node:
              </span>
              {(
                [
                  { shape: "start", label: "+ Start/End" },
                  { shape: "process", label: "+ Process" },
                  { shape: "decision", label: "+ Decision" },
                  { shape: "database", label: "+ Database" },
                  { shape: "io", label: "+ Input/Output" },
                ] as const
              ).map((item) => (
                <button
                  key={item.shape}
                  type="button"
                  onClick={() => addNode(item.shape)}
                  className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:border-emerald-500 text-[11px] font-semibold transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {selectedNode && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={edgeLabelInput}
                  onChange={(e) => setEdgeLabelInput(e.target.value)}
                  placeholder="Arrow label (opt.)"
                  className="w-28 px-2 py-1 text-[11px] rounded-lg border border-[var(--border)] bg-[var(--bg)] outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setConnectFromId(connectFromId === selectedNode.id ? null : selectedNode.id)
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    connectFromId === selectedNode.id
                      ? "bg-amber-500 text-white"
                      : "bg-emerald-600 text-white hover:bg-emerald-500"
                  }`}
                >
                  {connectFromId === selectedNode.id ? "Click Target Node..." : "Draw Arrow →"}
                </button>
                <button
                  type="button"
                  onClick={deleteSelectedNode}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 text-[11px] font-bold hover:bg-rose-500/25"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* Selected Node Inspector */}
          {selectedNode && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--border)]">
              <input
                type="text"
                value={selectedNode.label}
                onChange={(e) => updateSelectedNode({ label: e.target.value })}
                placeholder="Node Title"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--bg)] outline-none font-semibold"
              />
              <input
                type="text"
                value={selectedNode.subtitle || ""}
                onChange={(e) => updateSelectedNode({ subtitle: e.target.value })}
                placeholder="Subtitle (optional)"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--bg)] outline-none"
              />
              <select
                value={selectedNode.shape}
                onChange={(e) =>
                  updateSelectedNode({ shape: e.target.value as FlowchartNode["shape"] })
                }
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--bg)] outline-none"
              >
                <option value="start">Pill (Start / End)</option>
                <option value="process">Rectangle (Process)</option>
                <option value="decision">Diamond (Decision)</option>
                <option value="database">Cylinder (Database)</option>
                <option value="io">Card (Input / Output)</option>
              </select>
              <select
                value={selectedNode.color || "blue"}
                onChange={(e) =>
                  updateSelectedNode({ color: e.target.value as FlowchartNode["color"] })
                }
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--bg)] outline-none"
              >
                <option value="emerald">Emerald</option>
                <option value="blue">Blue</option>
                <option value="indigo">Indigo</option>
                <option value="amber">Amber</option>
                <option value="rose">Rose</option>
                <option value="slate">Slate</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Interactive / Read-Only Canvas with Zoom */}
      {editable && (
        <div className="flex items-center justify-end gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => setZoomPct((z) => Math.max(60, z - 10))}
            className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] font-bold"
          >
            −
          </button>
          <span className="font-mono font-bold px-1.5">{zoomPct}%</span>
          <button
            type="button"
            onClick={() => setZoomPct((z) => Math.min(150, z + 10))}
            className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] font-bold"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoomPct(100)}
            className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[10px]"
          >
            Reset
          </button>
        </div>
      )}
      <div className="overflow-auto rounded-2xl border border-inherit">
        <div
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onClick={() => {
            if (editable) {
              setSelectedNodeId(null);
              setConnectFromId(null);
            }
          }}
          className={`relative select-none origin-top-left transition-transform ${surfaceCls}`}
          style={{
            width: `${zoomPct}%`,
            minWidth: "600px",
            aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
            backgroundImage:
              "radial-gradient(circle, rgba(148,163,184,0.22) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          {/* SVG Directional Edges */}
          <svg
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <marker
                id="astra-flow-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M 0 0 L 8 4 L 0 8 z" fill="#10b981" />
              </marker>
            </defs>
            {edges.map((edge) => {
              const from = nodes.find((n) => n.id === edge.from);
              const to = nodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;

              const x1 = from.x + NODE_W / 2;
              const y1 = from.y + NODE_H / 2;
              const x2 = to.x + NODE_W / 2;
              const y2 = to.y + NODE_H / 2;

              // Shorten end point so arrowhead lands cleanly near box border
              const dx = x2 - x1;
              const dy = y2 - y1;
              const dist = Math.hypot(dx, dy) || 1;
              const trim = Math.min(dist * 0.35, 34);
              const ex = x2 - (dx / dist) * trim;
              const ey = y2 - (dy / dist) * trim;

              const mx = (x1 + ex) / 2;
              const my = (y1 + ey) / 2;

              return (
                <g key={edge.id}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={ex}
                    y2={ey}
                    stroke="#10b981"
                    strokeWidth="2.2"
                    markerEnd="url(#astra-flow-arrow)"
                  />
                  {edge.label && (
                    <g transform={`translate(${mx}, ${my})`}>
                      <rect
                        x="-28"
                        y="-10"
                        width="56"
                        height="20"
                        rx="6"
                        fill="#0f172a"
                        stroke="#10b981"
                        strokeWidth="1"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#34d399"
                        fontSize="10"
                        fontWeight="700"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Draggable / Positioned Nodes */}
          {nodes.map((node) => {
            const palette = COLOR_STYLES[node.color || "blue"];
            const isSelected = editable && selectedNodeId === node.id;
            const shapeClass =
              node.shape === "start"
                ? "rounded-full"
                : node.shape === "decision"
                ? "rounded-xl border-dashed border-2"
                : node.shape === "database"
                ? "rounded-xl border-t-4"
                : node.shape === "io"
                ? "rounded-tr-2xl rounded-bl-2xl"
                : "rounded-xl";

            return (
              <div
                key={node.id}
                onPointerDown={(e) => handlePointerDown(e, node)}
                style={{
                  left: `${(node.x / CANVAS_W) * 100}%`,
                  top: `${(node.y / CANVAS_H) * 100}%`,
                  width: `${(NODE_W / CANVAS_W) * 100}%`,
                  height: `${(NODE_H / CANVAS_H) * 100}%`,
                }}
                className={`absolute border px-2.5 py-1.5 flex flex-col items-center justify-center text-center shadow-sm transition-shadow ${shapeClass} ${
                  palette.bg
                } ${palette.border} ${palette.text} ${
                  editable ? "cursor-grab active:cursor-grabbing" : ""
                } ${isSelected ? "ring-2 ring-emerald-500 shadow-lg z-20" : "z-10"}`}
              >
                <div className="text-[11px] font-bold leading-tight line-clamp-2">{node.label}</div>
                {node.subtitle && (
                  <div className="text-[9px] opacity-80 truncate max-w-full mt-0.5">
                    {node.subtitle}
                  </div>
                )}
              </div>
            );
          })}

          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
              {editable
                ? "Click '+ Start/End' or '+ Process' above and drag nodes to design your flowchart."
                : "No flowchart nodes configured yet."}
            </div>
          )}
        </div>
      </div>

      {/* Edge list for quick deletion in editable mode */}
      {editable && edges.length > 0 && (
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          {edges.map((ed) => {
            const fromLabel = nodes.find((n) => n.id === ed.from)?.label || "?";
            const toLabel = nodes.find((n) => n.id === ed.to)?.label || "?";
            return (
              <span
                key={ed.id}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)]"
              >
                <span>
                  {fromLabel} → {toLabel}
                  {ed.label ? ` (${ed.label})` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => deleteEdge(ed.id)}
                  className="text-rose-500 font-bold hover:opacity-75"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
