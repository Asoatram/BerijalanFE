import type {
  ExportPdfResult,
  GenerateReportResult,
  ReportIntelligence,
  ReportMetadata,
  ReportOverview,
} from "../types";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";
const API_BASE_PATH = "/api/v1";

type ApiErrorEnvelope = {
  error?: {
    code?: string;
    message?: string;
    traceId?: string;
    trace_id?: string;
  };
};

type ReportOverviewResponse = {
  data: {
    generatedAt?: string;
    subtitle?: string;
    summary?: {
      alertsResolutionStatus?: string;
      alertsTriggered?: number;
      peakTrafficWindow?: string;
      peakWindowSharePct?: number;
      totalVisitors?: number;
      totalVisitorsChangePct?: number;
    };
    title?: string;
  };
};

type ReportIntelligenceResponse = {
  data: {
    dailyPatterns?: string;
    notableAnomalies?: {
      description?: string;
      severity?: string;
    }[];
  };
};

type ReportMetadataResponse = {
  data: {
    activeZoneDensityMapUrl?: string | null;
    author?: string;
    confidenceScore?: number;
    dataSources?: string[];
    lastSyncAt?: string;
  };
};

type GenerateReportResponse = {
  data: {
    generated_at?: string;
    generatedAt?: string;
    job_id?: string;
    jobId?: string;
    queued_at?: string;
    queuedAt?: string;
    report_id?: string;
    reportId?: string;
    status?: string;
  };
};

type ExportPdfResponse = {
  data: {
    download_url?: string;
    downloadUrl?: string;
    expires_at?: string;
    expiresAt?: string;
    format?: string;
    report_id?: string;
    reportId?: string;
  };
};

function resolveDownloadUrl(url: string | undefined, reportId: string | undefined): string {
  if (url && url.trim()) {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    if (url.startsWith("/")) {
      return `${BASE_URL}${url}`;
    }
  }

  if (reportId) {
    return `${BASE_URL}${API_BASE_PATH}/reports/daily/${reportId}/download?format=pdf`;
  }

  return "";
}

function getSecurityToken(): string | null {
  if (typeof window !== "undefined") {
    const fromStorage = localStorage.getItem("vigi_access_token");
    if (fromStorage) {
      return fromStorage;
    }
  }

  return process.env.NEXT_PUBLIC_SECURITY_TOKEN ?? null;
}

function makeHeaders(headers?: HeadersInit): HeadersInit {
  const baseHeaders: Record<string, string> = {};
  const token = getSecurityToken();

  if (token) {
    baseHeaders.Authorization = `Bearer ${token}`;
  }

  if (!headers) {
    return baseHeaders;
  }

  if (headers instanceof Headers) {
    headers.forEach((value, key) => {
      baseHeaders[key] = value;
    });
    return baseHeaders;
  }

  if (Array.isArray(headers)) {
    headers.forEach(([key, value]) => {
      baseHeaders[key] = value;
    });
    return baseHeaders;
  }

  return { ...baseHeaders, ...headers };
}

async function parseError(response: Response): Promise<never> {
  let message = `Request failed with status ${response.status}`;

  try {
    const body = (await response.json()) as ApiErrorEnvelope;
    if (body.error?.message) {
      message = body.error.message;
    }
  } catch {
    // noop
  }

  throw new Error(message);
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${API_BASE_PATH}${path}`, {
    ...init,
    headers: makeHeaders(init?.headers),
  });

  if (!response.ok) {
    return parseError(response);
  }

  return (await response.json()) as T;
}

function buildQuery(date: string, timezone: string): string {
  const params = new URLSearchParams({
    date,
    timezone,
  });

  return params.toString();
}

export function getDateInTimezone(timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: timezone,
    year: "numeric",
  }).format(new Date());
}

export async function fetchReportOverview(date: string, timezone: string): Promise<ReportOverview> {
  const query = buildQuery(date, timezone);
  const response = await apiRequest<ReportOverviewResponse>(`/reports/daily?${query}`, {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  });

  return {
    generatedAt: response.data.generatedAt ?? new Date().toISOString(),
    subtitle: response.data.subtitle ?? `Comprehensive insights for ${date}`,
    summary: {
      alertsResolutionStatus: response.data.summary?.alertsResolutionStatus ?? "-",
      alertsTriggered: response.data.summary?.alertsTriggered ?? 0,
      peakTrafficWindow: response.data.summary?.peakTrafficWindow ?? "-",
      peakWindowSharePct: response.data.summary?.peakWindowSharePct ?? 0,
      totalVisitors: response.data.summary?.totalVisitors ?? 0,
      totalVisitorsChangePct: response.data.summary?.totalVisitorsChangePct ?? 0,
    },
    title: response.data.title ?? "Daily Security Intelligence",
  };
}

export async function fetchReportIntelligence(date: string, timezone: string): Promise<ReportIntelligence> {
  const query = buildQuery(date, timezone);
  const response = await apiRequest<ReportIntelligenceResponse>(`/reports/daily/intelligence?${query}`, {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  });

  return {
    dailyPatterns: response.data.dailyPatterns ?? "No daily pattern narrative generated.",
    notableAnomalies:
      response.data.notableAnomalies?.map((item) => ({
        description: item.description ?? "-",
        severity: (item.severity ?? "UNKNOWN").toUpperCase() as ReportIntelligence["notableAnomalies"][number]["severity"],
      })) ?? [],
  };
}

export async function fetchReportMetadata(date: string, timezone: string): Promise<ReportMetadata> {
  const query = buildQuery(date, timezone);
  const response = await apiRequest<ReportMetadataResponse>(`/reports/daily/metadata?${query}`, {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  });

  return {
    activeZoneDensityMapUrl: response.data.activeZoneDensityMapUrl ?? null,
    author: response.data.author ?? "-",
    confidenceScore: response.data.confidenceScore ?? 0,
    dataSources: response.data.dataSources ?? [],
    lastSyncAt: response.data.lastSyncAt ?? "",
  };
}

export async function generateDailyReport(date: string, timezone: string): Promise<GenerateReportResult> {
  const response = await apiRequest<GenerateReportResponse>("/reports/daily/generate", {
    body: JSON.stringify({
      date,
      forceRegenerate: false,
      timezone,
    }),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
  });

  return {
    generatedAt: response.data.generatedAt ?? response.data.generated_at ?? "",
    jobId: response.data.jobId ?? response.data.job_id ?? "",
    queuedAt: response.data.queuedAt ?? response.data.queued_at ?? "",
    reportId: response.data.reportId ?? response.data.report_id ?? "",
    status: response.data.status ?? "",
  };
}

export async function exportDailyReportPdf(date: string, timezone: string): Promise<ExportPdfResult> {
  const response = await apiRequest<ExportPdfResponse>("/reports/daily/export-pdf", {
    body: JSON.stringify({
      date,
      includeSections: ["overview", "intelligence", "metadata"],
      timezone,
    }),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
  });

  const reportId = response.data.reportId ?? response.data.report_id ?? "";
  const rawDownloadUrl = response.data.downloadUrl ?? response.data.download_url ?? "";

  return {
    downloadUrl: resolveDownloadUrl(rawDownloadUrl, reportId),
    expiresAt: response.data.expiresAt ?? response.data.expires_at ?? "",
    format: response.data.format ?? "pdf",
    reportId,
  };
}

export async function downloadReportPdf(url: string): Promise<void> {
  const response = await fetch(url, {
    headers: makeHeaders(),
    method: "GET",
  });

  if (!response.ok) {
    return parseError(response);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "daily-security-report.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}
