export type VisitorRiskLevel = "LOW" | "MEDIUM" | "HIGH" | "UNKNOWN" | string;
export type VisitorSessionStatus = "ACTIVE" | "CHECKED_OUT" | "PENDING_REVIEW" | string;

export type VisitorDetail = {
  actions: {
    canContactHost: boolean;
    canDownloadReport: boolean;
    canFlagSession: boolean;
    canForceCheckout: boolean;
    canPrintPass: boolean;
  };
  avatarUrl: string | null;
  checkinDateLabel: string;
  checkinTimeLabel: string;
  durationLabel: string;
  email: string | null;
  kycStatusLabel: string;
  name: string;
  nik: string;
  purposeSubtitle: string;
  purposeTitle: string;
  riskDescription: string;
  riskLevel: VisitorRiskLevel;
  riskScore: number;
  sessionId: string;
  status: VisitorSessionStatus;
  systemLogLabel: string;
  titleLabel: string;
  verificationLabel: string;
};
