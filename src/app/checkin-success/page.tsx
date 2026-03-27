"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { CheckInSuccessCard } from "./components/CheckInSuccessCard";
import { SystemFooter } from "./components/SystemFooter";
import type { CheckInSuccessCopy } from "./types";

const copy: CheckInSuccessCopy = {
  titleLines: ["Check-in", "Successful"],
  subtitle: "Your visit has been recorded.",
  checkinTimePrefix: "Check-in Time",
  nextStepLabel: "Next Step",
  nextStepLines: [
    "Please proceed to the security desk for further",
    "assistance. A digital pass has been issued to your",
    "profile.",
  ],
  continueLabel: "Continue",
  microcopy: "For building security records • Vigi-Gate v4.0",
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

export default function CheckinSuccessPage() {
  const searchParams = useSearchParams();

  const checkInTimeLabel = useMemo(
    () => formatCheckInTime(searchParams.get("checkinAt")),
    [searchParams],
  );

  const continueHref = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString());
    return `/active-visit?${params.toString()}`;
  }, [searchParams]);

  return (
    <main className="flex min-h-[calc(100vh-65px)] flex-col justify-between bg-[#f8f9fa]">
      <section className="px-4 pb-10 pt-10 sm:px-6 md:px-8 md:pb-16 md:pt-16">
        <div className="mx-auto flex w-full max-w-[720px] justify-center">
          <CheckInSuccessCard checkInTimeLabel={checkInTimeLabel} continueHref={continueHref} copy={copy} />
        </div>
      </section>

      <SystemFooter />
    </main>
  );
}
