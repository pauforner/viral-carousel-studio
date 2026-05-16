'use client';

interface AnalyzeInputProps {
  keywords: string;
  resultsPerPage: number;
  searchDatePosted: string;
  onKeywordsChange: (v: string) => void;
  onResultsPerPageChange: (v: number) => void;
  onSearchDatePostedChange: (v: string) => void;
  isLoading: boolean;
  onAnalyze: () => void;
}

const DATE_OPTIONS = [
  { value: '1', label: 'Último día' },
  { value: '2', label: 'Última semana' },
  { value: '3', label: 'Último mes' },
  { value: '0', label: 'Siempre' },
];

export default function AnalyzeInput({
  keywords,
  resultsPerPage,
  searchDatePosted,
  onKeywordsChange,
  onResultsPerPageChange,
  onSearchDatePostedChange,
  isLoading,
  onAnalyze,
}: AnalyzeInputProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Hashtags (separados por comas)
        </label>
        <textarea
          value={keywords}
          onChange={(e) => onKeywordsChange(e.target.value)}
          placeholder="Ej: inflammation, antiinflammatory, guthealth"
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-y"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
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
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Rango de fecha
          </label>
          <select
            value={searchDatePosted}
            onChange={(e) => onSearchDatePostedChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            {DATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={onAnalyze}
        disabled={isLoading || keywords.trim().length === 0}
        className="w-full py-3 px-4 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        Escrapear
      </button>
    </div>
  );
}
