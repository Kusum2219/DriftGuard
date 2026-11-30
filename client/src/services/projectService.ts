import type { Project, CreateProjectInput } from '../types/project.types';

const STORAGE_KEY = 'driftguard_projects';

export const projectService = {
  getAll(): Project[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as Project[]) : [];
    } catch {
      return [];
    }
  },

  getById(id: string): Project | undefined {
    return this.getAll().find((project) => project.id === id);
  },

  create(input: CreateProjectInput): Project {
    const projects = this.getAll();

    const project: Project = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      repositoryUrl: input.repositoryUrl.trim(),
      description: input.description.trim(),
      createdAt: new Date().toISOString(),
      status: 'connected',
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([project, ...projects]),
    );

    return project;
  },

  delete(id: string): void {
    const projects = this.getAll().filter((project) => project.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  },
};