
export interface ScanHistoryItem {
  id: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  commitHash: string | null;
  branch: string | null;
  endpointsDiscovered: number;
  changesDetected: number;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface ContractVersionItem {
  id: string;
  version: number;
  responseSchema: Record<string, unknown>;
  requestSchema: Record<string, unknown> | null;
  statusCode: number | null;
  scanId: string | null;
  createdAt: string;
}

export interface ChangeItem {
  id: string;
  endpointId: string;
  scanId: string;
  type: string;
  severity: 'BREAKING' | 'RISKY' | 'SAFE';
  fieldPath: string | null;
  description: string;
  detectedAt: string;
}

export interface ConsumerItem {
  id: string;
  endpointId: string;
  filePath: string;
  componentName: string | null;
  lineNumber: number | null;
  usageType: string | null;
  httpMethod: string | null;
  apiUrl: string | null;
}

export interface ProjectReportSummary {
  totalScans: number;
  totalEndpoints: number;
  totalChanges: number;
  breaking: number;
  risky: number;
  safe: number;
  completedScans: number;
  failedScans: number;
}
