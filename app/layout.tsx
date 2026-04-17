import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ResumeIQ – AI Resume Analyzer',
  description: 'Analyze your resume with AI. Get a score, skill gaps, and improvement tips instantly.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
