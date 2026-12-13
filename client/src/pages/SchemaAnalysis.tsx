
import { useEffect, useState } from 'react';
import { Braces, GitCompareArrows, RefreshCw } from 'lucide-react';

import Card from '../components/common/Card';
import PageHeader from '../components/layout/PageHeader';
import { useProjects } from '../hooks/useProjects';
import { monitoringService } from '../services/monitoringService';

interface Endpoint {
  id: string;
  method: string;
  path: string;
}

interface ContractVersion {
  id: string;
  version: number;
  responseSchema: unknown;
  requestSchema?: unknown;
  statusCode?: number | null;
  createdAt: string;
}

export default function SchemaAnalysis() {
  const { projects } = useProjects();

  const [projectId, setProjectId] = useState('');
  const [endpointId, setEndpointId] = useState('');

  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [versions, setVersions] = useState<ContractVersion[]>([]);

  const [endpointsLoading, setEndpointsLoading] = useState(false);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');

  useEffect(() => {
    if (projects.length > 0 && !projectId) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId]);

  useEffect(() => {
    if (!projectId) {
      setEndpoints([]);
      setEndpointId('');
      setVersions([]);
      return;
    }

    let active = true;

    setEndpointsLoading(true);
    setError('');
    setEndpoints([]);
    setEndpointId('');
    setVersions([]);

    monitoringService
      .getProjectEndpoints(projectId)
      .then((data) => {
        if (!active) return;

        setEndpoints(data);
        if (data.length > 0) {
          setEndpointId(data[0].id);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to fetch endpoints.',
          );
        }
      })
      .finally(() => {
        if (active) setEndpointsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  useEffect(() => {
    if (!endpointId) {
      setVersions([]);
      return;
    }

    let active = true;

    setVersionsLoading(true);
    setError('');
    setVersions([]);

    monitoringService
      .getContractHistory(endpointId)
      .then((data) => {
        if (active) setVersions(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to fetch contract history.',
          );
        }
      })
      .finally(() => {
        if (active) setVersionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [endpointId]);

  const selectedEndpoint = endpoints.find(
    (endpoint) => endpoint.id === endpointId,
  );

  const currentVersion = versions[0];
  const previousVersion = versions[1];

  async function refreshVersions() {
    if (!endpointId) return;

    try {
      setRefreshing(true);
      setError('');

      const data = await monitoringService.getContractHistory(endpointId);
      setVersions(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Refresh failed.',
      );
    } finally {
      setRefreshing(false);
    }
  }

  const loading = endpointsLoading || versionsLoading;

  return (
    <div>
      <PageHeader
        title="Schema Analysis"
        description="Inspect API response contracts and compare their historical versions."
      />

      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Project
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5"
            >
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            API Endpoint
            <select
              value={endpointId}
              onChange={(e) => setEndpointId(e.target.value)}
              disabled={endpointsLoading || endpoints.length === 0}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 disabled:bg-slate-50"
            >
              <option value="">Select endpoint</option>
              {endpoints.map((endpoint) => (
                <option key={endpoint.id} value={endpoint.id}>
                  {endpoint.method} {endpoint.path}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      {error && (
        <Card>
          <p className="text-sm text-red-600">{error}</p>
        </Card>
      )}

      {loading ? (
        <Card>
          <p className="py-8 text-center text-sm text-slate-500">
            Loading contract data...
          </p>
        </Card>
      ) : error ? null : !selectedEndpoint ? (
        <Card>
          <div className="py-12 text-center">
            <Braces size={34} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">
              No API endpoints found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Select a project with discovered API endpoints.
            </p>
          </div>
        </Card>
      ) : versions.length === 0 ? (
        <Card>
          <div className="py-12 text-center">
            <Braces size={34} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">
              No contract versions yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Run a scan that discovers a response schema for this endpoint.
            </p>
          </div>
        </Card>
      ) : (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-sm text-slate-500">Endpoint</p>
              <p className="mt-2 font-bold">
                {selectedEndpoint.method} {selectedEndpoint.path}
              </p>
            </Card>

            <Card>
              <p className="text-sm text-slate-500">Latest Version</p>
              <p className="mt-2 text-2xl font-bold">
                v{currentVersion.version}
              </p>
            </Card>

            <Card>
              <p className="text-sm text-slate-500">HTTP Status</p>
              <p className="mt-2 text-2xl font-bold">
                {currentVersion.statusCode ?? '—'}
              </p>
            </Card>
          </div>

          {previousVersion && (
            <Card className="mt-5">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <GitCompareArrows size={19} />
                Contract Version Comparison
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Comparing v{previousVersion.version} with v
                {currentVersion.version}.
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-sm font-semibold">
                    Previous: v{previousVersion.version}
                  </p>
                  <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-emerald-300">
                    {JSON.stringify(
                      previousVersion.responseSchema,
                      null,
                      2,
                    )}
                  </pre>
                </div>

                <div>
                  <p className="mb-2 text-sm font-semibold">
                    Current: v{currentVersion.version}
                  </p>
                  <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-emerald-300">
                    {JSON.stringify(
                      currentVersion.responseSchema,
                      null,
                      2,
                    )}
                  </pre>
                </div>
              </div>
            </Card>
          )}

          <Card className="mt-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">
                All Contract Versions
              </h3>

              <button
                onClick={refreshVersions}
                disabled={refreshing}
                className="flex items-center gap-2 text-sm text-blue-600 disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? 'animate-spin' : ''}
                />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {versions.map((version) => (
                <div
                  key={version.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      Version {version.version}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(version.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span className="rounded-md bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    HTTP {version.statusCode ?? '—'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
