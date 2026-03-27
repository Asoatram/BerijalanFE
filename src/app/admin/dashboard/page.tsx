"use client";

import { useEffect, useState } from "react";
import {
  fetchDashboardSummary,
  fetchVisitors,
} from "./api/client";
import { DashboardFooter } from "./components/DashboardFooter";
import { MetricCards } from "./components/MetricCards";
import { VisitorTable } from "./components/VisitorTable";
import type { DashboardSummary, VisitorsMeta, VisitorRow } from "./types";

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [rows, setRows] = useState<VisitorRow[]>([]);
  const [meta, setMeta] = useState<VisitorsMeta>({
    page: 1,
    pageSize: 10,
    totalPages: 1,
    totalRecords: 0,
  });
  const [query, setQuery] = useState("");
  const [riskLevel, setRiskLevel] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [dashboardSummary, visitors] = await Promise.all([
          fetchDashboardSummary("Asia/Jakarta"),
          fetchVisitors({
            page,
            pageSize: 10,
            query,
            riskLevel,
            status,
            timeframe: "today",
          }),
        ]);

        if (!mounted) {
          return;
        }

        setSummary(dashboardSummary);
        setRows(visitors.rows);
        setMeta(visitors.meta);
        if (visitors.meta.page !== page) {
          setPage(visitors.meta.page);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error instanceof Error ? error.message : "Failed to load dashboard");
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      mounted = false;
    };
  }, [page, query, riskLevel, status]);

  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#f8f9fa]">
      <section className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-4 pb-16 pt-8 sm:px-6 lg:gap-12 lg:px-16 lg:pt-12">
        <MetricCards
          currentlyActive={summary?.currentlyActive ?? 0}
          highRiskVisitors={summary?.highRiskVisitors ?? 0}
          totalVisitorsToday={summary?.totalVisitorsToday ?? 0}
        />
        <VisitorTable
          onPageChange={setPage}
          onQueryChange={(value) => {
            setPage(1);
            setQuery(value);
          }}
          onRiskLevelChange={(value) => {
            setPage(1);
            setRiskLevel(value);
          }}
          onStatusChange={(value) => {
            setPage(1);
            setStatus(value);
          }}
          page={page}
          query={query}
          riskLevel={riskLevel}
          rows={rows}
          status={status}
          totalPages={meta.totalPages}
          totalRecords={meta.totalRecords}
        />
        {isLoading ? <p className="text-sm text-[#3f4945]">Loading dashboard data...</p> : null}
        {errorMessage ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMessage}
          </p>
        ) : null}
      </section>

      <DashboardFooter />
    </main>
  );
}
