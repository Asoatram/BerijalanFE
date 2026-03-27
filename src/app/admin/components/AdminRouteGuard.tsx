"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const ACCESS_TOKEN_KEY = "vigi_access_token";

function getCookieValue(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const parts = document.cookie.split(";").map((item) => item.trim());
  const prefix = `${name}=`;
  const entry = parts.find((item) => item.startsWith(prefix));

  if (!entry) {
    return null;
  }

  const value = entry.slice(prefix.length);
  return value ? decodeURIComponent(value) : null;
}

function hasAuthToken(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const storageToken = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (storageToken && storageToken !== "undefined" && storageToken !== "null") {
    return true;
  }

  const cookieToken = getCookieValue(ACCESS_TOKEN_KEY);
  return Boolean(cookieToken && cookieToken !== "undefined" && cookieToken !== "null");
}

export function AdminRouteGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const authenticated = hasAuthToken();
    const onLoginPage = pathname === "/admin/login";

    if (onLoginPage && authenticated) {
      router.replace("/admin/dashboard");
      return;
    }

    if (!onLoginPage && pathname.startsWith("/admin") && !authenticated) {
      const nextPath = encodeURIComponent(pathname || "/admin/dashboard");
      router.replace(`/admin/login?next=${nextPath}`);
      return;
    }

    setReady(true);
  }, [pathname, router]);

  if (!ready) {
    return null;
  }

  return null;
}
