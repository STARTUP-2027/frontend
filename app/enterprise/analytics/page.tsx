"use client";

import { useEffect, useState } from "react";
import { Award, BookCheck, Code, Download, Users } from "lucide-react";
import { astraApi, getStoredAccessToken } from "../../../src/lib/api";
import { AppShell } from "../../../src/components/shell/AppShell";
import RouteGuard from "../../../src/components/RouteGuard";
import { Button, DataTable, EmptyState, PageHeader, StatCard } from "../../../src/components/ui";

interface MemberRow {
  id: string;
  name: string;
  xp: number;
  lessonsCompleted: number;
  dsaSolved: number;
  certificatesCount: number;
}

export default function EnterpriseAnalyticsPage() {
  const [analytics, setAnalytics] = useState<{
    totalMembers: number;
    maxSeats: number;
    totalLessonsCompleted: number;
    totalDsaSolved: number;
    totalCertificates: number;
    members: MemberRow[];
  } | null>(null);

  useEffect(() => {
    astraApi
      .getEnterpriseAnalytics()
      .then((res) => res?.success && res?.data && setAnalytics(res.data))
      .catch(() => {});
  }, []);

  const handleExportCsv = async () => {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
    const token = getStoredAccessToken();
    const res = await fetch(`${base}/enterprise/analytics/export.csv`, {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "astra-team-progress.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <RouteGuard requireEnterpriseHolder>
      <AppShell>
        <PageHeader
          title="Team Analytics"
          description="Real-time completion, DSA practice, and certificate metrics scoped to your Enterprise seats."
          action={
            <Button variant="secondary" size="sm" leftIcon={<Download className="w-3.5 h-3.5" />} onClick={handleExportCsv}>
              Export CSV
            </Button>
          }
        />

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Members"
            value={analytics ? `${analytics.totalMembers} / ${analytics.maxSeats}` : "—"}
            tone="primary"
            icon={<Users className="w-5 h-5" />}
          />
          <StatCard
            label="Lessons Completed"
            value={analytics ? analytics.totalLessonsCompleted.toLocaleString() : "—"}
            tone="success"
            icon={<BookCheck className="w-5 h-5" />}
          />
          <StatCard
            label="DSA Solved"
            value={analytics ? analytics.totalDsaSolved.toLocaleString() : "—"}
            tone="accent"
            icon={<Code className="w-5 h-5" />}
          />
          <StatCard
            label="Certificates"
            value={analytics ? analytics.totalCertificates.toLocaleString() : "—"}
            tone="warning"
            icon={<Award className="w-5 h-5" />}
          />
        </section>

        <DataTable<MemberRow>
          data={analytics?.members ?? []}
          rowKey={(r) => r.id}
          emptyState={
            <EmptyState
              icon={<Users className="w-5 h-5" />}
              title="No team analytics yet"
              description="Add members and assign courses to start tracking individual progress."
            />
          }
          columns={[
            { key: "name", header: "Member", render: (r) => <span className="font-semibold">{r.name}</span> },
            { key: "xp", header: "XP", align: "right", render: (r) => <span className="font-mono tabular-nums">{r.xp.toLocaleString()}</span> },
            { key: "lessons", header: "Lessons", align: "right", render: (r) => <span className="font-mono tabular-nums">{r.lessonsCompleted}</span> },
            { key: "dsa", header: "DSA Solved", align: "right", render: (r) => <span className="font-mono tabular-nums">{r.dsaSolved}</span> },
            { key: "certs", header: "Certificates", align: "right", render: (r) => <span className="font-mono tabular-nums">{r.certificatesCount}</span> },
          ]}
        />
      </AppShell>
    </RouteGuard>
  );
}
