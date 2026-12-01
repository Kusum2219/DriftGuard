
import { useState } from 'react';
import { Plus, FolderKanban } from 'lucide-react';

import PageHeader from '../components/layout/PageHeader';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import Loader from '../components/common/Loader';
import AddProjectModal from '../components/projects/AddProjectModal';
import ProjectCard from '../components/projects/ProjectCard';

import { useProjects } from '../hooks/useProjects';
import type { CreateProjectInput } from '../types/project.types';

export default function Projects() {
  const {
    projects,
    loading,
    error: fetchError,
    addProject,
    removeProject,
  } = useProjects();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');

  const handleAddProject = async (
    input: CreateProjectInput,
  ): Promise<boolean> => {
    try {
      await addProject(input);
      setError('');
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to add project.',
      );
      return false;
    }
  };

  const handleDeleteProject = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project?',
    );

    if (!confirmed) return;

    try {
      await removeProject(id);
      setError('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete project.',
      );
    }
  };

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Connect and manage repositories monitored by DriftGuard."
        action={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus size={17} />
            Add Project
          </Button>
        }
      />

      {(error || fetchError) && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {error || fetchError}
        </p>
      )}

      <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
        <FolderKanban size={17} />
        <span>
          {projects.length} {projects.length === 1 ? 'project' : 'projects'}
        </span>
      </div>

      {loading ? (
        <Loader text="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects connected"
          description="Connect your first GitHub repository to start monitoring API contracts and frontend dependencies."
          actionLabel="Add Your First Project"
          onAction={() => setIsModalOpen(true)}
          icon={<FolderKanban size={28} />}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={handleDeleteProject}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <AddProjectModal
          onClose={() => setIsModalOpen(false)}
          onAdd={handleAddProject}
        />
      )}
    </div>
  );
}
