import { useCallback, useState } from 'react';
import { projectService } from '../services/projectService';
import type { CreateProjectInput, Project } from '../types/project.types';

function normalizeRepositoryUrl(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(() =>
    projectService.getAll(),
  );

  const addProject = useCallback((input: CreateProjectInput) => {
    const normalizedUrl = normalizeRepositoryUrl(input.repositoryUrl);

    const alreadyExists = projectService.getAll().some(
      (project) =>
        normalizeRepositoryUrl(project.repositoryUrl) === normalizedUrl,
    );

    if (alreadyExists) {
      throw new Error('This GitHub repository is already connected.');
    }

    const project = projectService.create(input);
    setProjects((current) => [project, ...current]);

    return project;
  }, []);

  const removeProject = useCallback((id: string) => {
    projectService.delete(id);
    setProjects((current) => current.filter((project) => project.id !== id));
  }, []);

  return {
    projects,
    addProject,
    removeProject,
  };
}