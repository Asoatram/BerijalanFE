const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";
const API_BASE_PATH = "/api/v1";
const CLIENT_ID = process.env.NEXT_PUBLIC_CLIENT_ID ?? "vigi-gate-web";

type ApiErrorEnvelope = {
  error?: {
    code?: string;
    message?: string;
    trace_id?: string;
    traceId?: string;
  };
};

type LoginSuccessPayload = {
  accessToken?: string;
  access_token?: string;
  expiresIn?: number;
  expires_in?: number;
  refreshToken?: string;
  refresh_token?: string;
  tokenType?: string;
  token_type?: string;
  user?: {
    email: string;
    name: string;
    role: string;
    userId?: string;
    user_id?: string;
  };
};

type LoginMfaPayload = {
  methods?: string[] | null;
  mfaRequired?: boolean;
  mfa_required?: boolean;
  mfaToken?: string | null;
  mfa_token?: string | null;
};

type AdminLoginResponse = {
  data: LoginMfaPayload & LoginSuccessPayload;
};

export type AdminLoginResult =
  | {
      accessToken: string;
      expiresIn: number;
      refreshToken: string;
      raw: AdminLoginResponse["data"];
      tokenType: string;
      type: "authenticated";
      user: {
        email: string;
        name: string;
        role: string;
        userId: string;
      };
    }
  | {
      methods: string[];
      mfaToken: string;
      raw: AdminLoginResponse["data"];
      type: "mfa_required";
    };

async function parseError(response: Response): Promise<never> {
  let message = `Request failed with status ${response.status}`;

  try {
    const body = (await response.json()) as ApiErrorEnvelope;
    if (body.error?.message) {
      message = body.error.message;
    }
  } catch {
    // keep fallback message
  }

  throw new Error(message);
}

export async function adminLogin(
  email: string,
  password: string,
  rememberMe: boolean,
): Promise<AdminLoginResult> {
  const response = await fetch(`${BASE_URL}${API_BASE_PATH}/auth/admin/login`, {
    body: JSON.stringify({
      email,
      password,
      rememberMe,
    }),
    headers: {
      "Content-Type": "application/json",
      "X-Client-Id": CLIENT_ID,
    },
    method: "POST",
  });

  if (!response.ok) {
    return parseError(response);
  }

  const payload = (await response.json()) as AdminLoginResponse;
  const raw = payload.data;

  const mfaRequired = raw.mfaRequired ?? raw.mfa_required ?? false;
  if (mfaRequired) {
    return {
      methods: raw.methods ?? [],
      mfaToken: raw.mfaToken ?? raw.mfa_token ?? "",
      raw,
      type: "mfa_required",
    };
  }

  const accessToken = raw.accessToken ?? raw.access_token ?? "";
  const refreshToken = raw.refreshToken ?? raw.refresh_token ?? "";
  const tokenType = raw.tokenType ?? raw.token_type ?? "Bearer";
  const expiresIn = raw.expiresIn ?? raw.expires_in ?? 0;
  const user = raw.user;

  if (!accessToken || !refreshToken || !user) {
    throw new Error("Login response is missing required authentication fields");
  }

  return {
    accessToken,
    expiresIn,
    raw,
    refreshToken,
    tokenType,
    type: "authenticated",
    user: {
      email: user.email,
      name: user.name,
      role: user.role,
      userId: user.userId ?? user.user_id ?? "",
    },
  };
}
