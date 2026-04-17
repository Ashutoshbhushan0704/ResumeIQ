import { AnalysisResult } from '@/types';
import { getDb } from '@/lib/firebase';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

const COLLECTION_NAME = 'resumes';

export type ResumeAnalysisHistoryItem = {
  id: string;
  createdAt: Date | null;
  result: AnalysisResult | null;
};

function mapResumeDoc(docSnap: any): ResumeAnalysisHistoryItem {
  const data = (docSnap.data?.() ?? {}) as { createdAt?: Timestamp; result?: AnalysisResult };
  const createdAtTs = data.createdAt ?? null;

  return {
    id: docSnap.id,
    createdAt: createdAtTs ? createdAtTs.toDate() : null,
    result: data.result ?? null,
  };
}

export async function saveResumeAnalysis(result: AnalysisResult): Promise<string> {
  const db = getDb();
  if (!db) throw new Error('Firestore is not available on the server.');

  const docRef = await addDoc(collection(db, COLLECTION_NAME), {
    result,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function fetchResumeAnalyses({ max = 50 }: { max?: number } = {}): Promise<ResumeAnalysisHistoryItem[]> {
  const db = getDb();
  if (!db) throw new Error('Firestore is not available on the server.');

  const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'), limit(max));
  const snap = await getDocs(q);
  return snap.docs.map(mapResumeDoc);
}

// Real-time updates (bonus): newest first.
export function subscribeResumeAnalyses(
  { max = 50 }: { max?: number } = {},
  onData?: (items: ResumeAnalysisHistoryItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getDb();
  if (!db) throw new Error('Firestore is not available on the server.');

  const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'), limit(max));

  const unsub = onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map(mapResumeDoc);
      onData?.(items);
    },
    (err) => {
      onError?.(err as any);
    }
  );

  return unsub;
}

