export type RegistrationCopy = {
  protocolLabel: string;
  title: string;
  description: string[];
  fullNameLabel: string;
  fullNamePlaceholder: string;
  nikLabel: string;
  nikPlaceholder: string;
  purposeLabel: string;
  purposeValue: string;
  photoLabel: string;
  photoTitle: string;
  photoDescription: string;
  legalNotice: string[];
  submitLabel: string;
};

export type RegistrationAssets = {
  fullNameIconUrl: string;
  nikIconUrl: string;
  dropdownIconUrl: string;
  cameraIconUrl: string;
  submitArrowIconUrl: string;
};

export type VisitIntent = {
  id: string;
  code: string;
  label: string;
  reason?: string;
  sortOrder: number;
};

export type RegistrationPolicy = {
  nik: {
    required: boolean;
    digits: number;
  };
  fullName: {
    required: boolean;
    minLength: number;
    maxLength: number;
  };
  photo: {
    required: boolean;
    allowedMimeTypes: string[];
    maxSizeBytes: number;
    minQualityScore: number;
  };
};

export type CheckInResponse = {
  checkinId: string;
  visitorId: string;
  sessionId: string;
  status: "CHECKED_IN" | "PENDING_REVIEW" | string;
  checkinAt?: string;
  message?: string;
};
