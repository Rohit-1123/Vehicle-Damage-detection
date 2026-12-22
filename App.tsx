import React, { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { ImageUploader } from './components/ImageUploader';
import { Dashboard } from './components/Dashboard';
import { AuthForms } from './components/AuthForms';
import { History } from './components/History';
import { HowItWorksModal } from './components/HowItWorksModal';
import { analyzeVehicleImage, toJpeg } from './services/analysis';
import { loadHistory, loadUser, saveHistory, saveUser } from './services/storage';
import { DamageReport, User, ViewType } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [user, setUser] = useState<User | null>(loadUser);
  const [history, setHistory] = useState<DamageReport[]>(() => (user ? loadHistory(user) : []));
  const [report, setReport] = useState<DamageReport | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  // The running analysis. Aborting it means a late answer can never replace a newer report.
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  const clearReport = () => {
    running.current?.abort();
    setAnalyzing(false);
    setReport(null);
    setCurrentImage(null);
    setError(null);
    setNotice(null);
  };

  const handleReset = () => {
    clearReport();
    setCurrentView('home');
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    saveUser(newUser);
    setHistory(loadHistory(newUser));
    handleReset();
  };

  const handleSignOut = () => {
    setUser(null);
    saveUser(null);
    setHistory([]);
    handleReset();
  };

  const handleNavigate = (view: ViewType) => {
    if (view === 'home') return handleReset();
    setCurrentView(view === 'history' && !user ? 'login' : view);
  };

  const handlePhoto = async (photo: Blob) => {
    clearReport();
    const run = new AbortController();
    running.current = run;
    setAnalyzing(true);
    setCurrentView('dashboard');
    try {
      const image = await toJpeg(photo, 2048, 0.9);
      if (run.signal.aborted) return;
      setCurrentImage(image);
      const result = await analyzeVehicleImage(image, run.signal);
      const thumbnail = user ? await toJpeg(photo, 640, 0.7) : undefined;
      if (run.signal.aborted) return;

      const now = new Date();
      const finished: DamageReport = { ...result, id: now.getTime().toString(36).toUpperCase(), date: now.toISOString() };
      setReport({ ...finished, imageUrl: image });
      if (user) {
        const wanted = [{ ...finished, imageUrl: thumbnail }, ...history];
        const kept = saveHistory(user, wanted);
        setHistory(kept.length ? kept : wanted);
        if (!kept.length) setNotice('This report could not be saved because browser storage is full or blocked. Export it to keep it.');
        else if (kept.length < wanted.length) setNotice(`Browser storage is full, so the oldest saved reports were removed (${wanted.length - kept.length}).`);
      }
    } catch (err) {
      if (!run.signal.aborted) setError(err instanceof Error ? err.message : 'The analysis did not finish.');
    } finally {
      if (!run.signal.aborted) setAnalyzing(false);
    }
  };

  const handleHistorySelect = (selected: DamageReport) => {
    clearReport();
    setReport(selected);
    setCurrentImage(selected.imageUrl ?? null);
    setCurrentView('dashboard');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'login':
        return <AuthForms onLogin={handleLogin} onCancel={() => setCurrentView('home')} />;
      case 'history':
        return <History reports={history} onSelectReport={handleHistorySelect} onNewInspection={handleReset} />;
      case 'dashboard':
        return (
          <Dashboard 
            image={currentImage || ''}
            report={report}
            isAnalyzing={analyzing}
            onReset={handleReset}
            error={error}
            notice={notice}
          />
        );
      case 'home':
      default:
        return (
          <div className="home">
            <div>
              <h1>AI-powered vehicle inspection</h1>
              <p>Upload a photo of your vehicle to detect scratches, dents, cracks and other damage.</p>
            </div>
            <ImageUploader onPhoto={handlePhoto} />
            <ul className="ruled">
              <li>
                <h2>Instant detection</h2>
                <p>Detects multiple types of damage in seconds.</p>
              </li>
              <li>
                <h2>Detailed reports</h2>
                <p>Get comprehensive classification including severity and location.</p>
              </li>
              <li>
                <h2>Confidence scoring</h2>
                <p>AI provides confidence scores for every detected issue.</p>
              </li>
            </ul>
          </div>
        );
    }
  };

  return (
    <div className="app">
      <Navbar
        user={user}
        view={currentView}
        onNavigate={handleNavigate}
        onSignOut={handleSignOut}
        onOpenHowItWorks={() => setShowHowItWorks(true)}
      />
      <main className="main container">{renderContent()}</main>
      <footer className="foot">
        <div className="container">© {new Date().getFullYear()} AutoSpector AI</div>
      </footer>
      <HowItWorksModal isOpen={showHowItWorks} onClose={() => setShowHowItWorks(false)} />
    </div>
  );
};

export default App;
