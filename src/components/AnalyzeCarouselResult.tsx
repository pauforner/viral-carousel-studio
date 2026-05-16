'use client';

import { useState } from 'react';
import { CarouselAnalysisResult } from '@/lib/types';

interface AnalyzeCarouselResultProps {
  result: CarouselAnalysisResult;
  onReset: () => void;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="text-xs px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
    >
      {copied ? 'Copiado ✓' : 'Copiar'}
    </button>
  );
}

export default function AnalyzeCarouselResult({ result, onReset }: AnalyzeCarouselResultProps) {
  const [showOriginal, setShowOriginal] = useState(false);

  return (
    <div className="space-y-6">
      {/* Carousel thumbnails */}
      {result.carouselImageUrls.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Imágenes del carrusel analizado
          </p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {result.carouselImageUrls.map((imgUrl, i) => (
              <img
                key={i}
                src={imgUrl}
                alt={`Slide ${i + 1}`}
                className="flex-shrink-0 w-20 h-36 object-cover rounded-lg border border-gray-200"
              />
            ))}
          </div>
        </div>
      )}

      {/* Suggested prompt */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800">Prompt sugerido para Generar Carrusel</p>
            <p className="text-xs text-gray-400 mt-0.5">Pega este prompt en el paso 2 de &quot;Generar Carrusel&quot;</p>
          </div>
          <CopyButton text={result.generalPrompt} />
        </div>
        <textarea
          readOnly
          value={result.generalPrompt}
          rows={8}
          className="w-full text-sm text-gray-700 bg-gray-50 border border-gray-100 rounded p-3 resize-y focus:outline-none"
        />
      </div>

      {/* Caption variation */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800">Variación de Caption</p>
            <p className="text-xs text-gray-400 mt-0.5">Inspirada en el caption original, lista para usar</p>
          </div>
          <CopyButton text={result.captionVariation} />
        </div>
        <textarea
          readOnly
          value={result.captionVariation}
          rows={4}
          className="w-full text-sm text-gray-700 bg-gray-50 border border-gray-100 rounded p-3 resize-y focus:outline-none"
        />
      </div>

      {/* Original caption (collapsible) */}
      {result.originalCaption && (
        <div>
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className="text-xs text-gray-400 hover:text-gray-600 underline"
          >
            {showOriginal ? 'Ocultar caption original' : 'Ver caption original'}
          </button>
          {showOriginal && (
            <p className="mt-2 text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded p-3 whitespace-pre-wrap">
              {result.originalCaption}
            </p>
          )}
        </div>
      )}

      {/* Reset */}
      <button
        onClick={onReset}
        className="w-full py-2.5 px-4 border border-gray-300 text-gray-600 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm"
      >
        Analizar otro carrusel
      </button>
    </div>
  );
}
