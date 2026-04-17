'use client';

import { useState, useCallback } from 'react';
import UploadZone from '@/components/UploadZone';
import Dashboard from '@/components/Dashboard';
import { AnalysisResult } from '@/types';
import { saveResumeAnalysis } from '@/lib/resumes';

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jobRole, setJobRole] = useState('');

  const handleAnalyze = useCallback(async (file: File, role: string) => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jobRole', role);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Analysis failed');
      }

      const data: AnalysisResult = await res.json();
      setAnalysis(data);

      // Save analysis history (Firestore). Non-blocking for UX.
      saveResumeAnalysis(data).catch((e) => {
        console.error('Failed to save analysis history:', e);
      });
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReset = useCallback(() => {
    setAnalysis(null);
    setError(null);
    setJobRole('');
  }, []);

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Header */}
      <header className="border-b border-white/5 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-sm font-bold">R</div>
            <span className="font-semibold tracking-tight text-white">ResumeIQ</span>
          </div>
          {analysis && (
            <button
              onClick={handleReset}
              className="text-sm text-white/40 hover:text-white/80 transition-colors"
            >
              ← New Analysis
            </button>
          )}
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {!analysis ? (
          <UploadZone
            onAnalyze={handleAnalyze}
            loading={loading}
            error={error}
            jobRole={jobRole}
            setJobRole={setJobRole}
          />
        ) : (
          <Dashboard result={analysis} jobRole={jobRole} onReset={handleReset} />
        )}
      </div>
    </main>
  );
}
