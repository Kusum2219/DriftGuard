import {
  FolderKanban,
  Network,
  AlertTriangle,
  ShieldCheck,
  ArrowUpRight,
  Activity,
} from 'lucide-react';

import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import PageHeader from '../components/layout/PageHeader';

const stats = [
  {
    title: 'Total Projects',
    value: '0',
    description: 'Projects connected',
    icon: FolderKanban,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    title: 'API Endpoints',
    value: '0',
    description: 'Endpoints discovered',
    icon: Network,
    color: 'bg-violet-50 text-violet-600',
  },
  {
    title: 'Breaking Changes',
    value: '0',
    description: 'Changes detected',
    icon: AlertTriangle,
    color: 'bg-red-50 text-red-600',
  },
  {
    title: 'Safe Contracts',
    value: '0',
    description: 'Contracts validated',
    icon: ShieldCheck,
    color: 'bg-emerald-50 text-emerald-600',
  },
];

export default function Dashboard() {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Get an overview of your API contracts and frontend dependencies."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {stat.description}
                  </p>
                </div>

                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">
                Contract Activity
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                API analysis overview
              </p>
            </div>
            <Badge variant="info">Overview</Badge>
          </div>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <Activity size={35} className="text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No contract activity yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-400">
              Connect a project and run your first scan to see API contract
              activity here.
            </p>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-900">Recent Activity</h3>
          <p className="mt-1 text-xs text-slate-500">
            Latest project events
          </p>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <div className="rounded-full bg-slate-100 p-3">
              <Activity size={22} className="text-slate-400" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-700">
              Nothing to show
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Your scan history will appear here.
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900">
              Start monitoring your API
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Add a project to discover endpoints and analyze API contracts.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
            Projects <ArrowUpRight size={16} />
          </div>
        </div>
      </Card>
    </div>
  );
}