'use client';

import { memo, useCallback } from 'react';
import { AnalysisResult } from '@/types';
import ScoreRing from './ScoreRing';
import PreviousAnalyses from './PreviousAnalyses';

interface Props {
  result: AnalysisResult;
  jobRole: string;
  onReset: () => void;
}

function Dashboard({ result, jobRole, onReset }: Props) {
  const handleReset = useCallback(() => onReset(), [onReset]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-white/30 uppercase tracking-widest mb-1">Analysis Results</p>
          <h2 className="text-2xl font-bold text-white">Resume for <span className="text-violet-400">{jobRole}</span></h2>
        </div>
        <button
          onClick={handleReset}
          className="text-sm border border-white/10 hover:border-white/20 text-white/50 hover:text-white px-4 py-2 rounded-lg transition-all self-start sm:self-auto"
        >
          ← New Analysis
        </button>
      </div>

      {/* Score + Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center">
          <ScoreRing score={result.score} label={result.scoreLabel} />
        </div>
        <div className="sm:col-span-2 bg-white/[0.03] border border-white/10 rounded-2xl p-6 flex flex-col justify-center gap-4">
          <div>
            <p className="text-xs text-white/30 uppercase tracking-widest mb-2">Summary</p>
            <p className="text-white/70 leading-relaxed">{result.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.topSkills.map((skill) => (
              <span key={skill} className="text-xs bg-violet-500/10 border border-violet-500/20 text-violet-400 px-3 py-1 rounded-full">
                {skill}
              </span>
            ))}
          </div>
          {result.experienceYears !== null && (
            <p className="text-sm text-white/30">
              Estimated experience: <span className="text-white/60 font-medium">{result.experienceYears} year{result.experienceYears !== 1 ? 's' : ''}</span>
            </p>
          )}
        </div>
      </div>

      {/* Strengths & Gaps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 text-lg">✓</span>
            <h3 className="font-semibold text-white">Strengths</h3>
            <span className="ml-auto text-xs text-white/20">{result.strengths.length} found</span>
          </div>
          <ul className="space-y-3">
            {result.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs flex-shrink-0">{i + 1}</span>
                <span className="text-white/60">{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Gaps */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-red-400 text-lg">✗</span>
            <h3 className="font-semibold text-white">Missing Keywords / Gaps</h3>
            <span className="ml-auto text-xs text-white/20">{result.gaps.length} found</span>
          </div>
          <ul className="space-y-3">
            {result.gaps.map((g, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center text-xs flex-shrink-0">{i + 1}</span>
                <span className="text-white/60">{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Improvement Tips */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <span className="text-amber-400">💡</span> Actionable Improvement Tips
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {result.improvements.map((tip, i) => (
            <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">#{i + 1}</span>
                <span className="text-sm font-semibold text-white">{tip.title}</span>
              </div>
              <p className="text-sm text-white/50 leading-relaxed">{tip.detail}</p>
            </div>
          ))}
        </div>
      </div>

      <PreviousAnalyses />
    </div>
  );
}

export default memo(Dashboard);
