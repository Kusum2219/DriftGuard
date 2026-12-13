
import { api } from './api';

export const monitoringService = {
  // Project scan history
  getProjectHistory(projectId: string) {
    return api
      .get<any[]>(`/projects/${projectId}/history`)
      .then((res) => res.data);
  },

  // Contract version history
  getContractHistory(endpointId: string) {
    return api
      .get<any[]>(`/endpoints/${endpointId}/contracts`)
      .then((res) => res.data);
  },

  // Changes for an endpoint
  getEndpointChanges(endpointId: string) {
    return api
      .get<any[]>(`/endpoints/${endpointId}/changes`)
      .then((res) => res.data);
  },

  // All consumers mapped in a project
  getProjectConsumers(projectId: string) {
    return api
      .get<any[]>(`/projects/${projectId}/consumers`)
      .then((res) => res.data);
  },

  // Consumers affected by breaking changes
  getAffectedConsumers(scanId: string) {
    return api
      .get<any>(`/scans/${scanId}/affected-consumers`)
      .then((res) => res.data);
  },

  // Complete project report
  getProjectReport(projectId: string) {
    return api
      .get<any>(`/projects/${projectId}/report`)
      .then((res) => res.data);
  },

  // Individual scan report
  getScanReport(scanId: string) {
    return api
      .get<any>(`/scans/${scanId}/report`)
      .then((res) => res.data);
  },

  // Discovered project endpoints
  getProjectEndpoints(projectId: string) {
    return api
      .get<any[]>(`/projects/${projectId}/endpoints`)
      .then((res) => res.data);
  },

  // Endpoint details
  getEndpointDetails(endpointId: string) {
    return api
      .get<any>(`/endpoints/${endpointId}/details`)
      .then((res) => res.data);
  },

  // Consumers of a single endpoint
  getEndpointConsumers(endpointId: string) {
    return api
      .get<any[]>(`/endpoints/${endpointId}/consumers`)
      .then((res) => res.data);
  },
};
