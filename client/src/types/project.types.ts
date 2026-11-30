export interface Project {
  id: string;
  name: string;
  repositoryUrl: string;
  description: string;
  createdAt: string;
  status: 'connected';
}

export interface CreateProjectInput {
  name: string;
  repositoryUrl: string;
  description: string;
}