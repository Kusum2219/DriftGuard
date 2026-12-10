
import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ShieldAlert, ShieldCheck, RefreshCw } from 'lucide-react';

import Card from '../components/common/Card';
import PageHeader from '../components/layout/PageHeader';
import { useProjects } from '../hooks/useProjects';
import { monitoringService } from '../services/monitoringService';

export default function BreakingChanges() {
  const { projects } = useProjects();

  const [projectId, setProjectId] = useState('');
  const [scans, setScans] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (projects?.length && !projectId) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId]);

  const loadChanges = async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      setError('');

      const report = await monitoringService.getProjectReport(projectId);
      setScans(report.scans ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load changes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadChanges();
  }, [projectId]);

  const changes = useMemo(() => {
    return scans.flatMap((scan) =>
      (scan.changes ?? []).map((change: any) => ({
        ...change,
        scanStartedAt: scan.startedAt,
      })),
    );
  }, [scans]);

  const filteredChanges = changes.filter(
    (change) => filter === 'ALL' || change.severity === filter,
  );

  const counts = {
    BREAKING: changes.filter((item) => item.severity === 'BREAKING').length,
    RISKY: changes.filter((item) => item.severity === 'RISKY').length,
    SAFE: changes.filter((item) => item.severity === 'SAFE').length,
  };

  return (
    <div>
      <PageHeader
        title="Breaking Changes"
        description="Review API contract changes and understand their impact."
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
            onClick={() => void loadChanges()}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </Card>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Breaking', value: counts.BREAKING, icon: ShieldAlert, color: 'text-red-600' },
          { label: 'Risky', value: counts.RISKY, icon: AlertTriangle, color: 'text-amber-600' },
          { label: 'Safe', value: counts.SAFE, icon: ShieldCheck, color: 'text-emerald-600' },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.label}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.label} Changes</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{item.value}</p>
                </div>
                <Icon size={25} className={item.color} />
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="mt-5">
        <div className="flex flex-wrap gap-2">
          {['ALL', 'BREAKING', 'RISKY', 'SAFE'].map((value) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                filter === value
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {value === 'ALL' ? 'All changes' : value}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading changes...</p>
        ) : error ? (
          <p className="py-8 text-sm text-red-600">{error}</p>
        ) : filteredChanges.length === 0 ? (
          <div className="py-12 text-center">
            <ShieldCheck size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">No changes found</p>
            <p className="mt-1 text-sm text-slate-500">
              Changes detected during scans will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filteredChanges.map((change) => (
              <div key={change.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-slate-800">
                    {change.endpoint?.method} {change.endpoint?.path}
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    change.severity === 'BREAKING'
                      ? 'bg-red-50 text-red-700'
                      : change.severity === 'RISKY'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    {change.severity}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-700">{change.description}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span>Type: {change.type}</span>
                  <span>Field: {change.fieldPath || '—'}</span>
                  <span>{new Date(change.detectedAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
