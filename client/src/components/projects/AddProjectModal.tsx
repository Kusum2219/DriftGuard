import { useState, type FormEvent } from 'react';
import { X, Github, Plus } from 'lucide-react';
import Button from '../common/Button';
import type { CreateProjectInput } from '../../types/project.types';

interface AddProjectModalProps {
  onClose: () => void;
  onAdd: (input: CreateProjectInput) => Promise<boolean>;
}

export default function AddProjectModal({
  onClose,
  onAdd,
}: AddProjectModalProps) {
  const [name, setName] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!name.trim() || !repositoryUrl.trim()) {
      setError('Project name and repository URL are required.');
      return;
    }

    try {
      const url = new URL(repositoryUrl.trim());

      if (
        !['github.com', 'www.github.com'].includes(url.hostname) ||
        url.pathname.split('/').filter(Boolean).length < 2
      ) {
        setError('Please enter a valid GitHub repository URL.');
        return;
      }
    } catch {
      setError('Please enter a valid repository URL.');
      return;
    }

    const success = await onAdd({
  name,
  repositoryUrl,
  description,
});
if (success) {
  onClose();
} else {
  setError('This GitHub repository is already connected.');
}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-project-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-3 inline-flex rounded-lg bg-blue-50 p-2 text-blue-600">
              <Github size={22} />
            </div>
            <h2
              id="add-project-title"
              className="text-xl font-semibold text-slate-900"
            >
              Connect a Project
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add a GitHub repository to your DriftGuard workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="project-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Project Name *
            </label>
            <input
              id="project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. E-commerce Platform"
              maxLength={80}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="repository-url"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              GitHub Repository URL *
            </label>
            <input
              id="repository-url"
              type="url"
              value={repositoryUrl}
              onChange={(event) => setRepositoryUrl(event.target.value)}
              placeholder="https://github.com/username/repository"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Briefly describe your project..."
              rows={3}
              maxLength={300}
              className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              <Plus size={16} />
              Add Project
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}