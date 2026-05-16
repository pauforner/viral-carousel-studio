'use client';

import { useState, useCallback } from 'react';
import { AnalyzeStep, TikTokResult } from '@/lib/types';

export function useAnalyzer() {
  const [step, setStep] = useState<AnalyzeStep>('input');
  const [keywords, setKeywords] = useState('');
  const [resultsPerPage, setResultsPerPage] = useState(50);
  const [searchDatePosted, setSearchDatePosted] = useState('2');
  const [results, setResults] = useState<TikTokResult[]>([]);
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
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: keywordList,
          resultsPerPage,
          searchDatePosted,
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
  }, [keywords, resultsPerPage, searchDatePosted]);

  const downloadCarouselImages = useCallback(async (result: TikTokResult) => {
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
        a.download = `${result.authorMeta.name}_${result.id}_${i + 1}.jpg`;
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
    searchDatePosted,
    results,
    isLoading,
    error,
    setKeywords,
    setResultsPerPage,
    setSearchDatePosted,
    analyze,
    downloadCarouselImages,
    reset,
    setError,
  };
}
