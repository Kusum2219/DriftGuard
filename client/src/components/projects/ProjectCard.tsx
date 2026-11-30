import { Link } from 'react-router-dom';
import { Github, ExternalLink, Trash2, CalendarDays } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import type { Project } from '../../types/project.types';

interface ProjectCardProps {
  project: Project;
  onDelete: (id: string) => void;
}

export default function ProjectCard({
  project,
  onDelete,
}: ProjectCardProps) {
  const formattedDate = new Date(project.createdAt).toLocaleDateString(
    'en-IN',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    },
  );

  return (
    <Card className="transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="rounded-lg bg-slate-100 p-2.5 text-slate-700">
          <Github size={22} />
        </div>
        <Badge variant="success">Connected</Badge>
      </div>

      <h3 className="mt-4 truncate font-semibold text-slate-900">
        {project.name}
      </h3>

      <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
        {project.description || 'No description provided.'}
      </p>

      <a
        href={project.repositoryUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-4 flex items-center gap-2 truncate text-xs text-blue-600 hover:underline"
      >
        <Github size={14} />
        <span className="truncate">{project.repositoryUrl}</span>
        <ExternalLink size={13} className="shrink-0" />
      </a>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
        <CalendarDays size={14} />
        Added {formattedDate}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Link
          to={`/projects/${project.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          View Details
        </Link>

        <Button
          variant="outline"
          size="sm"
          aria-label={`Delete ${project.name}`}
          onClick={() => onDelete(project.id)}
        >
          <Trash2 size={14} />
          Delete
        </Button>
      </div>
    </Card>
  );
}