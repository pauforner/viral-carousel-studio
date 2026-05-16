'use client';

import { useState, useCallback } from 'react';
import { AnalyzeStep, InstagramResult } from '@/lib/types';

export function useInstagramAnalyzer() {
  const [step, setStep] = useState<AnalyzeStep>('input');
  const [keywords, setKeywords] = useState('');
  const [resultsPerPage, setResultsPerPage] = useState(50);
  const [results, setResults] = useState<InstagramResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async () => {
    const keywordList = keywords
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    if (keywordList.length === 0) {
      setError('Introduce al menos una palabra clave');
      return;
    }

    setIsLoading(true);
    setError(null);
    setStep('loading');

    try {
      const response = await fetch('/api/analyze-instagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: keywordList,
          resultsPerPage,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Error al analizar');
      }

      const data = await response.json();
      setResults(data.results);
      setStep('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setStep('input');
    } finally {
      setIsLoading(false);
    }
  }, [keywords, resultsPerPage]);

  const downloadCarouselImages = useCallback(async (result: InstagramResult) => {
    for (let i = 0; i < result.imageUrls.length; i++) {
      try {
        const response = await fetch('/api/analyze/download-images', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl: result.imageUrls[i] }),
        });

        if (!response.ok) continue;

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${result.ownerUsername}_${result.id}_${i + 1}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {
        console.error(`Error descargando imagen ${i + 1}`);
      }
    }
  }, []);

  const reset = useCallback(() => {
    setStep('input');
    setKeywords('');
    setResults([]);
    setError(null);
  }, []);

  return {
    step,
    keywords,
    resultsPerPage,
    results,
    isLoading,
    error,
    setKeywords,
    setResultsPerPage,
    analyze,
    downloadCarouselImages,
    reset,
    setError,
  };
}
