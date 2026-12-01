
import { api } from './api';
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
} from '../types/project.types';

interface BackendProject {
  id: string;
  name: string;
  repositoryUrl: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

function formatProject(project: BackendProject): Project {
  return {
    ...project,
    status: 'connected',
  };
}

export const projectService = {
  async getAll(): Promise<Project[]> {
    const response = await api.get<BackendProject[]>('/projects');
    return response.data.map(formatProject);
  },

  async getById(id: string): Promise<Project> {
    const response = await api.get<BackendProject>(
      `/projects/${encodeURIComponent(id)}`,
    );

    return formatProject(response.data);
  },

  async create(input: CreateProjectInput): Promise<Project> {
    const response = await api.post<BackendProject>('/projects', input);
    return formatProject(response.data);
  },

  async update(
    id: string,
    input: UpdateProjectInput,
  ): Promise<Project> {
    const response = await api.patch<BackendProject>(
      `/projects/${encodeURIComponent(id)}`,
      input,
    );

    return formatProject(response.data);
  },

  async delete(id: string): Promise<void> {
    await api.delete<null>(`/projects/${encodeURIComponent(id)}`);
  },
};
