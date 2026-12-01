export interface Project {
  id: string;
  name: string;
  repositoryUrl: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  status: 'connected';
}

export interface CreateProjectInput {
  name: string;
  repositoryUrl: string;
  description: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
}
