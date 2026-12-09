
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function apiRequest<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'API request failed.');
  }

  return result.data as T;
}

export const monitoringService = {
  // Project scan history
  getProjectHistory(projectId: string) {
    return apiRequest<any>(
      `/projects/${projectId}/history`,
    );
  },

  // Endpoint contract versions
  getContractHistory(endpointId: string) {
    return apiRequest<any>(
      `/endpoints/${endpointId}/contracts`,
    );
  },

  // Endpoint changes
  getEndpointChanges(endpointId: string) {
    return apiRequest<any>(
      `/endpoints/${endpointId}/changes`,
    );
  },

  // Project consumers
  getProjectConsumers(projectId: string) {
    return apiRequest<any>(
      `/projects/${projectId}/consumers`,
    );
  },

  // Affected consumers
  getAffectedConsumers(scanId: string) {
    return apiRequest<any>(
      `/scans/${scanId}/affected-consumers`,
    );
  },

  // Complete project report
  getProjectReport(projectId: string) {
    return apiRequest<any>(
      `/projects/${projectId}/report`,
    );
  },

  // Individual scan report
  getScanReport(scanId: string) {
    return apiRequest<any>(
      `/scans/${scanId}/report`,
    );
  },
};
