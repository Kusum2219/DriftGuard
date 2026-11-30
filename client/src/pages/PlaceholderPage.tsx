import { useLocation } from 'react-router-dom';
import Card from '../components/common/Card';
import PageHeader from '../components/layout/PageHeader';

const pageDetails: Record<string, { title: string; description: string }> = {
  '/projects': {
    title: 'Projects',
    description: 'Manage repositories connected to DriftGuard.',
  },
  '/endpoints': {
    title: 'API Endpoints',
    description: 'Explore discovered API endpoints and their contracts.',
  },
  '/schema-analysis': {
    title: 'Schema Analysis',
    description: 'Inspect and compare API response schemas.',
  },
  '/breaking-changes': {
    title: 'Breaking Changes',
    description: 'Identify potentially incompatible API changes.',
  },
  '/consumer-mapping': {
    title: 'Consumer Mapping',
    description: 'Find frontend components affected by API changes.',
  },
  '/scan-history': {
    title: 'Scan History',
    description: 'Review previous scans and analysis results.',
  },
  '/settings': {
    title: 'Settings',
    description: 'Configure your DriftGuard workspace.',
  },
};

export default function PlaceholderPage() {
  const { pathname } = useLocation();
  const page = pageDetails[pathname] ?? {
    title: 'Page not found',
    description: 'The requested page does not exist.',
  };

  return (
    <div>
      <PageHeader title={page.title} description={page.description} />

      <Card>
        <div className="flex min-h-64 flex-col items-center justify-center text-center">
          <h3 className="font-semibold text-slate-800">
            Module under development
          </h3>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            This section will be implemented in the upcoming development
            phase.
          </p>
        </div>
      </Card>
    </div>
  );
}