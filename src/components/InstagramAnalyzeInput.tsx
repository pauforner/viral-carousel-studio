'use client';

interface InstagramAnalyzeInputProps {
  keywords: string;
  resultsPerPage: number;
  onKeywordsChange: (v: string) => void;
  onResultsPerPageChange: (v: number) => void;
  isLoading: boolean;
  onAnalyze: () => void;
}

export default function InstagramAnalyzeInput({
  keywords,
  resultsPerPage,
  onKeywordsChange,
  onResultsPerPageChange,
  isLoading,
  onAnalyze,
}: InstagramAnalyzeInputProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Palabras clave (separadas por comas)
        </label>
        <textarea
          value={keywords}
          onChange={(e) => onKeywordsChange(e.target.value)}
          placeholder="Ej: inflammation, gut health, anti-aging"
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-y"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Resultados por busqueda
        </label>
        <input
          type="number"
          value={resultsPerPage}
          onChange={(e) => onResultsPerPageChange(Number(e.target.value))}
          min={10}
          max={100}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
        />
      </div>

      <button
        onClick={onAnalyze}
        disabled={isLoading || keywords.trim().length === 0}
        className="w-full py-3 px-4 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        Escrapear
      </button>
    </div>
  );
}
