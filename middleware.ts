import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const ADMIN_LOGIN_PATH = "/admin/login";
const ADMIN_DASHBOARD_PATH = "/admin/dashboard";
const ACCESS_TOKEN_COOKIE = "vigi_access_token";
const JWT_SECRET = process.env.JWT_SECRET ?? "";

type JwtPayload = {
  exp?: number;
  nbf?: number;
};

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  const base64 = `${normalized}${padding}`;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodePayload(payloadPart: string): JwtPayload | null {
  try {
    const payloadBytes = base64UrlToBytes(payloadPart);
    const payloadText = new TextDecoder().decode(payloadBytes);
    return JSON.parse(payloadText) as JwtPayload;
  } catch {
    return null;
  }
}

async function verifyJwtHs256(token: string, secret: string): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return false;
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  if (!headerPart || !payloadPart || !signaturePart) {
    return false;
  }

  const payload = decodePayload(payloadPart);
  if (!payload) {
    return false;
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.nbf === "number" && nowInSeconds < payload.nbf) {
    return false;
  }
  if (typeof payload.exp === "number" && nowInSeconds >= payload.exp) {
    return false;
  }

  const data = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { hash: "SHA-256", name: "HMAC" },
    false,
    ["sign"],
  );

  const signatureBuffer = await crypto.subtle.sign("HMAC", key, data);
  const computedSignature = bytesToBase64Url(new Uint8Array(signatureBuffer));

  return computedSignature === signaturePart;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value ?? "";
  const isAuthenticated = Boolean(JWT_SECRET) && (await verifyJwtHs256(token, JWT_SECRET));

  if (pathname === ADMIN_LOGIN_PATH) {
    if (isAuthenticated) {
      const url = request.nextUrl.clone();
      url.pathname = ADMIN_DASHBOARD_PATH;
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin") && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = ADMIN_LOGIN_PATH;
    url.search = `?next=${encodeURIComponent(`${pathname}${search}`)}`;
    const response = NextResponse.redirect(url);
    response.cookies.delete(ACCESS_TOKEN_COOKIE);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
