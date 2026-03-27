import type { VisitorDetail } from "../types";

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

type SessionDetailApiResponse = {
  data: {
    actions?: {
      canContactHost?: boolean;
      canDownloadReport?: boolean;
      canFlagSession?: boolean;
      canForceCheckout?: boolean;
      canPrintPass?: boolean;
    };
    riskAnalysis?: {
      riskLevel?: string;
      riskScore?: number;
      summary?: string;
    };
    sessionId?: string;
    status?: string;
    visit?: {
      checkinAt?: string;
      durationMinutes?: number;
      purposeLabel?: string;
      purposeSubtitle?: string;
    };
    visitor?: {
      avatarUrl?: string | null;
      email?: string | null;
      fullName?: string;
      identityLabel?: string;
      kycStatus?: string;
      nik?: string;
      visitorId?: string;
    };
  };
};

type CheckoutApiResponse = {
  data: {
    checkoutAt?: string;
    checkout_at?: string;
    checkoutId?: string;
    checkout_id?: string;
    sessionId?: string;
    session_id?: string;
    status?: string;
  };
};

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

function formatCheckinLabels(checkinAt?: string) {
  if (!checkinAt) {
    return {
      checkinDateLabel: "-",
      checkinTimeLabel: "-",
    };
  }

  const date = new Date(checkinAt);
  return {
    checkinDateLabel: new Intl.DateTimeFormat("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date),
    checkinTimeLabel: new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date),
  };
}

function formatDuration(durationMinutes?: number): string {
  if (typeof durationMinutes !== "number" || Number.isNaN(durationMinutes) || durationMinutes < 0) {
    return "-";
  }

  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;

  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m`;
}

export async function fetchVisitorSessionDetail(sessionId: string): Promise<VisitorDetail> {
  const response = await apiRequest<SessionDetailApiResponse>(`/sessions/${sessionId}/detail`, {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  });

  const checkin = formatCheckinLabels(response.data.visit?.checkinAt);
  const riskLevel = (response.data.riskAnalysis?.riskLevel ?? "UNKNOWN").toUpperCase();

  return {
    actions: {
      canContactHost: response.data.actions?.canContactHost ?? true,
      canDownloadReport: response.data.actions?.canDownloadReport ?? true,
      canFlagSession: response.data.actions?.canFlagSession ?? true,
      canForceCheckout: response.data.actions?.canForceCheckout ?? true,
      canPrintPass: response.data.actions?.canPrintPass ?? true,
    },
    avatarUrl: response.data.visitor?.avatarUrl ?? null,
    checkinDateLabel: checkin.checkinDateLabel,
    checkinTimeLabel: checkin.checkinTimeLabel,
    durationLabel: formatDuration(response.data.visit?.durationMinutes),
    email: response.data.visitor?.email ?? null,
    kycStatusLabel: response.data.visitor?.kycStatus?.toUpperCase() === "COMPLIANT" ? "KYC Compliant" : "KYC Pending",
    name: response.data.visitor?.fullName ?? "Unknown Visitor",
    nik: response.data.visitor?.nik ?? "-",
    purposeSubtitle: response.data.visit?.purposeSubtitle ?? "-",
    purposeTitle: response.data.visit?.purposeLabel ?? "-",
    riskDescription: response.data.riskAnalysis?.summary ?? "No risk summary available.",
    riskLevel,
    riskScore: response.data.riskAnalysis?.riskScore ?? 0,
    sessionId: response.data.sessionId ?? sessionId,
    status: (response.data.status ?? "UNKNOWN").toUpperCase(),
    systemLogLabel: `SYSTEM ID: ${(response.data.sessionId ?? sessionId).slice(0, 8).toUpperCase()} | LOGGED BY: GATE_STATION_A`,
    titleLabel: response.data.visit?.purposeLabel ?? "-",
    verificationLabel: response.data.visitor?.identityLabel ?? "Verified Guest",
  };
}

type ForceCheckoutPayload = {
  checkoutBy?: string;
  reason?: string;
  sessionId: string;
};

export async function forceCheckoutSession(payload: ForceCheckoutPayload): Promise<{
  checkoutId: string;
  status: string;
}> {
  const checkoutBy = payload.checkoutBy?.trim() || "admin-dashboard-01";
  const reason = payload.reason?.trim() || "FORCE_CHECKOUT";

  const response = await apiRequest<CheckoutApiResponse>("/checkouts", {
    body: JSON.stringify({
      checkoutBy,
      reason,
      sessionId: payload.sessionId,
    }),
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": crypto.randomUUID(),
    },
    method: "POST",
  });

  return {
    checkoutId: response.data.checkoutId ?? response.data.checkout_id ?? "",
    status: (response.data.status ?? "CHECKED_OUT").toUpperCase(),
  };
}
