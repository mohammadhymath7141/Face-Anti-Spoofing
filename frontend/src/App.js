import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ModelAnalytics from './pages/ModelAnalytics';
import LiveDetection from './pages/LiveDetection';
import DatasetExplorer from './pages/DatasetExplorer';
import ModelComparison from './pages/ModelComparison';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="analytics" element={<ModelAnalytics />} />
          <Route path="detection" element={<LiveDetection />} />
          <Route path="dataset" element={<DatasetExplorer />} />
          <Route path="comparison" element={<ModelComparison />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;