'use client';

import { AppMode } from '@/lib/types';

interface ModeSelectorProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export default function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  const isScrapeMode = mode === 'analyze-instagram' || mode === 'analyze';

  return (
    <div className="space-y-2 mb-6">
      {/* Main tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => { if (!isScrapeMode) onModeChange('analyze-instagram'); }}
          className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm transition-colors ${
            isScrapeMode
              ? 'bg-orange-500 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Escrapear
        </button>
        <button
          onClick={() => onModeChange('analyze-carousel')}
          className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm transition-colors ${
            mode === 'analyze-carousel'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Analizar
        </button>
        <button
          onClick={() => onModeChange('generate')}
          className={`flex-1 py-2.5 px-4 rounded-lg font-medium text-sm transition-colors ${
            mode === 'generate'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Generar
        </button>
      </div>

      {/* Sub-options for Escrapear */}
      {isScrapeMode && (
        <div className="flex gap-2">
          <button
            onClick={() => onModeChange('analyze-instagram')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              mode === 'analyze-instagram'
                ? 'bg-orange-100 text-orange-700 border border-orange-300'
                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Instagram
          </button>
          <button
            onClick={() => onModeChange('analyze')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              mode === 'analyze'
                ? 'bg-orange-100 text-orange-700 border border-orange-300'
                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            TikTok
          </button>
        </div>
      )}
    </div>
  );
}
