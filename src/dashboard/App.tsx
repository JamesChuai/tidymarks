import { HashRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './routes/HomePage';
import { DiagnosisPage } from './routes/DiagnosisPage';
import { PlanPage } from './routes/PlanPage';
import { ExecutePage } from './routes/ExecutePage';
import { HealingPage } from './routes/HealingPage';
import { SettingsPage } from './routes/SettingsPage';
import { NavBar } from './components/shared/NavBar';

export function App() {
  return (
    <HashRouter>
      <div className="min-h-screen bg-surface-50">
        <NavBar />
        <main className="max-w-4xl mx-auto">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/diagnosis" element={<DiagnosisPage />} />
            <Route path="/plan" element={<PlanPage />} />
            <Route path="/execute" element={<ExecutePage />} />
            <Route path="/healing" element={<HealingPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}
