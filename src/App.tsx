import { useState } from 'react';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import AnalyzePage from './pages/AnalyzePage';
import ResultsPage from './pages/ResultsPage';
import type { AnalysisResponse } from './types';

type Page = 'home' | 'analyze' | 'results';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [results, setResults] = useState<AnalysisResponse | null>(null);

  function handleResults(data: AnalysisResponse) {
    setResults(data);
    setPage('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goHome() {
    setPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goAnalyze() {
    setPage('analyze');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen">
      <Header onHome={goHome} />
      {page === 'home' && <HomePage onGetStarted={goAnalyze} />}
      {page === 'analyze' && <AnalyzePage onResults={handleResults} />}
      {page === 'results' && results && (
        <ResultsPage data={results} onAnalyzeAnother={goAnalyze} />
      )}
    </div>
  );
}
