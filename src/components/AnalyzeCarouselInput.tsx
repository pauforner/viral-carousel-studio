'use client';

interface AnalyzeCarouselInputProps {
  url: string;
  onUrlChange: (url: string) => void;
  onAnalyze: () => void;
  onSave: () => void;
  isLoading: boolean;
  error: string | null;
}

export default function AnalyzeCarouselInput({
  url,
  onUrlChange,
  onAnalyze,
  onSave,
  isLoading,
  error,
}: AnalyzeCarouselInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading && url.trim()) {
      onAnalyze();
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          URL del carrusel (TikTok o Instagram)
        </label>
        <input
          type="url"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="https://www.tiktok.com/@usuario/photo/1234567890"
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
        />
        <p className="mt-1 text-xs text-gray-400">
          TikTok: la URL debe contener{' '}
          <code className="bg-gray-100 px-1 rounded">/photo/</code>
          {' · '}Instagram:{' '}
          <code className="bg-gray-100 px-1 rounded">instagram.com/p/</code>
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={onSave}
          disabled={!url.trim()}
          className="py-3 px-4 border border-green-600 text-green-700 font-medium rounded-lg hover:bg-green-50 disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          Guardar
        </button>
        <button
          onClick={onAnalyze}
          disabled={isLoading || !url.trim()}
          className="flex-1 py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Extraer carrusel
        </button>
      </div>
    </div>
  );
}
