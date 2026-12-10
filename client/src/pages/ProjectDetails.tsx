
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Github,
  ExternalLink,
  CalendarDays,
  RefreshCw,
  Play,
  Network,
  GitBranch,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import PageHeader from '../components/layout/PageHeader';

import { projectService } from '../services/projectService';
import { useScan } from '../hooks/useScan';
import type { Project } from '../types/project.types';

function getStatusStyle(status?: string) {
  switch (status) {
    case 'COMPLETED':
      return 'bg-green-50 text-green-700';
    case 'RUNNING':
      return 'bg-blue-50 text-blue-700';
    case 'PENDING':
      return 'bg-amber-50 text-amber-700';
    case 'FAILED':
      return 'bg-red-50 text-red-700';
    default:
      return 'bg-slate-100 text-slate-600';
  }
}

export default function ProjectDetails() {
  const { id } = useParams<{ id: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const {
    latestScan,
    loading: scanLoading,
    starting,
    error: scanError,
    startScan,
    refreshScan,
  } = useScan(id);

  useEffect(() => {
    let isActive = true;

    async function fetchProject() {
      if (!id) {
        setError('Invalid project ID.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const data = await projectService.getById(id);

        if (isActive) {
          setProject(data);
        }
      } catch (err) {
        if (isActive) {
          setProject(null);
          setError(
            err instanceof Error ? err.message : 'Unable to load project.',
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    void fetchProject();

    return () => {
      isActive = false;
    };
  }, [id]);

  const handleStartScan = async () => {
    try {
      await startScan();
    } catch {
      // Error is displayed by the scan section.
    }
  };

  if (loading) {
    return <Loader text="Loading project details..." fullScreen />;
  }

  if (!project) {
    return (
      <div>
        <PageHeader
          title="Project not found"
          description={
            error || 'This project does not exist or may have been deleted.'
          }
        />

        <Link to="/projects">
          <Button variant="outline">
            <ArrowLeft size={16} />
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const scanStatus = latestScan?.status;
  const isScanning =
    scanStatus === 'PENDING' || scanStatus === 'RUNNING';

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        description="Project overview, repository information and API monitoring."
        action={
          <Link to="/projects">
            <Button variant="outline">
              <ArrowLeft size={16} />
              All Projects
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              Project Information
            </h3>
            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              Connected
            </span>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Project Name
              </p>
              <p className="mt-1 font-medium text-slate-800">
                {project.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Description
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {project.description || 'No description provided.'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Repository
              </p>
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-2 break-all text-sm text-blue-600 hover:underline"
              >
                <Github size={16} />
                {project.repositoryUrl}
                <ExternalLink size={14} />
              </a>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-slate-400">
                Date Added
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                <CalendarDays size={15} />
                {new Date(project.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-900">
            Scan Summary
          </h3>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Scan Status</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(scanStatus)}`}
              >
                {scanStatus || 'NOT SCANNED'}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Endpoints</span>
              <span className="font-semibold text-slate-800">
                {latestScan?.endpointsDiscovered ?? 0}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Changes Detected</span>
              <span className="font-semibold text-slate-800">
                {latestScan?.changesDetected ?? 0}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Last Scan</span>
              <span className="text-right text-xs font-medium text-slate-700">
                {latestScan
                  ? new Date(latestScan.startedAt).toLocaleString('en-IN')
                  : '—'}
              </span>
            </div>
          </div>

          {latestScan?.errorMessage && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {latestScan.errorMessage}
            </p>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-900">
              Repository Analysis
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Scan your GitHub repository to discover API endpoints and
              analyze contract changes.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => void refreshScan()}
              disabled={scanLoading || starting}
            >
              <RefreshCw size={16} />
              Refresh
            </Button>

            <Button
              onClick={() => void handleStartScan()}
              disabled={starting || isScanning}
            >
              <Play size={16} />
              {starting
                ? 'Starting...'
                : isScanning
                  ? 'Scan in Progress'
                  : 'Start Scan'}
            </Button>
          </div>
        </div>

        {scanError && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {scanError}
          </p>
        )}

        {isScanning && (
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4">
            <RefreshCw size={19} className="animate-spin text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-blue-800">
                Repository scan is running
              </p>
              <p className="mt-1 text-xs text-blue-700">
                The scan status refreshes automatically.
              </p>
            </div>
          </div>
        )}

        {scanStatus === 'COMPLETED' && (
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-green-100 bg-green-50 p-4">
            <CheckCircle2 size={20} className="text-green-600" />
            <div>
              <p className="text-sm font-semibold text-green-800">
                Scan completed successfully
              </p>
              <p className="mt-1 text-xs text-green-700">
                {latestScan?.endpointsDiscovered ?? 0} endpoints discovered.
              </p>
            </div>
          </div>
        )}

        {scanStatus === 'FAILED' && (
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-red-100 bg-red-50 p-4">
            <XCircle size={20} className="text-red-600" />
            <div>
              <p className="text-sm font-semibold text-red-800">
                Scan failed
              </p>
              <p className="mt-1 text-xs text-red-700">
                Check the error message above and try again.
              </p>
            </div>
          </div>
        )}

        {!latestScan && !scanLoading && (
          <div className="mt-5 rounded-lg border border-dashed border-slate-200 p-6 text-center">
            <Network size={30} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No scan available yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Start your first repository scan to discover API endpoints.
            </p>
          </div>
        )}

        {latestScan && (
          <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4">
              <Network size={18} className="text-blue-600" />
              <p className="mt-2 text-xs text-slate-500">
                Discovered Endpoints
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {latestScan.endpointsDiscovered}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <AlertTriangle size={18} className="text-amber-600" />
              <p className="mt-2 text-xs text-slate-500">
                Changes Detected
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {latestScan.changesDetected}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <GitBranch size={18} className="text-purple-600" />
              <p className="mt-2 text-xs text-slate-500">Branch</p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                {latestScan.branch || 'Not available'}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
