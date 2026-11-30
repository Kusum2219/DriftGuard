import { BrowserRouter, Routes, Route } from 'react-router-dom';

import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          {/* Dashboard */}
          <Route path="/" element={<Dashboard />} />

          {/* Application Modules */}
          <Route path="/projects" element={<PlaceholderPage />} />
          <Route path="/endpoints" element={<PlaceholderPage />} />
          <Route path="/schema-analysis" element={<PlaceholderPage />} />
          <Route path="/breaking-changes" element={<PlaceholderPage />} />
          <Route path="/consumer-mapping" element={<PlaceholderPage />} />
          <Route path="/scan-history" element={<PlaceholderPage />} />
          <Route path="/settings" element={<PlaceholderPage />} />

          {/* Fallback */}
          <Route path="*" element={<PlaceholderPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;