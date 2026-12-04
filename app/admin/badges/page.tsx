"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Award, Plus, ShieldAlert, CheckCircle2 } from "lucide-react";
import { astraApi } from "../../../src/lib/api";
import RouteGuard from "../../../src/components/RouteGuard";
import { AppShell } from "../../../src/components/shell/AppShell";
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Tabs,
  useToast,
} from "../../../src/components/ui";

export default function AdminBadgesPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState("gallery");
  const [badges, setBadges] = useState<any[]>([]);
  const [credentials, setCredentials] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);

  // Designer state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [symbol, setSymbol] = useState("🏆");
  const [color, setColor] = useState("#6366F1");
  const [shape, setShape] = useState<"shield" | "hexagon" | "circle" | "ribbon">("shield");
  const [criteria, setCriteria] = useState("");
  const [skillsText, setSkillsText] = useState("Architecture, Distributed Systems");
  const [level, setLevel] = useState("Intermediate");
  const [ruleType, setRuleType] = useState("course_completion");
  const [ruleValue, setRuleValue] = useState("1");
  const [customSvg, setCustomSvg] = useState("");
  const [creating, setCreating] = useState(false);

  // Manual award state
  const [awardUserId, setAwardUserId] = useState("");
  const [awardBadgeId, setAwardBadgeId] = useState("");
  const [awarding, setAwarding] = useState(false);

  const loadAll = () => {
    astraApi.getBadgesCatalog().then((r) => Array.isArray(r?.data) && setBadges(r.data)).catch(() => {});
    astraApi.getAdminCredentials().then((r) => Array.isArray(r?.data) && setCredentials(r.data)).catch(() => {});
    astraApi.getStudents(1, 50).then((r) => Array.isArray(r?.data) && setStudents(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateBadge = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await astraApi.createBadge({
        name,
        description,
        symbol,
        color,
        shape,
        criteria,
        skillTags: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
        level,
        ruleType,
        ruleValue,
        customSvg,
      });
      toast("Badge created!", "success");
      setName("");
      setDescription("");
      setCriteria("");
      setCustomSvg("");
      setTab("gallery");
      loadAll();
    } catch (err: any) {
      toast(err?.message || "Failed to create badge.", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleAward = async (e: FormEvent) => {
    e.preventDefault();
    if (!awardUserId || !awardBadgeId) return;
    setAwarding(true);
    try {
      await astraApi.awardBadge({ userId: awardUserId, badgeId: awardBadgeId });
      toast("Credential awarded!", "success");
      loadAll();
    } catch (err: any) {
      toast(err?.message || "Failed to award badge.", "error");
    } finally {
      setAwarding(false);
    }
  };

  const handleToggleRevoke = async (credentialId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "revoked" ? "active" : "revoked";
    try {
      await astraApi.setCredentialStatus(credentialId, nextStatus);
      toast(`Credential ${nextStatus}.`, "info");
      loadAll();
    } catch {
      toast("Failed to update status.", "error");
    }
  };

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <AppShell>
        <PageHeader
          title="Badges & Credentials"
          description="Design Open Badges 3.0 credentials, award learners manually, and manage issuance logs."
          action={
            <Button size="sm" leftIcon={<Plus className="w-3.5 h-3.5" />} onClick={() => setTab("designer")}>
              Design Badge
            </Button>
          }
        />

        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { id: "gallery", label: "Badge Catalog", badge: badges.length },
            { id: "designer", label: "Badge Designer" },
            { id: "award", label: "Manual Award" },
            { id: "log", label: "Issuance Log", badge: credentials.length },
          ]}
        />

        {tab === "gallery" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {badges.map((b) => (
              <div key={b.id} className="astra-card p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div
                    className="w-14 h-14 rounded-xl bg-[var(--elevated)] border border-[var(--border)] flex items-center justify-center shrink-0 p-1"
                    dangerouslySetInnerHTML={{ __html: b.imageSvg }}
                  />
                  <div className="min-w-0">
                    <Badge variant="primary">{b.level}</Badge>
                    <h3 className="text-sm font-bold text-[var(--text)] mt-1 truncate">{b.name}</h3>
                  </div>
                </div>
                <p className="text-xs text-[var(--muted)] line-clamp-2">{b.criteria}</p>
                <div className="text-[11px] font-mono text-[var(--muted)]">
                  Rule: {b.ruleType} ({b.ruleValue})
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "designer" && (
          <form onSubmit={handleCreateBadge} className="astra-card p-6 space-y-4 max-w-2xl">
            <h2 className="text-base font-bold text-[var(--text)]">Badge Designer</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Badge Name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kubernetes Architect" />
              <Select
                label="Level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                options={[
                  { value: "Foundation", label: "Foundation" },
                  { value: "Intermediate", label: "Intermediate" },
                  { value: "Advanced", label: "Advanced" },
                ]}
              />
              <Input label="Icon / Emoji" value={symbol} onChange={(e) => setSymbol(e.target.value)} />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[var(--text)]">Accent Color</label>
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1" />
              </div>
              <Select
                label="Shape"
                value={shape}
                onChange={(e) => setShape(e.target.value as any)}
                options={[
                  { value: "shield", label: "Shield" },
                  { value: "hexagon", label: "Hexagon" },
                  { value: "circle", label: "Circle" },
                  { value: "ribbon", label: "Ribbon" },
                ]}
              />
              <Select
                label="Issue Rule"
                value={ruleType}
                onChange={(e) => setRuleType(e.target.value)}
                options={[
                  { value: "course_completion", label: "Course Completion" },
                  { value: "path_completion", label: "Learning Path Completion" },
                  { value: "xp_milestone", label: "XP Milestone" },
                  { value: "quiz_score", label: "Quiz Score >= X%" },
                  { value: "streak_days", label: "Streak Days" },
                  { value: "dsa_solved", label: "DSA Problems Solved" },
                  { value: "manual", label: "Manual Award Only" },
                ]}
              />
            </div>

            <Input label="Rule Threshold / Course ID" value={ruleValue} onChange={(e) => setRuleValue(e.target.value)} />
            <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short summary shown on credential" />
            <Input label="Criteria" value={criteria} onChange={(e) => setCriteria(e.target.value)} placeholder="Requirements to earn this badge" />
            <Input label="Skill Tags (comma-separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text)]">Upload Custom SVG (optional)</label>
              <input
                type="file"
                accept=".svg,image/svg+xml"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) setCustomSvg(await file.text());
                }}
                className="text-xs text-[var(--muted)]"
              />
            </div>

            <Button type="submit" loading={creating}>
              Create Badge
            </Button>
          </form>
        )}

        {tab === "award" && (
          <form onSubmit={handleAward} className="astra-card p-6 space-y-4 max-w-lg">
            <h2 className="text-base font-bold text-[var(--text)]">Manually Award Credential</h2>
            <Select
              label="Select Learner"
              value={awardUserId}
              onChange={(e) => setAwardUserId(e.target.value)}
              options={[
                { value: "", label: "Choose a learner..." },
                ...students.map((s) => ({ value: s.id, label: `${s.name} (${s.email})` })),
              ]}
            />
            <Select
              label="Select Badge"
              value={awardBadgeId}
              onChange={(e) => setAwardBadgeId(e.target.value)}
              options={[
                { value: "", label: "Choose a badge..." },
                ...badges.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <Button type="submit" loading={awarding}>
              Issue Credential
            </Button>
          </form>
        )}

        {tab === "log" && (
          <DataTable
            data={credentials}
            rowKey={(r) => r.credentialId}
            emptyState={
              <EmptyState
                icon={<Award className="w-5 h-5" />}
                title="No credentials issued yet"
                description="Use Manual Award or complete courses/assessments to issue credentials."
              />
            }
            columns={[
              { key: "id", header: "Credential ID", render: (r) => <span className="font-mono text-xs">{r.credentialId}</span> },
              { key: "badge", header: "Badge", render: (r) => <span className="font-semibold">{r.badgeName}</span> },
              { key: "recipient", header: "Recipient", render: (r) => <span>{r.recipientName}</span> },
              {
                key: "status",
                header: "Status",
                render: (r) => (
                  <Badge variant={r.status === "revoked" ? "danger" : "success"}>
                    {r.status === "revoked" ? (
                      <><ShieldAlert className="w-3 h-3" /> Revoked</>
                    ) : (
                      <><CheckCircle2 className="w-3 h-3" /> Active</>
                    )}
                  </Badge>
                ),
              },
              {
                key: "action",
                header: "Action",
                align: "right",
                render: (r) => (
                  <Button
                    variant={r.status === "revoked" ? "secondary" : "danger"}
                    size="sm"
                    onClick={() => handleToggleRevoke(r.credentialId, r.status)}
                  >
                    {r.status === "revoked" ? "Reinstate" : "Revoke"}
                  </Button>
                ),
              },
            ]}
          />
        )}
      </AppShell>
    </RouteGuard>
  );
}
