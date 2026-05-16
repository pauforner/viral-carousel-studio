'use client';

import { CarouselBookmark } from '@/lib/types';

interface SavedBookmarksListProps {
  bookmarks: CarouselBookmark[];
  onAnalyze: (url: string) => void;
  onRemove: (id: string) => void;
}

const PLATFORM_STYLES = {
  tiktok:    { label: 'TikTok',    classes: 'bg-pink-100 text-pink-700' },
  instagram: { label: 'Instagram', classes: 'bg-orange-100 text-orange-700' },
  unknown:   { label: 'Enlace',    classes: 'bg-gray-100 text-gray-600' },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function SavedBookmarksList({
  bookmarks,
  onAnalyze,
  onRemove,
}: SavedBookmarksListProps) {
  if (bookmarks.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
        URLs guardadas
      </p>

      {bookmarks.map((bookmark) => {
        const { label, classes } = PLATFORM_STYLES[bookmark.platform];

        return (
          <div
            key={bookmark.id}
            className="relative group bg-white border border-gray-200 rounded-lg px-3 py-2.5 space-y-1.5"
          >
            {/* Delete button — hover reveal, top-right */}
            <button
              onClick={() => onRemove(bookmark.id)}
              className="absolute top-2 right-2 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Eliminar guardado"
            >
              ✕
            </button>

            {/* Platform badge + date */}
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${classes}`}
              >
                {label}
              </span>
              <span className="text-[10px] text-gray-400">
                {formatDate(bookmark.addedAt)}
              </span>
            </div>

            {/* URL */}
            <p
              className="text-xs text-gray-600 truncate pr-6"
              title={bookmark.url}
            >
              {bookmark.url}
            </p>

            {/* Actions */}
            <div className="flex gap-2 pt-0.5">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-1.5 text-center text-xs font-medium text-gray-600 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
              >
                Ver original
              </a>
              <button
                onClick={() => onAnalyze(bookmark.url)}
                className="flex-1 py-1.5 text-xs font-medium text-white bg-green-600 rounded hover:bg-green-700 transition-colors"
              >
                Extraer
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
