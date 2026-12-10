
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import MainLayout from './components/layout/MainLayout';

import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import APIEndPoints from './pages/APIEndPoints';
import SchemaAnalysis from './pages/SchemaAnalysis';
import BreakingChanges from './pages/BreakingChanges';
import ConsumerMapping from './pages/ConsumerMapping';
import ScanHistory from './pages/ScanHistory';
import Settings from './pages/Settings';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />

          <Route path="/endpoints" element={<APIEndPoints />} />
          <Route path="/schema-analysis" element={<SchemaAnalysis />} />
          <Route path="/breaking-changes" element={<BreakingChanges />} />
          <Route path="/consumer-mapping" element={<ConsumerMapping />} />
          <Route path="/scan-history" element={<ScanHistory />} />
          <Route path="/settings" element={<Settings />} />

          <Route path="*" element={<PlaceholderPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;