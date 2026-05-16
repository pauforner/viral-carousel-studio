'use client';

import { useState, useCallback } from 'react';
import {
  CarouselAnalyzerStep,
  CarouselAnalysisResult,
  CarouselScrapeResult,
} from '@/lib/types';

export function useCarouselAnalyzer() {
  const [step, setStep] = useState<CarouselAnalyzerStep>('input');
  const [url, setUrl] = useState('');
  const [scrapeResult, setScrapeResult] = useState<CarouselScrapeResult | null>(null);
  const [selectedImageUrls, setSelectedImageUrls] = useState<string[]>([]);
  const [result, setResult] = useState<CarouselAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Apify scrape + OCR overlay text extraction
  const analyze = useCallback(async (targetUrl: string) => {
    if (!targetUrl.trim()) {
      setError('Introduce una URL de TikTok o Instagram');
      return;
    }

    setError(null);
    setStep('loading');

    try {
      const response = await fetch('/api/analyze-carousel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al analizar el carrusel');
      }

      setScrapeResult(data as CarouselScrapeResult);
      setSelectedImageUrls(data.imageUrls); // all selected by default
      setStep('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setStep('input');
    }
  }, []);

  // Step 2: Full OpenAI analysis on selected images only
  const analyzeSelected = useCallback(async () => {
    if (!scrapeResult || selectedImageUrls.length === 0) return;

    setError(null);
    setStep('analyzing');

    try {
      const response = await fetch('/api/analyze-carousel/step2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedImageUrls,
          originalCaption: scrapeResult.originalCaption,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al analizar el carrusel');
      }

      setResult(data as CarouselAnalysisResult);
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setStep('review'); // back to review so user keeps their selection
    }
  }, [scrapeResult, selectedImageUrls]);

  const removeImage = useCallback((urlToRemove: string) => {
    setSelectedImageUrls((prev) => prev.filter((u) => u !== urlToRemove));
  }, []);

  const addImage = useCallback((urlToAdd: string) => {
    setSelectedImageUrls((prev) => [...prev, urlToAdd]);
  }, []);

  const reset = useCallback(() => {
    setStep('input');
    setUrl('');
    setScrapeResult(null);
    setSelectedImageUrls([]);
    setResult(null);
    setError(null);
  }, []);

  return {
    step,
    url,
    scrapeResult,
    selectedImageUrls,
    result,
    error,
    setUrl,
    analyze,
    analyzeSelected,
    removeImage,
    addImage,
    reset,
    setError,
  };
}
