'use client';

import { GeneratedImage } from '@/lib/types';

interface ImageGalleryProps {
  images: GeneratedImage[];
  onRetry?: (index: number) => void;
}

export default function ImageGallery({ images, onRetry }: ImageGalleryProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {images.map((img) => (
        <div key={img.index} className="border border-gray-200 rounded-lg overflow-hidden">
          {img.status === 'done' && img.imageBase64 ? (
            <img
              src={`data:image/png;base64,${img.imageBase64}`}
              alt={`Imagen ${img.index + 1}`}
              className="w-full aspect-square object-cover"
            />
          ) : img.status === 'generating' ? (
            <div className="w-full aspect-square bg-gray-100 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto" />
                <p className="text-xs text-gray-400 mt-2">Generando...</p>
              </div>
            </div>
          ) : img.status === 'error' ? (
            <div className="w-full aspect-square bg-red-50 flex items-center justify-center p-3">
              <div className="text-center">
                <p className="text-xs text-red-500 mb-2">{img.error || 'Error'}</p>
                {onRetry && (
                  <button
                    onClick={() => onRetry(img.index)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Reintentar
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="w-full aspect-square bg-gray-50 flex items-center justify-center">
              <p className="text-xs text-gray-300">Pendiente</p>
            </div>
          )}
          <div className="p-2">
            <p className="text-xs text-gray-500 truncate">{img.overlayText}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
