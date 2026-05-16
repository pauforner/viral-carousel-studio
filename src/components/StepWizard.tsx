'use client';

import { WizardStep } from '@/lib/types';

const STEPS: { step: WizardStep; label: string }[] = [
  { step: 1, label: 'Subir imágenes' },
  { step: 2, label: 'Prompt' },
  { step: 3, label: 'Revisar prompts' },
  { step: 4, label: 'Imágenes + overlay' },
  { step: 5, label: 'Guardar' },
];

interface StepWizardProps {
  currentStep: WizardStep;
  maxReachedStep?: WizardStep;
  onStepClick?: (step: WizardStep) => void;
}

export default function StepWizard({ currentStep, maxReachedStep, onStepClick }: StepWizardProps) {
  const maxStep = maxReachedStep ?? currentStep;

  return (
    <nav className="mb-8">
      <ol className="flex items-center gap-2">
        {STEPS.map(({ step, label }) => {
          const isActive = step === currentStep;
          const isCompleted = step < currentStep;
          const isReachableForward = step > currentStep && step <= maxStep;
          const isClickable = onStepClick && !isActive && step <= maxStep;

          return (
            <li key={step} className="flex items-center gap-2 flex-1">
              <button
                onClick={() => isClickable && onStepClick(step)}
                disabled={!isClickable}
                className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : isCompleted
                      ? 'bg-blue-100 text-blue-700 hover:bg-blue-200 cursor-pointer'
                      : isReachableForward
                        ? 'bg-blue-50 text-blue-500 hover:bg-blue-100 cursor-pointer'
                        : 'bg-gray-100 text-gray-400'
                }`}
              >
                <span
                  className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isActive
                      ? 'bg-white text-blue-600'
                      : isCompleted
                        ? 'bg-blue-600 text-white'
                        : isReachableForward
                          ? 'bg-blue-200 text-blue-600'
                          : 'bg-gray-300 text-gray-500'
                  }`}
                >
                  {isCompleted ? '✓' : step}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </button>
              {step < 5 && (
                <div
                  className={`hidden sm:block w-4 h-0.5 ${isCompleted ? 'bg-blue-400' : 'bg-gray-200'}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
