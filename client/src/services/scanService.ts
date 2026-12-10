
import { api } from './api';

export interface Scan {
  id: string;
  projectId: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  commitHash?: string | null;
  branch?: string | null;
  endpointsDiscovered: number;
  changesDetected: number;
  errorMessage?: string | null;
  startedAt: string;
  completedAt?: string | null;
}

export const scanService = {
  async startScan(projectId: string): Promise<Scan> {
    const response = await api.post<Scan>(
      `/projects/${projectId}/scan`,
      {},
    );
    return response.data;
  },

  async getProjectScans(projectId: string): Promise<Scan[]> {
    const response = await api.get<Scan[]>(
      `/projects/${projectId}/scans`,
    );
    return response.data;
  },

  async getScanById(scanId: string): Promise<Scan> {
    const response = await api.get<Scan>(`/scans/${scanId}`);
    return response.data;
  },
};
