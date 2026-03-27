import type { CheckInResponse, RegistrationPolicy, VisitIntent } from "../types";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";
const API_BASE_PATH = "/api/v1";

type ApiErrorDetail = {
  field?: string;
  message?: string;
  rule?: string;
};

type ApiErrorEnvelope = {
  error?: {
    code?: string;
    details?: ApiErrorDetail[];
    message?: string;
    traceId?: string;
  };
};

function mergeHeaders(headers?: HeadersInit): HeadersInit {
  return headers ?? {};
}

async function parseError(response: Response): Promise<never> {
  let fallbackMessage = `Request failed with status ${response.status}`;

  try {
    const body = (await response.json()) as ApiErrorEnvelope;
    if (body.error?.message) {
      fallbackMessage = body.error.message;
    }
  } catch {
    // keep fallback
  }

  throw new Error(fallbackMessage);
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${API_BASE_PATH}${path}`, {
    ...init,
    headers: mergeHeaders(init?.headers),
  });

  if (!response.ok) {
    return parseError(response);
  }

  return (await response.json()) as T;
}

export async function fetchVisitIntents(): Promise<VisitIntent[]> {
  const response = await apiRequest<{ data: VisitIntent[] }>("/visit-intents?active=true", {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  });

  return response.data;
}

export async function fetchRegistrationPolicy(): Promise<RegistrationPolicy> {
  const response = await apiRequest<{ data: RegistrationPolicy }>("/checkins/policy", {
    headers: {
      "Content-Type": "application/json",
    },
    method: "GET",
  });

  return response.data;
}

export type CreateCheckInPayload = {
  deviceId: string;
  fullName: string;
  nik: string;
  photo: File;
  purposeId: string;
};

export async function createCheckIn(payload: CreateCheckInPayload): Promise<CheckInResponse> {
  const idempotencyKey = crypto.randomUUID();

  const body = new FormData();
  body.append("fullName", payload.fullName);
  body.append("nik", payload.nik);
  body.append("purposeId", payload.purposeId);
  body.append("deviceId", payload.deviceId);
  body.append("photo", payload.photo);

  const response = await apiRequest<{ data: CheckInResponse }>("/checkins", {
    body,
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
    method: "POST",
  });

  return response.data;
}
