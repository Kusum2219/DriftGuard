import {
  LayoutDashboard,
  FolderKanban,
  Network,
  GitCompareArrows,
  AlertTriangle,
  ScanSearch,
  History,
  Settings,
} from 'lucide-react';

export const APP_NAME = 'DriftGuard';

export const navItems = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Projects',
    path: '/projects',
    icon: FolderKanban,
  },
  {
    label: 'API Endpoints',
    path: '/endpoints',
    icon: Network,
  },
  {
    label: 'Schema Analysis',
    path: '/schema-analysis',
    icon: ScanSearch,
  },
  {
    label: 'Breaking Changes',
    path: '/breaking-changes',
    icon: AlertTriangle,
  },
  {
    label: 'Consumer Mapping',
    path: '/consumer-mapping',
    icon: GitCompareArrows,
  },
  {
    label: 'Scan History',
    path: '/scan-history',
    icon: History,
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
  },
];