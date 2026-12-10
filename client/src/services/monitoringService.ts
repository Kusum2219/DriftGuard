
import { api } from './api';

export const monitoringService = {
  getProjectHistory(projectId: string) {
    return api.get<any>(`/projects/${projectId}/history`)
      .then((res) => res.data);
  },

  getContractHistory(endpointId: string) {
    return api.get<any>(`/endpoints/${endpointId}/contracts`)
      .then((res) => res.data);
  },

  getEndpointChanges(endpointId: string) {
    return api.get<any>(`/endpoints/${endpointId}/changes`)
      .then((res) => res.data);
  },

  getProjectConsumers(projectId: string) {
    return api.get<any>(`/projects/${projectId}/consumers`)
      .then((res) => res.data);
  },

  getAffectedConsumers(scanId: string) {
    return api.get<any>(`/scans/${scanId}/affected-consumers`)
      .then((res) => res.data);
  },

  getProjectReport(projectId: string) {
    return api.get<any>(`/projects/${projectId}/report`)
      .then((res) => res.data);
  },

  getScanReport(scanId: string) {
    return api.get<any>(`/scans/${scanId}/report`)
      .then((res) => res.data);
  },

  getProjectEndpoints(projectId: string) {
    return api.get<any>(`/projects/${projectId}/endpoints`)
      .then((res) => res.data);
  },

  getEndpointDetails(endpointId: string) {
    return api.get<any>(`/endpoints/${endpointId}/details`)
      .then((res) => res.data);
  },
};
