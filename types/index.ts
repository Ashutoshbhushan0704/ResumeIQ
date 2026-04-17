export interface Improvement {
  title: string;
  detail: string;
}

export interface AnalysisResult {
  score: number;
  scoreLabel: string;
  summary: string;
  strengths: string[];
  gaps: string[];
  improvements: Improvement[];
  experienceYears: number | null;
  topSkills: string[];
}
