'use client';

import { useInstagramAnalyzer } from '@/hooks/useInstagramAnalyzer';
import InstagramAnalyzeInput from './InstagramAnalyzeInput';
import InstagramAnalyzeResults from './InstagramAnalyzeResults';

export default function InstagramAnalyzeView() {
  const {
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
  } = useInstagramAnalyzer();

  return (
    <div>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 text-red-500 hover:text-red-700 font-medium"
          >
            Cerrar
          </button>
        </div>
      )}

      {step === 'input' && (
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Buscar carruseles virales en Instagram
          </h2>
          <InstagramAnalyzeInput
            keywords={keywords}
            resultsPerPage={resultsPerPage}
            onKeywordsChange={setKeywords}
            onResultsPerPageChange={setResultsPerPage}
            isLoading={isLoading}
            onAnalyze={analyze}
          />
        </section>
      )}

      {step === 'loading' && (
        <section className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Analizando Instagram...</p>
          <p className="text-sm text-gray-400 mt-1">
            Esto puede tardar 1-3 minutos
          </p>
        </section>
      )}

      {step === 'results' && (
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Carruseles virales encontrados
          </h2>
          <InstagramAnalyzeResults
            results={results}
            onDownloadImages={downloadCarouselImages}
            onReset={reset}
          />
        </section>
      )}
    </div>
  );
}
