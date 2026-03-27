export type ReportOverview = {
  generatedAt: string;
  subtitle: string;
  summary: {
    alertsResolutionStatus: string;
    alertsTriggered: number;
    peakTrafficWindow: string;
    peakWindowSharePct: number;
    totalVisitors: number;
    totalVisitorsChangePct: number;
  };
  title: string;
};

export type ReportAnomaly = {
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "UNKNOWN";
};

export type ReportIntelligence = {
  dailyPatterns: string;
  notableAnomalies: ReportAnomaly[];
};

export type ReportMetadata = {
  activeZoneDensityMapUrl: string | null;
  author: string;
  confidenceScore: number;
  dataSources: string[];
  lastSyncAt: string;
};

export type GenerateReportResult = {
  generatedAt: string;
  jobId: string;
  queuedAt: string;
  reportId: string;
  status: string;
};

export type ExportPdfResult = {
  downloadUrl: string;
  expiresAt: string;
  format: string;
  reportId: string;
};
