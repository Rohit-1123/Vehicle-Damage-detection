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
import { ShieldCheck } from 'lucide-react';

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
        return <History reports={history} onSelectReport={handleHistorySelect} />;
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
          <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                AI-Powered Vehicle Inspection
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Upload a photo of your vehicle to instantly detect scratches, dents, cracks, and other damages using advanced computer vision.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
              <ImageUploader onPhoto={handlePhoto} />
            </div>

            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="font-semibold text-lg mb-2">Instant Detection</h3>
                <p className="text-slate-500 text-sm">Detects multiple types of damage in seconds with high precision.</p>
              </div>
              <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="font-semibold text-lg mb-2">Detailed Reports</h3>
                <p className="text-slate-500 text-sm">Get comprehensive classification including severity and location.</p>
              </div>
              <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-lg mb-2">Confidence Scoring</h3>
                <p className="text-slate-500 text-sm">AI provides confidence scores for every detected issue.</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <Navbar 
        user={user} 
        onNavigate={handleNavigate} 
        onSignOut={handleSignOut}
        onOpenHowItWorks={() => setShowHowItWorks(true)}
      />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        {renderContent()}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-6">
        <div className="container mx-auto px-4 text-center">
          <p>© {new Date().getFullYear()} AutoSpector AI. </p>
        </div>
      </footer>

      <HowItWorksModal isOpen={showHowItWorks} onClose={() => setShowHowItWorks(false)} />
    </div>
  );
};

export default App;