'use client';

import { TikTokResult } from '@/lib/types';

interface AnalyzeResultsProps {
  results: TikTokResult[];
  onDownloadImages: (result: TikTokResult) => void;
  onReset: () => void;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
}

function getRatioColor(ratio: number): string {
  if (ratio >= 5) return 'bg-green-100 text-green-700';
  if (ratio >= 1) return 'bg-yellow-100 text-yellow-700';
  return 'bg-gray-100 text-gray-600';
}

export default function AnalyzeResults({
  results,
  onDownloadImages,
  onReset,
}: AnalyzeResultsProps) {
  if (results.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 mb-4">
          No se encontraron carruseles para estas palabras clave.
        </p>
        <button
          onClick={onReset}
          className="py-2 px-4 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
        >
          Nueva busqueda
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {results.length} carrusel{results.length !== 1 ? 'es' : ''} encontrado{results.length !== 1 ? 's' : ''}
        </p>
        <button
          onClick={onReset}
          className="text-sm text-purple-600 hover:text-purple-800 font-medium"
        >
          Nueva busqueda
        </button>
      </div>

      {results.map((result, i) => (
        <div
          key={result.id}
          className="bg-white border border-gray-200 rounded-lg p-4 space-y-3"
        >
          {/* Header: rank + author + ratio */}
          <div className="flex items-center gap-3">
            <span className="flex-shrink-0 w-7 h-7 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-sm font-bold">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                @{result.authorMeta.name}
              </p>
              <p className="text-xs text-gray-400">
                {formatNumber(result.authorMeta.fans)} fans
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${getRatioColor(result.viralityRatio)}`}
            >
              {result.viralityRatio.toFixed(1)}x
            </span>
          </div>

          {/* Caption */}
          <p className="text-sm text-gray-600 line-clamp-2">{result.text}</p>

          {/* Stats */}
          <div className="flex gap-4 text-xs text-gray-500">
            <span>{formatNumber(result.playCount)} views</span>
            <span>{formatNumber(result.diggCount)} likes</span>
            <span>{formatNumber(result.commentCount)} comments</span>
            <span>{formatNumber(result.shareCount)} shares</span>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <a
              href={result.webVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2 px-3 text-center text-sm font-medium text-purple-600 border border-purple-200 rounded-lg hover:bg-purple-50 transition-colors"
            >
              Ver en TikTok
            </a>
            {result.imageUrls.length > 0 && (
              <button
                onClick={() => onDownloadImages(result)}
                className="flex-1 py-2 px-3 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Descargar {result.imageUrls.length} imagen{result.imageUrls.length !== 1 ? 'es' : ''}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
