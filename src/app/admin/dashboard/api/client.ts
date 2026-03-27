import type { DashboardSummary, RiskAlert, VisitorsMeta, VisitorRow } from "../types";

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

type DashboardSummaryResponse = {
  data: {
    badgeQueueCount?: number;
    badge_queue_count?: number;
    currentlyActive?: number;
    currently_active?: number;
    generatedAt?: string;
    generated_at?: string;
    highRiskVisitors?: number;
    high_risk_visitors?: number;
    totalVisitorsToday?: number;
    total_visitors_today?: number;
  };
};

type VisitorsResponse = {
  data: {
    checkinTime?: string;
    checkin_time?: string;
    email?: string | null;
    name?: string;
    nik?: string;
    purposeLabel?: string;
    purpose_label?: string;
    riskLevel?: string;
    risk_level?: string;
    sessionId?: string;
    session_id?: string;
    status?: string;
    visitorId?: string;
    visitor_id?: string;
  }[];
  meta: {
    page: number;
    pageSize?: number;
    page_size?: number;
    totalPages?: number;
    total_pages?: number;
    totalRecords?: number;
    total_records?: number;
  };
};

type RiskAlertsResponse = {
  data: {
    alert_id: string;
    created_at: string;
    description: string;
    relative_time: string;
    severity: string;
    status: string;
    title: string;
  }[];
};

function getAuthToken(): string | null {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("vigi_access_token");
    if (token) {
      return token;
    }
  }

  return process.env.NEXT_PUBLIC_SECURITY_TOKEN ?? null;
}

function withAuthHeaders(headers?: HeadersInit): HeadersInit {
  const token = getAuthToken();
  const base: Record<string, string> = {};

  if (token) {
    base.Authorization = `Bearer ${token}`;
  }

  if (!headers) {
    return base;
  }

  if (headers instanceof Headers) {
    headers.forEach((value, key) => {
      base[key] = value;
    });
    return base;
  }

  if (Array.isArray(headers)) {
    headers.forEach(([key, value]) => {
      base[key] = value;
    });
    return base;
  }

  return { ...base, ...headers };
}

async function parseError(response: Response): Promise<never> {
  let message = `Request failed with status ${response.status}`;

  try {
    const body = (await response.json()) as ApiErrorEnvelope;
    if (body.error?.message) {
      message = body.error.message;
    }
  } catch {
    // use fallback
  }

  throw new Error(message);
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${API_BASE_PATH}${path}`, {
    ...init,
    headers: withAuthHeaders(init?.headers),
  });

  if (!response.ok) {
    return parseError(response);
  }

  return (await response.json()) as T;
}

function getDateInTimezone(timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function toDisplayCheckinTime(value?: string): string {
  if (!value) {
    return "-";
  }

  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);

  if (Number.isNaN(hour) || Number.isNaN(minute)) {
    return value;
  }

  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export async function fetchDashboardSummary(timezone = "Asia/Jakarta"): Promise<DashboardSummary> {
  const date = getDateInTimezone(timezone);
  const params = new URLSearchParams({ date, timezone });

  const response = await apiRequest<DashboardSummaryResponse>(`/dashboard/summary?${params.toString()}`, {
    headers: { "Content-Type": "application/json" },
    method: "GET",
  });

  return {
    badgeQueueCount: response.data.badgeQueueCount ?? response.data.badge_queue_count ?? 0,
    currentlyActive: response.data.currentlyActive ?? response.data.currently_active ?? 0,
    generatedAt: response.data.generatedAt ?? response.data.generated_at ?? new Date().toISOString(),
    highRiskVisitors: response.data.highRiskVisitors ?? response.data.high_risk_visitors ?? 0,
    totalVisitorsToday: response.data.totalVisitorsToday ?? response.data.total_visitors_today ?? 0,
  };
}

export type FetchVisitorsParams = {
  page: number;
  pageSize: number;
  query: string;
  riskLevel: string;
  status: string;
  timeframe: string;
};

export async function fetchVisitors(params: FetchVisitorsParams): Promise<{
  meta: VisitorsMeta;
  rows: VisitorRow[];
}> {
  const queryParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
    query: params.query,
    riskLevel: params.riskLevel,
    status: params.status,
    timeframe: params.timeframe,
  });

  const response = await apiRequest<VisitorsResponse>(`/visitors?${queryParams.toString()}`, {
    headers: { "Content-Type": "application/json" },
    method: "GET",
  });

  return {
    meta: {
      page: response.meta.page,
      pageSize: response.meta.pageSize ?? response.meta.page_size ?? params.pageSize,
      totalPages: response.meta.totalPages ?? response.meta.total_pages ?? 1,
      totalRecords: response.meta.totalRecords ?? response.meta.total_records ?? 0,
    },
    rows: response.data.map((visitor) => ({
      checkinTime: toDisplayCheckinTime(visitor.checkinTime ?? visitor.checkin_time),
      email: visitor.email ?? "-",
      name: visitor.name ?? "-",
      nik: visitor.nik ?? "-",
      purpose: visitor.purposeLabel ?? visitor.purpose_label ?? "-",
      riskLevel: (visitor.riskLevel ?? visitor.risk_level ?? "UNKNOWN").toUpperCase(),
      sessionId: visitor.sessionId ?? visitor.session_id ?? visitor.visitorId ?? visitor.visitor_id ?? "unknown-session",
      status: (visitor.status ?? "UNKNOWN").toUpperCase(),
      visitorId:
        visitor.visitorId ??
        visitor.visitor_id ??
        visitor.sessionId ??
        visitor.session_id ??
        `${visitor.name ?? "unknown"}-${visitor.nik ?? "unknown"}-${visitor.checkinTime ?? visitor.checkin_time ?? "unknown"}`,
    })),
  };
}

export async function fetchRiskAlerts(limit = 5): Promise<RiskAlert[]> {
  const queryParams = new URLSearchParams({ limit: String(limit), status: "OPEN" });
  const response = await apiRequest<RiskAlertsResponse>(`/risk-alerts?${queryParams.toString()}`, {
    headers: { "Content-Type": "application/json" },
    method: "GET",
  });

  return response.data.map((alert) => ({
    alertId: alert.alert_id,
    createdAt: alert.created_at,
    description: alert.description,
    relativeTime: alert.relative_time,
    severity: alert.severity,
    status: alert.status,
    title: alert.title,
  }));
}

export async function actOnRiskAlert(alertId: string, action: "DISMISS" | "INTERVENE", note?: string): Promise<void> {
  await apiRequest(`/risk-alerts/${alertId}/actions`, {
    body: JSON.stringify({ action, note: note ?? "" }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
}
