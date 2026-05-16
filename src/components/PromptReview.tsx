'use client';

import { CarouselPrompt } from '@/lib/types';

interface PromptReviewProps {
  prompts: CarouselPrompt[];
  onPromptsChange: (prompts: CarouselPrompt[]) => void;
  isLoading: boolean;
  onGenerateImages: () => void;
  onStopGenerating: () => void;
}

export default function PromptReview({
  prompts,
  onPromptsChange,
  isLoading,
  onGenerateImages,
  onStopGenerating,
}: PromptReviewProps) {
  const updatePrompt = (index: number, field: 'prompt' | 'overlayText' | 'overlayText2', value: string) => {
    const updated = prompts.map((p) =>
      p.index === index ? { ...p, [field]: value } : p
    );
    onPromptsChange(updated);
  };

  const toggleImageType = (index: number) => {
    const updated = prompts.map((p) =>
      p.index === index
        ? { ...p, imageType: p.imageType === 'free' ? 'reference' as const : 'free' as const }
        : p
    );
    onPromptsChange(updated);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Revisa y edita los prompts individuales antes de generar las imágenes.
      </p>

      <div className="space-y-3">
        {prompts.map((p) => (
          <div key={p.index} className="border border-gray-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex-shrink-0 w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-bold">
                {p.index + 1}
              </span>
              <span className="text-xs text-gray-400 uppercase tracking-wide">Imagen {p.index + 1}</span>
              <div className="ml-auto flex rounded-full bg-gray-100 p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => p.imageType !== 'reference' && toggleImageType(p.index)}
                  className={`px-2.5 py-1 rounded-full transition-all ${
                    p.imageType === 'reference'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Referencia
                </button>
                <button
                  type="button"
                  onClick={() => p.imageType !== 'free' && toggleImageType(p.index)}
                  className={`px-2.5 py-1 rounded-full transition-all ${
                    p.imageType === 'free'
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Sin referencia
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Prompt de generación
              </label>
              <textarea
                value={p.prompt}
                onChange={(e) => updatePrompt(p.index, 'prompt', e.target.value)}
                rows={3}
                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Texto overlay 1
              </label>
              <textarea
                value={p.overlayText}
                onChange={(e) => updatePrompt(p.index, 'overlayText', e.target.value)}
                rows={2}
                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Texto overlay 2 <span className="text-gray-400">(opcional)</span>
              </label>
              <textarea
                value={p.overlayText2}
                onChange={(e) => updatePrompt(p.index, 'overlayText2', e.target.value)}
                rows={2}
                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
              />
            </div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <button
          onClick={onStopGenerating}
          className="w-full py-3 px-4 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
        >
          Cancelar lote
        </button>
      ) : (
        <div className="space-y-2">
          <button
            onClick={onGenerateImages}
            disabled={isLoading}
            className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Generar carrusel en lote (-50% coste)
          </button>
          <p className="text-xs text-gray-500 text-center">
            La generación tarda varios minutos pero ahorra la mitad del coste por imagen.
          </p>
        </div>
      )}
    </div>
  );
}
