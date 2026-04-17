'use client';

import { useEffect, useState } from 'react';
import { subscribeResumeAnalyses, ResumeAnalysisHistoryItem } from '@/lib/resumes';

function formatDate(date: Date | null) {
  if (!date) return 'Just now';
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return String(date);
  }
}

export default function PreviousAnalyses({ max = 20 }: { max?: number }) {
  const [items, setItems] = useState<ResumeAnalysisHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    let unsub: (() => void) | null = null;
    try {
      unsub = subscribeResumeAnalyses(
        { max },
        (data) => {
          setItems(data);
          setLoading(false);
        },
        (err) => {
          setError(err?.message || 'Failed to load history.');
          setLoading(false);
        }
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to initialize history.');
      setLoading(false);
    }

    return () => {
      try {
        unsub?.();
      } catch {
        // ignore
      }
    };
  }, [max]);

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-white">Previous Analyses</h3>
        <span className="ml-auto text-xs text-white/30">{items.length} saved</span>
      </div>

      {loading && <p className="text-sm text-white/40">Loading history…</p>}
      {error && <p className="text-sm text-red-300">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <p className="text-sm text-white/40">No saved analyses yet.</p>
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="divide-y divide-white/10">
          {items.map((item) => (
            <li key={item.id} className="py-3 flex items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-300 flex items-center justify-center text-sm font-semibold">
                  {item?.result?.score ?? '--'}
                </span>
                <div className="flex flex-col">
                  <span className="text-sm text-white/80">
                    {item?.result?.scoreLabel ? item.result.scoreLabel : 'Resume Analysis'}
                  </span>
                  <span className="text-xs text-white/35">{formatDate(item.createdAt)}</span>
                </div>
              </div>
              <div className="ml-auto text-xs text-white/25">ID: {item.id.slice(0, 6)}…</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

