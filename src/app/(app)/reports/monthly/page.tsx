"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";

type ValueAvailability = "available" | "missing";
type EhrAvailability = "available" | "missing_revenue" | "missing_hours";
type SlopeAvailability = "available" | "insufficient_history";

type Monthly = {
  monthsActive: number;
  totalRevenue: number | null;
  totalRevenueStatus: ValueAvailability;
  totalHours: number | null;
  totalHoursStatus: ValueAvailability;
  averageEhr: number | null;
  averageEhrStatus: EhrAvailability;
  slope: number | null;
  slopeStatus: SlopeAvailability;
  trend: Array<{
    period: string;
    revenue: number;
    ehr: number | null;
    ehrStatus: EhrAvailability;
  }>;
  notes: string[];
};

const formatAverageYield = (report: Monthly) => {
  if (report.averageEhrStatus === "available" && report.averageEhr !== null) {
    return `${report.averageEhr} units/hr`;
  }
  if (report.averageEhrStatus === "missing_revenue") return "No revenue recorded";
  return "No hours logged";
};

export default function MonthlyReportPage() {
  const [report, setReport] = useState<Monthly | null>(null);

  useEffect(() => {
    fetch("/rpc/reports/monthly")
      .then((res) => {
        if (!res.ok) throw new Error("failed");
        return res.json();
      })
      .then((data) => setReport(data))
      .catch(() => toast.error("Unable to load monthly report."));
  }, []);

  return (
    <AppShell>
      <Card testId="monthly-report-header-card">
        <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Monthly report</p>
        <h2 className="font-heading mt-2 text-3xl font-black" data-testid="monthly-report-heading">
          Active for {report?.monthsActive ?? 0} months
        </h2>
      </Card>

      {report && (
        <>
          <section className="grid gap-6 md:grid-cols-3" data-testid="monthly-report-metrics-grid">
            <Card testId="monthly-report-total-revenue-card">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Total revenue</p>
              <p className="font-heading mt-2 text-3xl font-black" data-testid="monthly-report-total-revenue-value">
                {report.totalRevenueStatus === "available" && report.totalRevenue !== null
                  ? `$${report.totalRevenue.toFixed(2)}`
                  : "No revenue recorded"}
              </p>
            </Card>
            <Card testId="monthly-report-total-hours-card">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Total hours</p>
              <p className="font-heading mt-2 text-3xl font-black" data-testid="monthly-report-total-hours-value">
                {report.totalHoursStatus === "available" && report.totalHours !== null
                  ? report.totalHours
                  : "No hours logged"}
              </p>
            </Card>
            <Card testId="monthly-report-average-ehr-card">
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Average Session Yield</p>
              <p className="font-heading mt-2 text-3xl font-black" data-testid="monthly-report-average-ehr-value">
                {formatAverageYield(report)}
              </p>
            </Card>
          </section>

          <Card testId="monthly-report-chart-card">
            <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Trend summary</p>
            <p className="mt-2 text-sm text-zinc-400" data-testid="monthly-report-slope-status">
              {report.slopeStatus === "available" && report.slope !== null
                ? `Recent slope: ${report.slope}%`
                : "Insufficient history for a trend slope"}
            </p>
            <div className="mt-4 h-72" data-testid="monthly-report-trend-chart">
              <ResponsiveContainer width="100%" height="100%" minWidth={320} minHeight={240}>
                <LineChart data={report.trend}>
                  <XAxis dataKey="period" stroke="#a1a1aa" />
                  <YAxis stroke="#a1a1aa" />
                  <Tooltip />
                  <Line dataKey="ehr" stroke="#fafafa" strokeWidth={2} dot={false} />
                  <Line dataKey="revenue" stroke="#22c55e" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card testId="monthly-report-notes-card">
            <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Neutral improvement notes</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-300" data-testid="monthly-report-notes-list">
              {report.notes.map((note) => (
                <li key={note} data-testid="monthly-report-note-item">{note}</li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </AppShell>
  );
}
