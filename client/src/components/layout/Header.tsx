import { Bell, Search } from 'lucide-react';

export default function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div>
        <p className="text-sm font-medium text-slate-700">
          API Contract Monitoring
        </p>
        <p className="text-xs text-slate-400">
          Monitor changes. Protect consumers.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 sm:flex">
          <Search size={16} className="text-slate-400" />
          <span className="text-xs text-slate-400">
            Search coming soon
          </span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={19} />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-white">
          DG
        </div>
      </div>
    </header>
  );
}