
import { useCallback, useEffect, useState } from 'react';
import { projectService } from '../services/projectService';
import type {
  CreateProjectInput,
  Project,
} from '../types/project.types';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const data = await projectService.getAll();
      setProjects(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch projects.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  const addProject = useCallback(
    async (input: CreateProjectInput) => {
      const project = await projectService.create(input);

      setProjects((current) => [project, ...current]);
      setError('');

      return project;
    },
    [],
  );

  const removeProject = useCallback(async (id: string) => {
    await projectService.delete(id);

    setProjects((current) =>
      current.filter((project) => project.id !== id),
    );
  }, []);

  return {
    projects,
    loading,
    error,
    addProject,
    removeProject,
    refreshProjects: fetchProjects,
  };
}
