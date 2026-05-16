'use client';

import { useState } from 'react';
import { AppMode } from '@/lib/types';
import { useCarouselGenerator } from '@/hooks/useCarouselGenerator';
import ModeSelector from '@/components/ModeSelector';
import AnalyzeView from '@/components/AnalyzeView';
import InstagramAnalyzeView from '@/components/InstagramAnalyzeView';
import AnalyzeCarouselView from '@/components/AnalyzeCarouselView';
import StepWizard from '@/components/StepWizard';
import ImageUploader from '@/components/ImageUploader';
import PromptInput from '@/components/PromptInput';
import PromptReview from '@/components/PromptReview';
import ImageGallery from '@/components/ImageGallery';
import TextOverlayEditor from '@/components/TextOverlayEditor';
import ProgressIndicator from '@/components/ProgressIndicator';
import BatchProgressPanel from '@/components/BatchProgressPanel';

export default function Home() {
  const [mode, setMode] = useState<AppMode>('generate');

  const {
    step,
    referenceImages,
    generalPrompt,
    numberOfImages,
    imageStyle,
    overlayLanguage,
    prompts,
    generatedImages,
    overlayOptions,
    overlayOptions2,
    finalImages,
    isLoading,
    error,
    batchJob,
    maxReachedStep,
    setStep,
    setReferenceImages,
    setGeneralPrompt,
    setNumberOfImages,
    setImageStyle,
    setOverlayLanguage,
    setPrompts,
    setOverlayOptions,
    setOverlayOptions2,
    updateOverlayText,
    updateOverlayText2,
    generatePrompts,
    generateImages,
    retryImage,
    regeneratingIndex,
    regenerateImage,
    downloadAsZip,
    setError,
    stopGenerating,
  } = useCarouselGenerator();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent" style={{ fontFamily: "'Clash Display', sans-serif" }}>
          Generador de Carruseles Virales
        </h1>
        <p className="text-gray-500 text-sm mb-6">
          Analiza carruseles virales y genera los tuyos con IA
        </p>

        <ModeSelector mode={mode} onModeChange={setMode} />

        <div className={mode !== 'analyze-instagram' ? 'hidden' : ''}>
          <InstagramAnalyzeView />
        </div>

        <div className={mode !== 'analyze' ? 'hidden' : ''}>
          <AnalyzeView />
        </div>

        <div className={mode !== 'analyze-carousel' ? 'hidden' : ''}>
          <AnalyzeCarouselView />
        </div>

        <div className={mode !== 'generate' ? 'hidden' : ''}>
          <>
        <StepWizard currentStep={step} maxReachedStep={maxReachedStep} onStepClick={setStep} />

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
            <button
              onClick={() => setError(null)}
              className="ml-2 text-red-500 hover:text-red-700 font-medium"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Step 1: Upload reference images */}
        {step === 1 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Sube las imágenes de referencia
            </h2>
            <ImageUploader images={referenceImages} onImagesChange={setReferenceImages} />
            <button
              onClick={() => setStep(2)}
              disabled={false}
              className="mt-6 w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Siguiente
            </button>
          </section>
        )}

        {/* Step 2: Enter prompt and config */}
        {step === 2 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Describe tu carrusel
            </h2>
            <PromptInput
              generalPrompt={generalPrompt}
              numberOfImages={numberOfImages}
              imageStyle={imageStyle}
              overlayLanguage={overlayLanguage}
              onPromptChange={setGeneralPrompt}
              onNumberChange={setNumberOfImages}
              onStyleChange={setImageStyle}
              onLanguageChange={setOverlayLanguage}
              isLoading={isLoading}
              onGenerate={generatePrompts}
            />
          </section>
        )}

        {/* Step 3: Review and edit individual prompts */}
        {step === 3 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Revisa los prompts individuales
            </h2>
            <PromptReview
              prompts={prompts}
              onPromptsChange={setPrompts}
              isLoading={isLoading}
              onGenerateImages={generateImages}
              onStopGenerating={stopGenerating}
            />
          </section>
        )}

        {/* Step 4: View generated images + edit overlays */}
        {step === 4 && (
          <section className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">
              Imágenes generadas
            </h2>

            {batchJob && batchJob.status === 'in_progress' && (
              <BatchProgressPanel
                completed={batchJob.completed}
                total={batchJob.total}
                createdAt={batchJob.createdAt}
                onCancel={stopGenerating}
              />
            )}

            {isLoading && !batchJob && (
              <ProgressIndicator
                current={0}
                total={prompts.length}
                label="Preparando lote..."
              />
            )}

            {/* Show gallery while generating */}
            {generatedImages.some((img) => img.status !== 'done') && (
              <ImageGallery images={generatedImages} onRetry={retryImage} />
            )}

            {/* Show overlay editor once all images are generated */}
            {!isLoading && generatedImages.filter((img) => img.status === 'done').length > 0 && (
              <>
                <TextOverlayEditor
                  images={generatedImages}
                  overlayOptions={overlayOptions}
                  overlayOptions2={overlayOptions2}
                  onOverlayTextChange={updateOverlayText}
                  onOverlayText2Change={updateOverlayText2}
                  onOverlayOptionsChange={setOverlayOptions}
                  onOverlayOptions2Change={setOverlayOptions2}
                  regeneratingIndex={regeneratingIndex}
                  onRegenerateImage={regenerateImage}
                />
                <button
                  onClick={downloadAsZip}
                  disabled={isLoading || regeneratingIndex !== null}
                  className="w-full py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Preparando descarga...' : 'Descargar carrusel (ZIP)'}
                </button>
              </>
            )}
          </section>
        )}

        {/* Step 5: Results */}
        {step === 5 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Carrusel descargado
            </h2>
            <p className="text-sm text-gray-500">
              El ZIP con tus imágenes se ha guardado en tu ordenador.
            </p>

            <div className="grid grid-cols-2 gap-3">
              {finalImages.map((img) => (
                <img
                  key={img.index}
                  src={img.previewUrl}
                  alt={`Slide ${img.index + 1}`}
                  className="w-full rounded-lg border border-gray-200"
                />
              ))}
            </div>

            <button
              onClick={() => setStep(1)}
              className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Crear otro carrusel
            </button>
          </section>
        )}
          </>
        </div>
      </div>
    </main>
  );
}
