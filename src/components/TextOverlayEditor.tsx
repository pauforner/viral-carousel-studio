'use client';

import { useEffect, useRef, useState } from 'react';
import { GeneratedImage, OverlayOptions, DEFAULT_OVERLAY_OPTIONS } from '@/lib/types';
import { renderOverlayPreview } from '@/lib/canvas';

interface TextOverlayEditorProps {
  images: GeneratedImage[];
  overlayOptions: OverlayOptions;
  overlayOptions2: OverlayOptions;
  onOverlayTextChange: (index: number, text: string) => void;
  onOverlayText2Change: (index: number, text: string) => void;
  onOverlayOptionsChange: (options: OverlayOptions) => void;
  onOverlayOptions2Change: (options: OverlayOptions) => void;
  regeneratingIndex: number | null;
  onRegenerateImage: (index: number, prompt: string) => Promise<{ success: boolean; error?: string } | undefined>;
}

export default function TextOverlayEditor({
  images,
  overlayOptions,
  overlayOptions2,
  onOverlayTextChange,
  onOverlayText2Change,
  onOverlayOptionsChange,
  onOverlayOptions2Change,
  regeneratingIndex,
  onRegenerateImage,
}: TextOverlayEditorProps) {
  const opts = { ...DEFAULT_OVERLAY_OPTIONS, ...overlayOptions };
  const opts2 = { ...DEFAULT_OVERLAY_OPTIONS, ...overlayOptions2 };

  return (
    <div className="space-y-6">
      {/* Overlay 1 global settings */}
      <OverlayConfigPanel
        label="Overlay 1"
        opts={opts}
        onChange={onOverlayOptionsChange}
        showImageFilter
      />

      {/* Overlay 2 global settings */}
      <OverlayConfigPanel
        label="Overlay 2"
        opts={opts2}
        onChange={onOverlayOptions2Change}
        showImageFilter={false}
      />

      {/* Per-image overlay preview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {images
          .filter((img) => img.status === 'done')
          .map((img) => (
            <ImageOverlayCard
              key={img.index}
              image={img}
              overlayOptions={opts}
              overlayOptions2={opts2}
              onTextChange={(text) => onOverlayTextChange(img.index, text)}
              onText2Change={(text) => onOverlayText2Change(img.index, text)}
              isRegenerating={regeneratingIndex === img.index}
              isAnyRegenerating={regeneratingIndex !== null}
              onRegenerate={onRegenerateImage}
            />
          ))}
      </div>
    </div>
  );
}

function OverlayConfigPanel({
  label,
  opts,
  onChange,
  showImageFilter,
}: {
  label: string;
  opts: OverlayOptions;
  onChange: (options: OverlayOptions) => void;
  showImageFilter: boolean;
}) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
      <h3 className="text-sm font-semibold text-gray-700">Configuración {label}</h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Posición</label>
          <select
            value={opts.position}
            onChange={(e) => onChange({ ...opts, position: e.target.value as OverlayOptions['position'] })}
            className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-sm"
          >
            <option value="top">Arriba</option>
            <option value="center">Centro</option>
            <option value="bottom">Abajo</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">
            Tamaño de fuente: {opts.fontSize}px
          </label>
          <input
            type="range"
            min={16}
            max={72}
            value={opts.fontSize}
            onChange={(e) => onChange({ ...opts, fontSize: Number(e.target.value) })}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Opacidad fondo</label>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(opts.backgroundOpacity * 100)}
            onChange={(e) => onChange({ ...opts, backgroundOpacity: Number(e.target.value) / 100 })}
            className="w-full"
          />
        </div>

        <div className={opts.backgroundOpacity === 0 ? 'opacity-40 pointer-events-none' : ''}>
          <label className="block text-xs text-gray-500 mb-1">Color fondo</label>
          <input
            type="color"
            value={opts.backgroundColor}
            onChange={(e) => onChange({ ...opts, backgroundColor: e.target.value })}
            className="w-full h-8 rounded cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">
            Redondeo fondo: {opts.borderRadius}px
          </label>
          <input
            type="range"
            min={0}
            max={30}
            value={opts.borderRadius}
            onChange={(e) => onChange({ ...opts, borderRadius: Number(e.target.value) })}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Color texto</label>
          <input
            type="color"
            value={opts.textColor}
            onChange={(e) => onChange({ ...opts, textColor: e.target.value })}
            className="w-full h-8 rounded cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">
            Borde texto: {opts.strokeWidth}px
          </label>
          <input
            type="range"
            min={0}
            max={12}
            value={opts.strokeWidth}
            onChange={(e) => onChange({ ...opts, strokeWidth: Number(e.target.value) })}
            className="w-full"
          />
        </div>

        <div className={opts.strokeWidth === 0 ? 'opacity-40 pointer-events-none' : ''}>
          <label className="block text-xs text-gray-500 mb-1">Color borde</label>
          <input
            type="color"
            value={opts.strokeColor}
            onChange={(e) => onChange({ ...opts, strokeColor: e.target.value })}
            className="w-full h-8 rounded cursor-pointer"
          />
        </div>
      </div>

      {showImageFilter && (
        <div className="border-t border-gray-200 pt-3 mt-1">
          <h4 className="text-xs font-semibold text-gray-600 mb-2">Filtro de imagen</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Opacidad filtro: {Math.round(opts.imageOverlayOpacity * 100)}%
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(opts.imageOverlayOpacity * 100)}
                onChange={(e) =>
                  onChange({ ...opts, imageOverlayOpacity: Number(e.target.value) / 100 })
                }
                className="w-full"
              />
            </div>

            <div className={opts.imageOverlayOpacity === 0 ? 'opacity-40 pointer-events-none' : ''}>
              <label className="block text-xs text-gray-500 mb-1">Color filtro</label>
              <input
                type="color"
                value={opts.imageOverlayColor}
                onChange={(e) => onChange({ ...opts, imageOverlayColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ImageOverlayCard({
  image,
  overlayOptions,
  overlayOptions2,
  onTextChange,
  onText2Change,
  isRegenerating,
  isAnyRegenerating,
  onRegenerate,
}: {
  image: GeneratedImage;
  overlayOptions: OverlayOptions;
  overlayOptions2: OverlayOptions;
  onTextChange: (text: string) => void;
  onText2Change: (text: string) => void;
  isRegenerating: boolean;
  isAnyRegenerating: boolean;
  onRegenerate: (index: number, prompt: string) => Promise<{ success: boolean; error?: string } | undefined>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [regenPrompt, setRegenPrompt] = useState('');
  const [regenError, setRegenError] = useState<string | null>(null);

  useEffect(() => {
    if (canvasRef.current && image.imageBase64) {
      const imgSrc = `data:image/png;base64,${image.imageBase64}`;
      renderOverlayPreview(
        canvasRef.current,
        imgSrc,
        image.overlayText,
        overlayOptions,
        image.overlayText2,
        overlayOptions2
      );
    }
  }, [image.imageBase64, image.overlayText, image.overlayText2, overlayOptions, overlayOptions2]);

  const handleRegenerate = async () => {
    if (!regenPrompt.trim() || isRegenerating || isAnyRegenerating) return;
    setRegenError(null);
    const result = await onRegenerate(image.index, regenPrompt.trim());
    if (result?.success) {
      setRegenPrompt('');
    } else if (result && !result.success) {
      setRegenError(result.error ?? 'Error desconocido');
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="relative">
        <canvas ref={canvasRef} className="w-full" />
        {isRegenerating && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto" />
              <p className="text-xs text-gray-500 mt-2">Regenerando...</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 space-y-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">
            Overlay 1 — imagen {image.index + 1}
          </label>
          <textarea
            value={image.overlayText}
            onChange={(e) => onTextChange(e.target.value)}
            rows={2}
            className="w-full rounded-md border border-gray-200 px-3 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">
            Overlay 2 — imagen {image.index + 1} <span className="text-gray-400">(opcional)</span>
          </label>
          <textarea
            value={image.overlayText2}
            onChange={(e) => onText2Change(e.target.value)}
            rows={2}
            className="w-full rounded-md border border-gray-200 px-3 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
          />
        </div>

        <div>
          <input
            type="text"
            value={regenPrompt}
            onChange={(e) => { setRegenPrompt(e.target.value); if (regenError) setRegenError(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleRegenerate(); }}
            placeholder="¿Qué quieres modificar?"
            disabled={isRegenerating || isAnyRegenerating}
            className="w-full rounded-md border border-gray-200 px-3 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
          />
        </div>

        <button
          onClick={handleRegenerate}
          disabled={!regenPrompt.trim() || isRegenerating || isAnyRegenerating}
          className="w-full py-1.5 px-3 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isRegenerating ? 'Regenerando...' : 'Regenerar imagen'}
        </button>

        {regenError && (
          <p className="text-xs text-red-500">{regenError}</p>
        )}
      </div>
    </div>
  );
}
