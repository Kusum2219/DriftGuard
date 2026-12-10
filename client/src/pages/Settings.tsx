
import { useState } from 'react';
import { Settings as SettingsIcon, Server, Github, Info } from 'lucide-react';

import Card from '../components/common/Card';
import PageHeader from '../components/layout/PageHeader';

export default function Settings() {
  const [apiUrl, setApiUrl] = useState(
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  );

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your DriftGuard workspace configuration."
      />

      <Card>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
            <Server size={22} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">Backend Configuration</h3>
            <p className="text-sm text-slate-500">
              API server connection details
            </p>
          </div>
        </div>

        <label className="mt-6 block text-sm font-medium text-slate-700">
          API Base URL
          <input
            value={apiUrl}
            onChange={(event) => setApiUrl(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5"
            readOnly
          />
        </label>

        <p className="mt-2 text-xs text-slate-500">
          Change this value in the client .env file using VITE_API_URL.
        </p>
      </Card>

      <Card className="mt-5">
        <div className="flex items-center gap-3">
          <Github size={22} className="text-slate-700" />
          <div>
            <h3 className="font-semibold text-slate-800">Repository Integration</h3>
            <p className="text-sm text-slate-500">
              Public GitHub repositories are currently supported.
            </p>
          </div>
        </div>
      </Card>

      <Card className="mt-5">
        <div className="flex items-center gap-3">
          <Info size={22} className="text-blue-600" />
          <div>
            <h3 className="font-semibold text-slate-800">About DriftGuard</h3>
            <p className="mt-1 text-sm text-slate-500">
              Consumer-aware API contract monitoring and change impact analysis.
            </p>
            <p className="mt-2 text-xs text-slate-400">
              DriftGuard · API Intelligence
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}