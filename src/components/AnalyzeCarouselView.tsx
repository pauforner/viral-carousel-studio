'use client';

import { useCarouselAnalyzer } from '@/hooks/useCarouselAnalyzer';
import { useCarouselBookmarks } from '@/hooks/useCarouselBookmarks';
import AnalyzeCarouselInput from './AnalyzeCarouselInput';
import AnalyzeCarouselReview from './AnalyzeCarouselReview';
import AnalyzeCarouselResult from './AnalyzeCarouselResult';
import SavedBookmarksList from './SavedBookmarksList';

export default function AnalyzeCarouselView() {
  const {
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
  } = useCarouselAnalyzer();
  const { bookmarks, saveBookmark, removeBookmark } = useCarouselBookmarks();

  const handleAnalyzeBookmark = (bookmarkUrl: string) => {
    setUrl(bookmarkUrl);
    analyze(bookmarkUrl);
  };

  return (
    <div>
      {step === 'input' && (
        <div className="space-y-6">
          <AnalyzeCarouselInput
            url={url}
            onUrlChange={setUrl}
            onAnalyze={() => analyze(url)}
            onSave={() => saveBookmark(url)}
            isLoading={false}
            error={error}
          />
          <SavedBookmarksList
            bookmarks={bookmarks}
            onAnalyze={handleAnalyzeBookmark}
            onRemove={removeBookmark}
          />
        </div>
      )}

      {step === 'loading' && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-600 font-medium">Descargando imágenes...</p>
          <p className="text-xs text-gray-400">Extrayendo textos del carrusel</p>
        </div>
      )}

      {step === 'review' && scrapeResult && (
        <AnalyzeCarouselReview
          scrapeResult={scrapeResult}
          selectedImageUrls={selectedImageUrls}
          onRemoveImage={removeImage}
          onAddImage={addImage}
          onAnalyze={analyzeSelected}
          onReset={reset}
          error={error}
          onDismissError={() => setError(null)}
        />
      )}

      {step === 'analyzing' && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-600 font-medium">Analizando carrusel...</p>
          <p className="text-xs text-gray-400">Esto puede tardar entre 1 y 2 minutos</p>
        </div>
      )}

      {step === 'result' && result && (
        <>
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
          <AnalyzeCarouselResult result={result} onReset={reset} />
        </>
      )}
    </div>
  );
}
