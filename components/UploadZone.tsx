'use client';

import { useState, useCallback, useRef, memo } from 'react';

interface Props {
  onAnalyze: (file: File, role: string) => void;
  loading: boolean;
  error: string | null;
  jobRole: string;
  setJobRole: (v: string) => void;
}

function UploadZone({ onAnalyze, loading, error, jobRole, setJobRole }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    if (f.type !== 'application/pdf') return alert('Please upload a PDF file.');
    if (f.size > 5 * 1024 * 1024) return alert('File must be under 5MB.');
    setFile(f);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  const handleSubmit = useCallback(() => {
    if (!file || !jobRole.trim()) return;
    onAnalyze(file, jobRole.trim());
  }, [file, jobRole, onAnalyze]);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse" />
          AI-Powered Resume Analysis
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-br from-white via-white/90 to-white/50 bg-clip-text text-transparent">
          Get hired faster.<br />Know your gaps.
        </h1>
        <p className="text-white/40 text-lg max-w-md mx-auto">
          Upload your resume and get an instant AI score, skill gaps, and tailored improvement tips.
        </p>
      </div>

      {/* Upload Card */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">

        {/* Drop Zone */}
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
            ${dragging ? 'border-violet-400 bg-violet-500/10' : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'}
            ${file ? 'border-emerald-500/40 bg-emerald-500/5' : ''}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />

          {file ? (
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mx-auto text-2xl">📄</div>
              <p className="font-medium text-emerald-400">{file.name}</p>
              <p className="text-sm text-white/30">{(file.size / 1024).toFixed(0)} KB • Click to change</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto text-2xl">📎</div>
              <div>
                <p className="font-medium text-white/70">Drop your resume here</p>
                <p className="text-sm text-white/30 mt-1">or click to browse · PDF only · max 5MB</p>
              </div>
            </div>
          )}
        </div>

        {/* Job Role Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-white/60">Target Job Role</label>
          <input
            type="text"
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
            placeholder="e.g. Senior Frontend Engineer, Data Scientist..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition-all"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
            <span className="mt-0.5">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!file || !jobRole.trim() || loading}
          className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-all duration-200 relative overflow-hidden"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Analyzing your resume…
            </span>
          ) : 'Analyze Resume →'}
        </button>
      </div>
    </div>
  );
}

export default memo(UploadZone);
