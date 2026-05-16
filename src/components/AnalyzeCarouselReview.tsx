'use client';

import { CarouselScrapeResult } from '@/lib/types';

interface AnalyzeCarouselReviewProps {
  scrapeResult: CarouselScrapeResult;
  selectedImageUrls: string[];
  onRemoveImage: (url: string) => void;
  onAddImage: (url: string) => void;
  onAnalyze: () => void;
  onReset: () => void;
  error: string | null;
  onDismissError: () => void;
}

export default function AnalyzeCarouselReview({
  scrapeResult,
  selectedImageUrls,
  onRemoveImage,
  onAddImage,
  onAnalyze,
  onReset,
  error,
  onDismissError,
}: AnalyzeCarouselReviewProps) {
  const selectedSet = new Set(selectedImageUrls);

  return (
    <div className="space-y-5">
      {/* Caption original */}
      {scrapeResult.originalCaption && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
            Caption original
          </p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap line-clamp-3">
            {scrapeResult.originalCaption}
          </p>
        </div>
      )}

      {/* Instructions */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-0.5">
          Selecciona las imágenes a analizar
        </p>
        <p className="text-xs text-gray-500">
          Elimina las que no quieras incluir en el análisis &mdash;{' '}
          <span className="font-medium text-gray-700">
            {selectedImageUrls.length} de {scrapeResult.imageUrls.length}
          </span>{' '}
          seleccionadas
        </p>
      </div>

      {/* Image grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {scrapeResult.imageUrls.map((imgUrl, i) => {
          const isSelected = selectedSet.has(imgUrl);
          const overlayText = scrapeResult.overlayTexts[i] ?? '';

          return (
            <div
              key={imgUrl}
              onClick={() => { if (!isSelected) onAddImage(imgUrl); }}
              className={`relative group rounded-lg overflow-hidden border transition-opacity ${
                isSelected ? 'border-gray-300 opacity-100' : 'border-transparent opacity-30 cursor-pointer'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgUrl}
                alt={`Slide ${i + 1}`}
                className="w-full aspect-[9/16] object-cover"
              />

              {/* Overlay text banner */}
              {overlayText && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-1.5 py-1">
                  <p className="text-white text-[10px] leading-tight line-clamp-2">
                    {overlayText}
                  </p>
                </div>
              )}

              {/* Slide number badge */}
              <div className="absolute top-1 left-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">{i + 1}</span>
              </div>

              {/* Delete button — hover reveal */}
              {isSelected && (
                <button
                  onClick={(e) => { e.stopPropagation(); onRemoveImage(imgUrl); }}
                  className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label={`Eliminar slide ${i + 1}`}
                >
                  X
                </button>
              )}

              {/* Add button — hover reveal on deselected images */}
              {!isSelected && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-gray-700 text-lg font-bold">+</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex justify-between items-start gap-2">
          <span>{error}</span>
          <button
            onClick={onDismissError}
            className="text-red-500 hover:text-red-700 font-medium shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Action buttons */}
      <button
        onClick={onAnalyze}
        disabled={selectedImageUrls.length === 0}
        className="w-full py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        Analizar carrusel ({selectedImageUrls.length}{' '}
        {selectedImageUrls.length === 1 ? 'imagen' : 'imágenes'})
      </button>

      <button
        onClick={onReset}
        className="w-full py-2 px-4 border border-gray-300 text-gray-600 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm"
      >
        Introducir otra URL
      </button>
    </div>
  );
}
