
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Github,
  ExternalLink,
  CalendarDays,
} from 'lucide-react';

import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import PageHeader from '../components/layout/PageHeader';

import { projectService } from '../services/projectService';
import type { Project } from '../types/project.types';

export default function ProjectDetails() {
  const { id } = useParams<{ id: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  if (loading) {
    return <Loader text="Loading project details..." fullScreen />;
  }

  if (!project) {
    return (
      <div>
        <PageHeader
          title="Project not found"
          description={error || 'This project does not exist or may have been deleted.'}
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

  return (
    <div>
      <PageHeader
        title={project.name}
        description="Project overview and repository information."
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
            <Badge variant="success">Connected</Badge>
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
            Analysis Summary
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            API endpoint discovery, contract analysis and frontend consumer
            mapping will be available after the scanning engine is connected.
          </p>

          <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Endpoints</span>
              <span className="font-medium text-slate-800">Not scanned</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Last scan</span>
              <span className="font-medium text-slate-800">—</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
