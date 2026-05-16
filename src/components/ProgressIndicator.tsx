'use client';

interface ProgressIndicatorProps {
  current: number;
  total: number;
  label?: string;
}

export default function ProgressIndicator({ current, total, label }: ProgressIndicatorProps) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-gray-600">
        <span>{label || `Generando imagen ${current} de ${total}`}</span>
        <span>{percent}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
