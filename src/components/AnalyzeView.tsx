'use client';

import { useAnalyzer } from '@/hooks/useAnalyzer';
import AnalyzeInput from './AnalyzeInput';
import AnalyzeResults from './AnalyzeResults';

export default function AnalyzeView() {
  const {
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
  } = useAnalyzer();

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
            Buscar carruseles virales en TikTok
          </h2>
          <AnalyzeInput
            keywords={keywords}
            resultsPerPage={resultsPerPage}
            searchDatePosted={searchDatePosted}
            onKeywordsChange={setKeywords}
            onResultsPerPageChange={setResultsPerPage}
            onSearchDatePostedChange={setSearchDatePosted}
            isLoading={isLoading}
            onAnalyze={analyze}
          />
        </section>
      )}

      {step === 'loading' && (
        <section className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Analizando TikTok...</p>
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
          <AnalyzeResults
            results={results}
            onDownloadImages={downloadCarouselImages}
            onReset={reset}
          />
        </section>
      )}
    </div>
  );
}
