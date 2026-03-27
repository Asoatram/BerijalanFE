"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { checkoutActiveSession, fetchActiveVisitorSession } from "./api/client";
import { ActiveVisitCard } from "./components/ActiveVisitCard";
import type { ActiveSession, ActiveVisitCopy, ActiveVisitData } from "./types";

const copy: ActiveVisitCopy = {
  sessionLabel: "Active Session",
  activeLabel: "Active",
  nikLabel: "National ID (NIK)",
  checkInTimeLabel: "Check-in Time",
  purposeLabel: "Purpose of Visit",
  checkoutLabel: "Check Out",
  checkoutHint: "Confirming departure will revoke temporary access keys",
};

function formatCheckInTime(checkinAt?: string | null): string {
  if (!checkinAt) {
    return "Pending Timestamp";
  }

  const date = new Date(checkinAt);
  if (Number.isNaN(date.getTime())) {
    return "Pending Timestamp";
  }

  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  const day = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

  return `${time}, ${day}`;
}

export default function ActiveVisitPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const visitorId = searchParams.get("visitorId") ?? "";
  const checkoutBy = process.env.NEXT_PUBLIC_CHECKOUT_BY ?? "security-desk-01";
  const checkoutReason = "VISIT_COMPLETED";

  useEffect(() => {
    if (!visitorId) {
      return;
    }

    let mounted = true;
    setIsLoadingSession(true);

    const run = async () => {
      try {
        const session = await fetchActiveVisitorSession(visitorId);
        if (mounted) {
          setActiveSession(session);
        }
      } catch (error) {
        if (mounted) {
          setErrorMessage(error instanceof Error ? error.message : "Failed to load active session");
        }
      } finally {
        if (mounted) {
          setIsLoadingSession(false);
        }
      }
    };

    void run();

    return () => {
      mounted = false;
    };
  }, [visitorId]);

  const data = useMemo<ActiveVisitData>(
    () => ({
      fullName: activeSession?.visitor.fullName ?? searchParams.get("fullName") ?? "Visitor",
      nik: activeSession?.visitor.nik ?? searchParams.get("nik") ?? "-",
      purpose: activeSession?.visitIntent.label ?? searchParams.get("purposeLabel") ?? "General Visit",
      checkinAtLabel: formatCheckInTime(activeSession?.checkin.checkinAt ?? searchParams.get("checkinAt")),
    }),
    [activeSession, searchParams],
  );

  const handleCheckout = async () => {
    setErrorMessage(null);

    const sessionId = activeSession?.sessionId ?? searchParams.get("sessionId");
    if (!sessionId) {
      setErrorMessage("Missing active session ID for checkout");
      return;
    }

    setIsCheckingOut(true);
    try {
      await checkoutActiveSession({
        checkoutBy,
        reason: checkoutReason,
        sessionId,
      });
      router.push("/registration-form");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Checkout failed");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-65px)] bg-[#f8f9fa] px-4 pb-10 pt-10 sm:px-6 md:px-10 md:pb-16 md:pt-20">
      <div className="mx-auto flex w-full max-w-[900px] justify-center">
        <div className="w-full max-w-[672px]">
          <ActiveVisitCard
            copy={copy}
            data={data}
            isCheckingOut={isCheckingOut}
            onCheckout={handleCheckout}
          />
          {isLoadingSession ? (
            <p className="mt-4 text-sm text-[#3f4945]">Loading active session...</p>
          ) : null}
          {errorMessage ? (
            <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMessage}
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
