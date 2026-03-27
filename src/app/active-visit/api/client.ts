import type { ActiveSession, CheckoutResult } from "../types";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";
const API_BASE_PATH = "/api/v1";

function getSecurityToken(): string | null {
  if (typeof window !== "undefined") {
    const fromStorage = localStorage.getItem("vigi_access_token");
    if (fromStorage) {
      return fromStorage;
    }
  }

  return process.env.NEXT_PUBLIC_SECURITY_TOKEN ?? null;
}

type ApiErrorEnvelope = {
  error?: {
    code?: string;
    message?: string;
    trace_id?: string;
    traceId?: string;
  };
};

type ActiveSessionApiResponse = {
  data: {
    session_id: string;
    status: string;
    visitor: {
      visitor_id: string;
      full_name: string;
      nik: string;
    };
    checkin: {
      checkin_id: string;
      checkin_at: string;
    };
    visit_intent: {
      purpose_id: string;
      label: string;
    };
  };
};

type CheckoutApiResponse = {
  data: {
    checkout_id: string;
    session_id: string;
    status: string;
    checkout_at: string;
  };
};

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

export async function fetchActiveVisitorSession(visitorId: string): Promise<ActiveSession> {
  const response = await apiRequest<ActiveSessionApiResponse>(
    `/visitors/${visitorId}/active-session`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
    },
  );

  return {
    checkin: {
      checkinAt: response.data.checkin.checkin_at,
      checkinId: response.data.checkin.checkin_id,
    },
    sessionId: response.data.session_id,
    status: response.data.status,
    visitIntent: {
      label: response.data.visit_intent.label,
      purposeId: response.data.visit_intent.purpose_id,
    },
    visitor: {
      fullName: response.data.visitor.full_name,
      nik: response.data.visitor.nik,
      visitorId: response.data.visitor.visitor_id,
    },
  };
}

type CheckoutPayload = {
  checkoutBy: string;
  reason: string;
  sessionId: string;
};

export async function checkoutActiveSession(payload: CheckoutPayload): Promise<CheckoutResult> {
  const safeCheckoutBy = payload.checkoutBy.trim() || "security-desk-01";

  const response = await apiRequest<CheckoutApiResponse>("/checkouts", {
    body: JSON.stringify({
      checkoutBy: safeCheckoutBy,
      reason: payload.reason,
      sessionId: payload.sessionId,
    }),
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": crypto.randomUUID(),
    },
    method: "POST",
  });

  return {
    checkoutAt: response.data.checkout_at,
    checkoutId: response.data.checkout_id,
    sessionId: response.data.session_id,
    status: response.data.status,
  };
}
