
import { useEffect, useState } from 'react';
import { Clock, RefreshCw, GitBranch, CheckCircle, XCircle } from 'lucide-react';

import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import PageHeader from '../components/layout/PageHeader';
import Loader from '../components/common/Loader';
import { useProjects } from '../hooks/useProjects';
import { monitoringService } from '../services/monitoringService';

export default function ScanHistory() {
  const { projects } = useProjects();
  const [projectId, setProjectId] = useState('');
  const [scans, setScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (projects?.length && !projectId) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId]);

  useEffect(() => {
    if (!projectId) return;

    let active = true;
    setLoading(true);
    setError('');

    monitoringService.getProjectHistory(projectId)
      .then((data) => {
        if (active) setScans(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const statusIcon = (status: string) => {
    if (status === 'COMPLETED') return <CheckCircle size={17} />;
    if (status === 'FAILED') return <XCircle size={17} />;
    return <Clock size={17} />;
  };

  return (
    <div>
      <PageHeader
        title="Scan History"
        description="Track repository scans, detected endpoints and contract changes."
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-medium text-slate-700">
            Select project
            <select
              className="ml-3 rounded-lg border border-slate-200 px-3 py-2"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              <option value="">Select project</option>
              {projects?.map((project: any) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>

          <button
            onClick={() => {
              if (projectId) {
                setLoading(true);
                monitoringService.getProjectHistory(projectId)
                  .then(setScans)
                  .catch((err) => setError(err.message))
                  .finally(() => setLoading(false));
              }
            }}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </Card>

      {loading ? (
        <div className="py-10"><Loader /></div>
      ) : error ? (
        <Card><p className="text-sm text-red-600">{error}</p></Card>
      ) : scans.length === 0 ? (
        <Card>
          <div className="py-10 text-center">
            <Clock className="mx-auto text-slate-300" size={32} />
            <p className="mt-3 font-medium text-slate-700">No scans yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Run a repository scan to see its history here.
            </p>
          </div>
        </Card>
      ) : (
        <div className="mt-5 space-y-3">
          {scans.map((scan) => (
            <Card key={scan.id}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    {statusIcon(scan.status)}
                    <span className="font-semibold text-slate-800">
                      Repository Scan
                    </span>
                    <Badge variant={
                      scan.status === 'COMPLETED' ? 'success' :
                      scan.status === 'FAILED' ? 'danger' : 'info'
                    }>
                      {scan.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {new Date(scan.startedAt).toLocaleString()}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <GitBranch size={13} />
                    {scan.branch || 'Unknown branch'} · {scan.commitHash?.slice(0, 8) || 'No commit'}
                  </p>
                </div>

                <div className="flex gap-6 text-sm">
                  <div>
                    <p className="text-xl font-bold">{scan.endpointsDiscovered}</p>
                    <p className="text-xs text-slate-500">Endpoints</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold">{scan.changesDetected}</p>
                    <p className="text-xs text-slate-500">Changes</p>
                  </div>
                </div>
              </div>

              {scan.errorMessage && (
                <p className="mt-3 text-sm text-red-600">{scan.errorMessage}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
