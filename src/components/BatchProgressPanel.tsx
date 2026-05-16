'use client';

import { useEffect, useState } from 'react';

interface BatchProgressPanelProps {
  completed: number;
  total: number;
  createdAt: number;
  onCancel: () => void;
}

function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) {
    return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export default function BatchProgressPanel({
  completed,
  total,
  createdAt,
  onCancel,
}: BatchProgressPanelProps) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const elapsed = formatElapsed(now - createdAt);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <p className="text-sm font-semibold text-blue-900">
              Generando carrusel en lote
            </p>
          </div>
          <p className="text-xs text-blue-700 mt-1">
            {completed} de {total} imágenes listas · tiempo transcurrido {elapsed}
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Puedes cerrar esta pestaña y volver luego — el progreso se guarda automáticamente.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="flex-shrink-0 text-xs font-medium text-red-600 hover:text-red-700 underline"
        >
          Cancelar lote
        </button>
      </div>
      <div className="w-full bg-blue-100 rounded-full h-1.5">
        <div
          className="bg-blue-500 h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
