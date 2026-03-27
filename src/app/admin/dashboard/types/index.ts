export type DashboardSummary = {
  badgeQueueCount: number;
  currentlyActive: number;
  generatedAt: string;
  highRiskVisitors: number;
  totalVisitorsToday: number;
};

export type VisitorStatus = "ACTIVE" | "CHECKED_OUT" | "PENDING_REVIEW" | string;
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | string;

export type VisitorRow = {
  checkinTime: string;
  email: string;
  name: string;
  nik: string;
  purpose: string;
  riskLevel: RiskLevel;
  sessionId: string;
  status: VisitorStatus;
  visitorId: string;
};

export type VisitorsMeta = {
  page: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
};

export type RiskAlert = {
  alertId: string;
  createdAt: string;
  description: string;
  relativeTime: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | string;
  status: string;
  title: string;
};
