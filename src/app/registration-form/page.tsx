"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createCheckIn,
  fetchRegistrationPolicy,
  fetchVisitIntents,
} from "./api/client";
import { BottomCheckInBar } from "./components/BottomCheckInBar";
import { DropdownInput } from "./components/DropdownInput";
import { FormInput } from "./components/FormInput";
import { PhotoIdentificationCard } from "./components/PhotoIdentificationCard";
import type { RegistrationAssets, RegistrationCopy, RegistrationPolicy, VisitIntent } from "./types";

const copy: RegistrationCopy = {
  protocolLabel: "Registration Protocol",
  title: "Visitor Registration",
  description: [
    "Please provide your credentials to secure access to",
    "the premises. Your information is processed",
    "through our encrypted security layer.",
  ],
  fullNameLabel: "Full Name",
  fullNamePlaceholder: "Enter your full legal name",
  nikLabel: "NIK (ID Number)",
  nikPlaceholder: "16-digit national identity number",
  purposeLabel: "Purpose of Visit",
  purposeValue: "Select visit intent",
  photoLabel: "Photo Identification",
  photoTitle: "Capture Identity Portrait",
  photoDescription: "Place your face clearly within the frame",
  legalNotice: [
    "By clicking 'Check In', you agree to our security protocols",
    "and identity verification processing.",
  ],
  submitLabel: "Check In",
};

const assets: RegistrationAssets = {
  fullNameIconUrl: "https://www.figma.com/api/mcp/asset/7a91b953-03e6-4de0-9278-c47c2a51552e",
  nikIconUrl: "https://www.figma.com/api/mcp/asset/d7b8a358-7b96-44e6-99d8-37f71f6a8108",
  dropdownIconUrl: "https://www.figma.com/api/mcp/asset/654b0b40-b643-41a8-8f98-e7dfe01de9f2",
  cameraIconUrl: "https://www.figma.com/api/mcp/asset/10baa2c0-e104-4670-a517-51829d6306a0",
  submitArrowIconUrl:
    "https://www.figma.com/api/mcp/asset/1b0e14c7-6959-4492-89a9-fed3fe0ba2b7",
};

const FORM_ID = "visitor-registration-form";
const DEVICE_ID = process.env.NEXT_PUBLIC_DEVICE_ID ?? "kiosk-lobby-01";

export default function RegistrationFormPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [nik, setNik] = useState("");
  const [purposeId, setPurposeId] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [visitIntents, setVisitIntents] = useState<VisitIntent[]>([]);
  const [policy, setPolicy] = useState<RegistrationPolicy | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [intents, fetchedPolicy] = await Promise.all([
          fetchVisitIntents(),
          fetchRegistrationPolicy(),
        ]);

        const sortedIntents = [...intents].sort((a, b) => a.sortOrder - b.sortOrder);
        setVisitIntents(sortedIntents);
        setPolicy(fetchedPolicy);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Failed to load form data");
      }
    };

    void loadInitialData();
  }, []);

  const purposeOptions = useMemo(
    () =>
      visitIntents.map((intent) => ({
        label: intent.reason ? `${intent.label} - ${intent.reason}` : intent.label,
        value: intent.id,
      })),
    [visitIntents],
  );

  const nikMaxLength = policy?.nik.digits ?? 16;

  const isSubmitDisabled =
    isSubmitting ||
    !fullName.trim() ||
    nik.length !== nikMaxLength ||
    !purposeId ||
    !selectedPhoto;

  const handleNIKChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, "").slice(0, nikMaxLength);
    setNik(digitsOnly);
  };

  const handlePhotoSelected = (file: File) => {
    setSelectedPhoto(file);
    setErrorMessage(null);
  };

  const validateForm = (): string | null => {
    if (!policy) {
      return "Registration policy not loaded yet";
    }

    if (fullName.trim().length < policy.fullName.minLength) {
      return `Full name must be at least ${policy.fullName.minLength} characters`;
    }

    if (fullName.trim().length > policy.fullName.maxLength) {
      return `Full name must be at most ${policy.fullName.maxLength} characters`;
    }

    if (nik.length !== policy.nik.digits) {
      return `NIK must be exactly ${policy.nik.digits} digits`;
    }

    if (!purposeId) {
      return "Please select a purpose of visit";
    }

    if (!selectedPhoto) {
      return "Please upload a portrait photo";
    }

    if (!policy.photo.allowedMimeTypes.includes(selectedPhoto.type)) {
      return "Photo format must be JPEG or PNG";
    }

    if (selectedPhoto.size > policy.photo.maxSizeBytes) {
      return "Photo exceeds maximum allowed file size";
    }

    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    if (!selectedPhoto) {
      setErrorMessage("Please upload a portrait photo");
      return;
    }

    setIsSubmitting(true);

    try {
      const checkIn = await createCheckIn({
        deviceId: DEVICE_ID,
        fullName: fullName.trim(),
        nik,
        photo: selectedPhoto,
        purposeId,
      });

      const selectedPurpose = visitIntents.find((intent) => intent.id === purposeId);
      const purposeLabel = selectedPurpose
        ? selectedPurpose.reason
          ? `${selectedPurpose.label} - ${selectedPurpose.reason}`
          : selectedPurpose.label
        : "";

      const queryParams = new URLSearchParams({
        checkinAt: checkIn.checkinAt ?? "",
        fullName: fullName.trim(),
        nik,
        purposeId,
        purposeLabel,
        sessionId: checkIn.sessionId,
        status: checkIn.status,
        visitorId: checkIn.visitorId,
      });

      router.push(`/checkin-confirmation?${queryParams.toString()}`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Check-in failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#f8f9fa]">
      <div className="pointer-events-none absolute right-0 top-0 h-full w-[35vw] max-w-[320px] bg-gradient-to-l from-[rgba(175,239,221,0.05)] to-[rgba(175,239,221,0)]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-xl bg-[rgba(0,52,43,0.05)] blur-[50px]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[760px] flex-col">
        <section className="w-full px-4 pb-8 pt-10 sm:px-6 sm:pt-14 lg:px-10 lg:pt-16">
          <form className="mx-auto w-full max-w-[560px]" id={FORM_ID} onSubmit={handleSubmit}>
            <div className="flex w-full flex-col gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#00342b]">
                {copy.protocolLabel}
              </p>
              <h1 className="text-[36px] font-extrabold tracking-[-0.9px] text-[#191c1d]">{copy.title}</h1>
              <div className="pt-[2.75px] text-sm leading-[22.75px] text-[#3f4945]">
                {copy.description.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>

            <div className="mt-10 flex w-full flex-col gap-8">
              <FormInput
                iconUrl={assets.fullNameIconUrl}
                label={copy.fullNameLabel}
                name="full_name"
                onChange={setFullName}
                placeholder={copy.fullNamePlaceholder}
                value={fullName}
              />

              <FormInput
                iconUrl={assets.nikIconUrl}
                inputMode="numeric"
                label={copy.nikLabel}
                maxLength={nikMaxLength}
                name="nik"
                onChange={handleNIKChange}
                placeholder={copy.nikPlaceholder}
                type="text"
                value={nik}
              />

              <DropdownInput
                iconUrl={assets.dropdownIconUrl}
                label={copy.purposeLabel}
                name="purpose"
                onChange={setPurposeId}
                options={purposeOptions}
                placeholder={copy.purposeValue}
                value={purposeId}
              />

              <PhotoIdentificationCard
                cameraIconUrl={assets.cameraIconUrl}
                description={copy.photoDescription}
                fileName={selectedPhoto?.name}
                label={copy.photoLabel}
                onSelectFile={handlePhotoSelected}
                title={copy.photoTitle}
              />

              <div className="py-6 text-center text-[10px] leading-[16.25px] text-[#3f4945]">
                {copy.legalNotice.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>

              {errorMessage ? (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {errorMessage}
                </p>
              ) : null}

            </div>
          </form>
        </section>

        <div className="mx-auto w-full max-w-[560px]">
          <BottomCheckInBar
            arrowIconUrl={assets.submitArrowIconUrl}
            disabled={isSubmitDisabled}
            formId={FORM_ID}
            label={copy.submitLabel}
            loading={isSubmitting}
          />
        </div>
      </div>
    </main>
  );
}
