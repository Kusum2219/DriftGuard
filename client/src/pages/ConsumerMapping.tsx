
import { useEffect, useMemo, useState } from 'react';
import { Code2, FileCode, RefreshCw, Search } from 'lucide-react';

import Card from '../components/common/Card';
import PageHeader from '../components/layout/PageHeader';
import { useProjects } from '../hooks/useProjects';
import { monitoringService } from '../services/monitoringService';

export default function ConsumerMapping() {
  const { projects } = useProjects();

  const [projectId, setProjectId] = useState('');
  const [consumers, setConsumers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadConsumers = async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      setError('');

      const data = await monitoringService.getProjectConsumers(projectId);
      setConsumers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load consumers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projects?.length && !projectId) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId]);

  useEffect(() => {
    void loadConsumers();
  }, [projectId]);

  const filteredConsumers = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return consumers;

    return consumers.filter((consumer) =>
      [
        consumer.filePath,
        consumer.apiUrl,
        consumer.httpMethod,
        consumer.endpoint?.path,
        consumer.endpoint?.method,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [consumers, search]);

  const uniqueFiles = new Set(consumers.map((item) => item.filePath)).size;

  return (
    <div>
      <PageHeader
        title="Consumer Mapping"
        description="Find frontend files and API calls connected to your backend endpoints."
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="">Select project</option>
            {projects?.map((project: any) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => void loadConsumers()}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </Card>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Card>
          <div className="flex items-center gap-3">
            <Code2 className="text-blue-600" size={25} />
            <div>
              <p className="text-sm text-slate-500">Matched API Calls</p>
              <p className="text-2xl font-bold">{consumers.length}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <FileCode className="text-violet-600" size={25} />
            <div>
              <p className="text-sm text-slate-500">Frontend Files</p>
              <p className="text-2xl font-bold">{uniqueFiles}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search file, API URL or method..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading consumers...</p>
        ) : error ? (
          <p className="py-8 text-sm text-red-600">{error}</p>
        ) : filteredConsumers.length === 0 ? (
          <div className="py-12 text-center">
            <FileCode size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">No consumers found</p>
            <p className="mt-1 text-sm text-slate-500">
              Matched frontend API calls will appear here after a scan.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-slate-500">
                  <th className="px-3 py-3">Frontend file</th>
                  <th className="px-3 py-3">API endpoint</th>
                  <th className="px-3 py-3">Method</th>
                  <th className="px-3 py-3">Line</th>
                  <th className="px-3 py-3">Usage</th>
                </tr>
              </thead>
              <tbody>
                {filteredConsumers.map((consumer) => (
                  <tr key={consumer.id} className="border-b last:border-0">
                    <td className="px-3 py-4 font-medium text-slate-700">
                      {consumer.filePath}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {consumer.apiUrl || consumer.endpoint?.path}
                    </td>
                    <td className="px-3 py-4">
                      {consumer.httpMethod || consumer.endpoint?.method || '—'}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {consumer.lineNumber ?? '—'}
                    </td>
                    <td className="px-3 py-4 text-slate-600">
                      {consumer.usageType || '—'}
                    </td>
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
