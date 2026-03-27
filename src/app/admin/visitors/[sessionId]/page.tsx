"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchVisitorSessionDetail, forceCheckoutSession } from "./api/client";
import { VisitorDetailsView } from "./components/VisitorDetailsView";
import type { VisitorDetail } from "./types";

export default function VisitorDetailsPage() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params?.sessionId ?? "";

  const [detail, setDetail] = useState<VisitorDetail | null>(null);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setErrorMessage("Session ID is missing.");
      setIsLoading(false);
      return;
    }

    let mounted = true;

    const load = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const response = await fetchVisitorSessionDetail(sessionId);
        if (!mounted) {
          return;
        }
        setDetail(response);
      } catch (error) {
        if (!mounted) {
          return;
        }
        setErrorMessage(error instanceof Error ? error.message : "Failed to load visitor details.");
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [sessionId]);

  if (isLoading) {
    return (
      <main className="min-h-[calc(100vh-80px)] bg-[#f8f9fa] px-6 py-10">
        <p className="text-sm text-[#3f4945]">Loading visitor details...</p>
      </main>
    );
  }

  if (errorMessage || !detail) {
    return (
      <main className="min-h-[calc(100vh-80px)] bg-[#f8f9fa] px-6 py-10">
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage ?? "Visitor details are unavailable."}
        </p>
      </main>
    );
  }

  const handleForceCheckout = async () => {
    if (!detail || isCheckingOut) {
      return;
    }

    setIsCheckingOut(true);
    setCheckoutMessage(null);
    setErrorMessage(null);

    try {
      const result = await forceCheckoutSession({
        checkoutBy: "admin-dashboard-01",
        reason: "FORCE_CHECKOUT",
        sessionId: detail.sessionId,
      });

      setDetail((previous) =>
        previous
          ? {
              ...previous,
              actions: {
                ...previous.actions,
                canForceCheckout: false,
              },
              status: result.status,
            }
          : previous,
      );
      setCheckoutMessage("Visitor was checked out successfully.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to force check out visitor.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <>
      {checkoutMessage ? (
        <div className="mx-6 mt-6 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {checkoutMessage}
        </div>
      ) : null}
      {errorMessage ? (
        <div className="mx-6 mt-6 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </div>
      ) : null}
      <VisitorDetailsView detail={detail} isCheckingOut={isCheckingOut} onForceCheckout={() => void handleForceCheckout()} />
    </>
  );
}
