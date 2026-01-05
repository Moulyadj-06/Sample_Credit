import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import Dashboard from './pages/Dashboard';
import DataGeneration from './pages/DataGeneration';
import RiskAnalysis from './pages/RiskAnalysis';
import FraudDetection from './pages/FraudDetection';
import CreditRecommendations from './pages/CreditRecommendations';
import TransactionAnalytics from './pages/TransactionAnalytics';
import Reports from './pages/Reports';
import Sidebar from './components/Sidebar';
import '@/App.css';

function App() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-background text-foreground">
        <BrowserRouter>
          <div className="flex">
            <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} />
            <main className="flex-1 ml-0 lg:ml-64">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/data-generation" element={<DataGeneration />} />
                <Route path="/risk-analysis" element={<RiskAnalysis />} />
                <Route path="/fraud-detection" element={<FraudDetection />} />
                <Route path="/credit-recommendations" element={<CreditRecommendations />} />
                <Route path="/transaction-analytics" element={<TransactionAnalytics />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </div>
    </div>
  );
}

export default App;
