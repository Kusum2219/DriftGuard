import { BrowserRouter, Routes, Route } from 'react-router-dom';

import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />

          <Route path="/endpoints" element={<PlaceholderPage />} />
          <Route path="/schema-analysis" element={<PlaceholderPage />} />
          <Route path="/breaking-changes" element={<PlaceholderPage />} />
          <Route path="/consumer-mapping" element={<PlaceholderPage />} />
          <Route path="/scan-history" element={<PlaceholderPage />} />
          <Route path="/settings" element={<PlaceholderPage />} />

          <Route path="*" element={<PlaceholderPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;