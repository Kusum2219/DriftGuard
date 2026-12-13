
import { useEffect, useState } from 'react';
import {
  FolderKanban,
  Network,
  AlertTriangle,
  ShieldCheck,
  Activity,
  ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import Card from '../components/common/Card';
import PageHeader from '../components/layout/PageHeader';
import { useProjects } from '../hooks/useProjects';
import { monitoringService } from '../services/monitoringService';

interface DashboardSummary {
  totalProjects: number;
  totalScans: number;
  completedScans: number;
  failedScans: number;
  totalEndpoints: number;
  breaking: number;
  safe: number;
  risky: number;
  totalChanges: number;
  recentScans: any[];
}

interface ProjectReport {
  project: {
    id: string;
    name: string;
  };
  summary: {
    totalScans: number;
    completedScans: number;
    failedScans: number;
    totalEndpoints: number;
    breaking: number;
    safe: number;
    risky: number;
    totalChanges: number;
  };
  scans?: any[];
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { projects, loading: projectsLoading } = useProjects();

  const [summary, setSummary] = useState<DashboardSummary>({
    totalProjects: 0,
    totalScans: 0,
    completedScans: 0,
    failedScans: 0,
    totalEndpoints: 0,
    breaking: 0,
    safe: 0,
    risky: 0,
    totalChanges: 0,
    recentScans: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      if (projectsLoading) return;

      try {
        setLoading(true);
        setError('');

        const reports: ProjectReport[] = await Promise.all(
          projects.map((project) =>
            monitoringService.getProjectReport(project.id),
          ),
        );

        if (!active) return;

        const combined = reports.reduce(
          (result, report) => {
            const stats = report.summary;

            return {
              totalScans: result.totalScans + (stats.totalScans ?? 0),
              completedScans:
                result.completedScans + (stats.completedScans ?? 0),
              failedScans:
                result.failedScans + (stats.failedScans ?? 0),
              totalEndpoints:
                result.totalEndpoints + (stats.totalEndpoints ?? 0),
              breaking: result.breaking + (stats.breaking ?? 0),
              safe: result.safe + (stats.safe ?? 0),
              risky: result.risky + (stats.risky ?? 0),
              totalChanges:
                result.totalChanges + (stats.totalChanges ?? 0),
              recentScans: [
                ...result.recentScans,
                ...(report.scans ?? []).map((scan: any) => ({
                  ...scan,
                  projectName: report.project.name,
                })),
              ],
            };
          },
          {
            totalScans: 0,
            completedScans: 0,
            failedScans: 0,
            totalEndpoints: 0,
            breaking: 0,
            safe: 0,
            risky: 0,
            totalChanges: 0,
            recentScans: [] as any[],
          },
        );

        setSummary({
          totalProjects: projects.length,
          ...combined,
          recentScans: combined.recentScans
            .sort(
              (a: any, b: any) =>
                new Date(b.startedAt).getTime() -
                new Date(a.startedAt).getTime(),
            )
            .slice(0, 5),
        });
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load dashboard statistics.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, [projects, projectsLoading]);

  const stats = [
    {
      title: 'Total Projects',
      value: summary.totalProjects,
      description: 'Connected repositories',
      icon: FolderKanban,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'API Endpoints',
      value: summary.totalEndpoints,
      description: 'Discovered endpoints',
      icon: Network,
      color: 'bg-violet-50 text-violet-600',
    },
    {
      title: 'Breaking Changes',
      value: summary.breaking,
      description: 'Potentially incompatible changes',
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-600',
    },
    {
      title: 'Safe Changes',
      value: summary.safe,
      description: 'Compatible changes',
      icon: ShieldCheck,
      color: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Monitor API contracts, changes and frontend dependencies."
      />

      {error && (
        <Card>
          <p className="text-sm text-red-600">{error}</p>
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold text-slate-900">
                    {loading ? '—' : stat.value}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {stat.description}
                  </p>
                </div>
                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">
                Contract Activity
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Change classification overview
              </p>
            </div>
            <button
              onClick={() => navigate('/breaking-changes')}
              className="text-sm font-medium text-blue-600"
            >
              View changes
            </button>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Loading statistics...
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {[
                {
                  label: 'Breaking',
                  value: summary.breaking,
                  color: 'bg-red-500',
                },
                {
                  label: 'Risky',
                  value: summary.risky,
                  color: 'bg-amber-500',
                },
                {
                  label: 'Safe',
                  value: summary.safe,
                  color: 'bg-emerald-500',
                },
              ].map((item) => {
                const percentage = summary.totalChanges
                  ? (item.value / summary.totalChanges) * 100
                  : 0;

                return (
                  <div key={item.label}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        {item.label}
                      </span>
                      <span className="text-slate-500">{item.value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-900">Recent Scans</h3>
          <p className="mt-1 text-xs text-slate-500">
            Latest repository activity
          </p>

          {loading ? (
            <p className="py-8 text-sm text-slate-500">Loading...</p>
          ) : summary.recentScans.length === 0 ? (
            <div className="flex min-h-52 flex-col items-center justify-center text-center">
              <Activity size={28} className="text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No scans yet
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {summary.recentScans.map((scan: any) => (
                <div
                  key={scan.id}
                  className="border-b border-slate-100 pb-3 last:border-0"
                >
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {scan.projectName}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(scan.startedAt).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {scan.endpointsDiscovered} endpoints ·{' '}
                    {scan.changesDetected} changes
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900">
              Start monitoring your API
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Connect a repository and discover its API contracts.
            </p>
          </div>

          <button
            onClick={() => navigate('/projects')}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white"
          >
            View Projects <ArrowUpRight size={16} />
          </button>
        </div>
      </Card>
    </div>
  );
}
