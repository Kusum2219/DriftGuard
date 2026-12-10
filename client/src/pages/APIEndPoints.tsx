
import { useEffect, useMemo, useState } from 'react';
import { Network, RefreshCw, Search, Code2 } from 'lucide-react';

import Card from '../components/common/Card';
import PageHeader from '../components/layout/PageHeader';
import { useProjects } from '../hooks/useProjects';
import { monitoringService } from '../services/monitoringService';

export default function APIEndPoints() {
  const { projects } = useProjects();

  const [projectId, setProjectId] = useState('');
  const [endpoints, setEndpoints] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (projects.length > 0 && !projectId) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId]);

  const loadEndpoints = async () => {
    if (!projectId) {
      setEndpoints([]);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const data = await monitoringService.getProjectEndpoints(projectId);
      setEndpoints(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load endpoints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEndpoints();
  }, [projectId]);

  const filteredEndpoints = useMemo(() => {
    return endpoints.filter((endpoint) => {
      const matchesSearch =
        `${endpoint.method} ${endpoint.path} ${endpoint.routeFile || ''}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesMethod =
        methodFilter === 'ALL' || endpoint.method === methodFilter;

      return matchesSearch && matchesMethod;
    });
  }, [endpoints, search, methodFilter]);

  const methods = ['ALL', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

  return (
    <div>
      <PageHeader
        title="API Endpoints"
        description="Explore discovered backend routes and their contract versions."
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => void loadEndpoints()}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </Card>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm text-slate-500">Discovered Endpoints</p>
          <p className="mt-2 text-3xl font-bold">{endpoints.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Mapped Consumers</p>
          <p className="mt-2 text-3xl font-bold">
            {endpoints.reduce(
              (total, endpoint) => total + endpoint._count.consumers,
              0,
            )}
          </p>
        </Card>
      </div>

      <Card className="mt-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search endpoint or route file..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm"
            />
          </div>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            {methods.map((method) => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading endpoints...</p>
        ) : error ? (
          <p className="py-8 text-sm text-red-600">{error}</p>
        ) : filteredEndpoints.length === 0 ? (
          <div className="py-12 text-center">
            <Network size={34} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">No endpoints found</p>
            <p className="mt-1 text-sm text-slate-500">
              Select a project and scan its repository to discover routes.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-slate-500">
                  <th className="px-3 py-3">Method</th>
                  <th className="px-3 py-3">Endpoint</th>
                  <th className="px-3 py-3">Route file</th>
                  <th className="px-3 py-3">Latest version</th>
                  <th className="px-3 py-3">Consumers</th>
                  <th className="px-3 py-3">Changes</th>
                </tr>
              </thead>
              <tbody>
                {filteredEndpoints.map((endpoint) => (
                  <tr key={endpoint.id} className="border-b last:border-0">
                    <td className="px-3 py-4">
                      <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">
                        {endpoint.method}
                      </span>
                    </td>
                    <td className="px-3 py-4 font-medium text-slate-800">
                      {endpoint.path}
                    </td>
                    <td className="px-3 py-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Code2 size={13} /> {endpoint.routeFile || '—'}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      {endpoint.versions[0]?.version
                        ? `v${endpoint.versions[0].version}`
                        : '—'}
                    </td>
                    <td className="px-3 py-4">{endpoint._count.consumers}</td>
                    <td className="px-3 py-4">{endpoint._count.changes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
