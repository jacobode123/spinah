import { useState } from 'react';
import Header from './components/Header';
import ScanForm from './components/ScanForm';
import ReportView from './components/ReportView';
import type { ScanData } from './types/seo';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ScanData | null>(null);

  const handleScan = async (url: string) => {
    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const res = await fetch(`${API_BASE}/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const json = await res.json();

      if (!json.success) {
        setError(json.error || 'An unknown error occurred.');
        return;
      }

      setReport(json.data);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setReport(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <ScanForm onScan={handleScan} loading={loading} />

        {error && (
          <div className="mt-8 animate-fade-in">
            <div className="bg-danger-500/5 border border-danger-400/20 rounded-2xl p-5 flex items-start gap-3">
              <span className="text-danger-500 text-xl mt-0.5">✕</span>
              <div>
                <p className="font-medium text-danger-600 text-sm">Scan Failed</p>
                <p className="text-surface-600 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {report && <ReportView data={report} onReset={handleReset} />}

        {!loading && !error && !report && (
          <div className="mt-16 text-center animate-fade-in">
            <div className="inline-flex flex-col items-center gap-4 text-surface-400">
              <div className="w-20 h-20 rounded-full bg-surface-200/60 flex items-center justify-center">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <p className="text-sm max-w-xs leading-relaxed">
                Enter a URL above to analyze its SEO readiness. We'll check meta tags, social cards, headings, performance, and more.
              </p>
            </div>
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-surface-400 text-xs">
        <p>SEO Readiness Checker &middot; Built with React, Tailwind &amp; Vercel</p>
      </footer>
    </div>
  );
}

export default App;
