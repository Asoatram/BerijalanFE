import { HeroCard } from "./components/HeroCard";
import { OperationalBadge } from "./components/OperationalBadge";
import { SecureInfo } from "./components/SecureInfo";
import { StartCheckInButton } from "./components/StartCheckInButton";
import { TopBar } from "./components/TopBar";
import type { VisitorEntryAssets, VisitorEntryCopy } from "./types";

const copy: VisitorEntryCopy = {
  title: "Visitor Registration",
  descriptionLines: ["Register your visit to enter the", "premises"],
  buttonLabel: "Start Check-in",
  secureEntryLabel: "Secure Entry Point",
  policyLines: [
    "By proceeding, you agree to the building",
    "security protocols and data privacy",
    "policy.",
  ],
  operationalLabel: "System Operational",
  gateLabel: "Gate 04",
  brand: "Vigi-Gate",
};

const assets: VisitorEntryAssets = {
  heroImageUrl: "https://www.figma.com/api/mcp/asset/0e2692e5-f518-40f2-880e-88c3a88f7fb2",
  arrowIconUrl: "https://www.figma.com/api/mcp/asset/9f167d3f-7bfb-493e-a4ec-48e7cca85bf2",
  shieldSmallIconUrl:
    "https://www.figma.com/api/mcp/asset/73ffe2a9-b921-48f6-86cc-1a993928992c",
  brandShieldIconUrl:
    "https://www.figma.com/api/mcp/asset/b14af269-aba5-4e30-8b09-af5ddc1cbb6d",
};

export default function VisitorEntryPage() {
  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-[390px] flex-col items-center justify-center overflow-hidden bg-[#f8f9fa] px-6 py-[164px]">
      <TopBar
        brand={copy.brand}
        gateLabel={copy.gateLabel}
        brandShieldIconUrl={assets.brandShieldIconUrl}
      />

      <div className="relative z-10 h-[572px] w-full max-w-[448px]">
        <HeroCard heroImageUrl={assets.heroImageUrl} />

        <section className="pt-12 text-center">
          <h1 className="text-5xl font-extrabold tracking-[-0.9px] text-[#191c1d]">
            {copy.title}
          </h1>

          <div className="mt-[15.625px] text-[18px] leading-[29.25px] text-[#4c616c]">
            {copy.descriptionLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </section>

        <section className="pt-16">
          <div className="pt-4">
            <StartCheckInButton label={copy.buttonLabel} arrowIconUrl={assets.arrowIconUrl} />
          </div>

          <div className="pt-8">
            <SecureInfo
              secureEntryLabel={copy.secureEntryLabel}
              policyLines={copy.policyLines}
              shieldSmallIconUrl={assets.shieldSmallIconUrl}
            />
          </div>
        </section>
      </div>

      <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-xl bg-[#e7e8e9] opacity-40 blur-[32px]" />
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-xl bg-[#cfe6f2] opacity-30 blur-[32px]" />

      <OperationalBadge label={copy.operationalLabel} />
    </main>
  );
}
