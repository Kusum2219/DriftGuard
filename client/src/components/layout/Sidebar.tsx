import { NavLink } from 'react-router-dom';
import { ShieldCheck, ChevronLeft } from 'lucide-react';
import { navItems, APP_NAME } from '../../utils/constants';

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
        <div className="rounded-lg bg-blue-600 p-2 text-white">
          <ShieldCheck size={21} />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            {APP_NAME}
          </h1>
          <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
            API Intelligence
          </p>
        </div>
      </div>

      <div className="px-4 pt-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-200 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
            DG
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">
              Developer
            </p>
            <p className="text-xs text-slate-500">Free workspace</p>
          </div>
          <ChevronLeft size={16} className="text-slate-400" />
        </div>
      </div>
    </aside>
  );
}