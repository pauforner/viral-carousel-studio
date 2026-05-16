'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  ReferenceImage,
  CarouselPrompt,
  GeneratedImage,
  FinalImage,
  OverlayOptions,
  DEFAULT_OVERLAY_OPTIONS,
  DEFAULT_OVERLAY_OPTIONS_2,
  WizardStep,
  BatchJob,
  BatchStatus,
} from '@/lib/types';
import { applyTextOverlay } from '@/lib/canvas';

const BATCH_STORAGE_KEY = 'carousel-batch-job';
const BATCH_TTL_MS = 24 * 60 * 60 * 1000;
const POLL_INITIAL_MS = 10_000;
const POLL_LATE_MS = 30_000;
const POLL_LATE_AFTER_MS = 2 * 60 * 1000;

function loadBatchJob(): BatchJob | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BATCH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BatchJob;
    if (!parsed.createdAt || Date.now() - parsed.createdAt > BATCH_TTL_MS) {
      window.localStorage.removeItem(BATCH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveBatchJob(job: BatchJob) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(BATCH_STORAGE_KEY, JSON.stringify(job));
}

function clearBatchJob() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(BATCH_STORAGE_KEY);
}

export function useCarouselGenerator() {
  const [step, setStepRaw] = useState<WizardStep>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<WizardStep>(1);

  const setStep = useCallback((newStep: WizardStep) => {
    setStepRaw(newStep);
    setMaxReachedStep((prev) => (newStep > prev ? newStep : prev));
  }, []);
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);
  const [generalPrompt, setGeneralPrompt] = useState('');
  const [numberOfImages, setNumberOfImages] = useState(4);
  const [imageStyle, setImageStyle] = useState('none');
  const [prompts, setPrompts] = useState<CarouselPrompt[]>([]);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [overlayOptions, setOverlayOptions] = useState<OverlayOptions>(DEFAULT_OVERLAY_OPTIONS);
  const [overlayOptions2, setOverlayOptions2] = useState<OverlayOptions>(DEFAULT_OVERLAY_OPTIONS_2);
  const [finalImages, setFinalImages] = useState<FinalImage[]>([]);
  const [overlayLanguage, setOverlayLanguage] = useState('es');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [regeneratingIndex, setRegeneratingIndex] = useState<number | null>(null);
  const [batchJob, setBatchJob] = useState<BatchJob | null>(null);

  const pollingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const batchJobRef = useRef<BatchJob | null>(null);

  // Keep ref in sync with state — needed because polling closure captures stale state
  useEffect(() => {
    batchJobRef.current = batchJob;
  }, [batchJob]);

  const stopPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      clearTimeout(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
  }, []);

  const finishWithError = useCallback(
    (status: BatchStatus, message: string) => {
      stopPolling();
      clearBatchJob();
      setBatchJob((prev) => (prev ? { ...prev, status } : prev));
      setGeneratedImages((prev) =>
        prev.map((img) =>
          img.status === 'pending' || img.status === 'generating'
            ? { ...img, status: 'error' as const, error: message }
            : img
        )
      );
      setError(message);
      setIsLoading(false);
    },
    [stopPolling]
  );

  const finishWithResults = useCallback(
    async (job: BatchJob) => {
      try {
        const refParam = job.referenceFileId ? `&refFileId=${job.referenceFileId}` : '';
        const res = await fetch(`/api/batch-results?ids=${job.ids.join(',')}${refParam}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Failed to fetch batch results');
        }
        const data = (await res.json()) as {
          results: Array<{ customId: string; imageBase64?: string; error?: string }>;
        };

        setGeneratedImages((prev) => {
          const next = [...prev];
          for (const r of data.results) {
            const idx = job.customIdMap[r.customId];
            if (typeof idx !== 'number') continue;
            const i = next.findIndex((img) => img.index === idx);
            if (i === -1) continue;
            if (r.imageBase64) {
              next[i] = { ...next[i], imageBase64: r.imageBase64, status: 'done' };
            } else {
              next[i] = {
                ...next[i],
                status: 'error',
                error: r.error || 'Batch returned no image',
              };
            }
          }
          // Any remaining pending → error
          return next.map((img) =>
            img.status === 'pending' || img.status === 'generating'
              ? { ...img, status: 'error', error: 'Image not returned by batch' }
              : img
          );
        });

        setBatchJob((prev) => (prev ? { ...prev, status: 'completed' } : prev));
        clearBatchJob();
        setIsLoading(false);
      } catch (err) {
        finishWithError(
          'failed',
          err instanceof Error ? err.message : 'Failed to fetch results'
        );
      }
    },
    [finishWithError]
  );

  const pollOnce = useCallback(async () => {
    const job = batchJobRef.current;
    if (!job) return;

    try {
      const res = await fetch(`/api/batch-status?ids=${job.ids.join(',')}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to retrieve batch status');
      }
      const data = (await res.json()) as {
        aggregate: {
          status: BatchStatus;
          completed: number;
          failed: number;
          total: number;
        };
      };

      const updated: BatchJob = {
        ...job,
        status: data.aggregate.status,
        completed: data.aggregate.completed,
        failed: data.aggregate.failed,
        total: data.aggregate.total || job.total,
      };
      setBatchJob(updated);
      saveBatchJob(updated);

      if (data.aggregate.status === 'completed') {
        await finishWithResults(updated);
        return;
      }
      if (
        data.aggregate.status === 'failed' ||
        data.aggregate.status === 'expired' ||
        data.aggregate.status === 'cancelled'
      ) {
        finishWithError(
          data.aggregate.status,
          data.aggregate.status === 'cancelled'
            ? 'Lote cancelado'
            : 'El lote falló o expiró'
        );
        return;
      }

      // Still in progress — schedule next poll with backoff
      const elapsed = Date.now() - job.createdAt;
      const interval = elapsed > POLL_LATE_AFTER_MS ? POLL_LATE_MS : POLL_INITIAL_MS;
      pollingTimerRef.current = setTimeout(pollOnce, interval);
    } catch (err) {
      // Transient error — keep polling, just log
      console.error('Polling error:', err);
      pollingTimerRef.current = setTimeout(pollOnce, POLL_INITIAL_MS);
    }
  }, [finishWithError, finishWithResults]);

  const startPolling = useCallback(() => {
    stopPolling();
    pollingTimerRef.current = setTimeout(pollOnce, POLL_INITIAL_MS);
  }, [pollOnce, stopPolling]);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const stored = loadBatchJob();
    if (!stored) return;
    if (
      stored.status === 'completed' ||
      stored.status === 'failed' ||
      stored.status === 'cancelled' ||
      stored.status === 'expired'
    ) {
      clearBatchJob();
      return;
    }

    setPrompts(stored.prompts);
    setOverlayLanguage(stored.overlayLanguage);
    setGeneratedImages(
      stored.prompts.map((p) => ({
        index: p.index,
        prompt: p.prompt,
        imageBase64: '',
        overlayText: p.overlayText,
        overlayText2: p.overlayText2,
        status: 'pending' as const,
      }))
    );
    setBatchJob(stored);
    batchJobRef.current = stored;
    setStepRaw(4);
    setMaxReachedStep((prev) => (prev < 4 ? 4 : prev));
    setIsLoading(true);
    pollingTimerRef.current = setTimeout(pollOnce, POLL_INITIAL_MS);
    return () => stopPolling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clean up polling timer on unmount
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const generatePrompts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const styleMap: Record<string, string> = {
      selfie: ' Image style for person shots: casual selfie taken with front-facing smartphone camera, arm visible or cropped.',
      mirror_selfie: ' Image style for person shots: selfie taken in front of a mirror, smartphone visible in the reflection.',
      casual: ' Image style for person shots: casual photo taken by someone else with a smartphone, natural and unposed.',
      action: ' Image style for person shots: dynamic action shot capturing movement, slightly blurred background suggesting motion.',
      closeup: ' Image style for person shots: close-up framing showing face and upper chest, shallow depth of field.',
      medium: ' Image style for person shots: medium shot from waist up, natural framing.',
      full_body: ' Image style for person shots: full body shot showing the complete figure from head to feet.',
    };
    const finalPrompt = generalPrompt + (styleMap[imageStyle] || '');

    try {
      const res = await fetch('/api/generate-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ generalPrompt: finalPrompt, numberOfImages, overlayLanguage }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to generate prompts');
      }
      const data = await res.json();
      const newPrompts: CarouselPrompt[] = data.prompts.map((p: string, i: number) => ({
        index: i,
        prompt: p,
        overlayText: data.overlayTexts[i] || '',
        overlayText2: data.overlayTexts2?.[i] || '',
        imageType: data.imageTypes?.[i] === 'free' ? 'free' as const : 'reference' as const,
      }));
      setPrompts(newPrompts);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error generating prompts');
    } finally {
      setIsLoading(false);
    }
  }, [generalPrompt, numberOfImages, imageStyle, overlayLanguage, setStep]);

  const generateImages = useCallback(async () => {
    const hasReferencePrompts = prompts.some((p) => p.imageType === 'reference');
    if (hasReferencePrompts && referenceImages.length === 0) {
      setError('Se necesita una imagen de referencia para las imágenes de tipo "referencia"');
      return;
    }
    setIsLoading(true);
    setError(null);

    // Initialize generated images as pending
    const initial: GeneratedImage[] = prompts.map((p) => ({
      index: p.index,
      prompt: p.prompt,
      imageBase64: '',
      overlayText: p.overlayText,
      overlayText2: p.overlayText2,
      status: 'pending' as const,
    }));
    setGeneratedImages(initial);
    setStep(4);

    const refImage = referenceImages[0];

    try {
      const res = await fetch('/api/generate-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompts,
          ...(refImage
            ? {
                referenceImage: {
                  base64: refImage.base64,
                  mimeType: refImage.file.type,
                },
              }
            : {}),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to submit batch');
      }

      const data = (await res.json()) as {
        batchIds: string[];
        total: number;
        customIdMap: Record<string, number>;
        referenceFileId?: string;
      };

      const job: BatchJob = {
        ids: data.batchIds,
        status: 'in_progress',
        total: data.total,
        completed: 0,
        failed: 0,
        createdAt: Date.now(),
        customIdMap: data.customIdMap,
        prompts,
        overlayLanguage,
        referenceFileId: data.referenceFileId,
      };
      setBatchJob(job);
      batchJobRef.current = job;
      saveBatchJob(job);
      startPolling();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al crear el lote';
      setError(msg);
      setGeneratedImages((prev) =>
        prev.map((img) =>
          img.status === 'pending'
            ? { ...img, status: 'error', error: msg }
            : img
        )
      );
      setIsLoading(false);
    }
  }, [prompts, referenceImages, overlayLanguage, setStep, startPolling]);

  const stopGenerating = useCallback(async () => {
    const job = batchJobRef.current;
    if (!job) {
      setIsLoading(false);
      return;
    }
    stopPolling();
    try {
      await fetch('/api/batch-cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: job.ids, refFileId: job.referenceFileId }),
      });
    } catch (err) {
      console.error('Cancel error:', err);
    }
    finishWithError('cancelled', 'Lote cancelado');
  }, [stopPolling, finishWithError]);

  const retryImage = useCallback(
    async (index: number) => {
      const prompt = prompts[index];
      const isFree = prompt.imageType === 'free';

      if (!isFree && referenceImages.length === 0) return;

      setGeneratedImages((prev) =>
        prev.map((img) =>
          img.index === index ? { ...img, status: 'generating', error: undefined } : img
        )
      );

      const refImage = referenceImages[0];

      try {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...(!isFree && refImage ? {
              referenceImage: refImage.base64,
              referenceImageMimeType: refImage.file.type,
            } : {}),
            prompt: prompt.prompt,
            imageType: prompt.imageType,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to generate image');
        }

        const data = await res.json();
        setGeneratedImages((prev) =>
          prev.map((img) =>
            img.index === index
              ? { ...img, imageBase64: data.imageBase64, status: 'done' }
              : img
          )
        );
      } catch (err) {
        setGeneratedImages((prev) =>
          prev.map((img) =>
            img.index === index
              ? {
                  ...img,
                  status: 'error',
                  error: err instanceof Error ? err.message : 'Error',
                }
              : img
          )
        );
      }
    },
    [prompts, referenceImages]
  );

  const regenerateImage = useCallback(
    async (index: number, modificationPrompt: string) => {
      if (regeneratingIndex !== null) return;
      const currentImage = generatedImages.find((img) => img.index === index);
      if (!currentImage || currentImage.status !== 'done') return;

      setRegeneratingIndex(index);
      try {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: modificationPrompt,
            referenceImage: currentImage.imageBase64,
            referenceImageMimeType: 'image/png',
            isRegeneration: true,
          }),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to regenerate image');
        }
        const data = await res.json();
        setGeneratedImages((prev) =>
          prev.map((img) =>
            img.index === index ? { ...img, imageBase64: data.imageBase64 } : img
          )
        );
        return { success: true };
      } catch (err) {
        return { success: false, error: err instanceof Error ? err.message : 'Error al regenerar' };
      } finally {
        setRegeneratingIndex(null);
      }
    },
    [generatedImages, regeneratingIndex]
  );

  const updateOverlayText = useCallback((index: number, text: string) => {
    setGeneratedImages((prev) =>
      prev.map((img) => (img.index === index ? { ...img, overlayText: text } : img))
    );
  }, []);

  const updateOverlayText2 = useCallback((index: number, text: string) => {
    setGeneratedImages((prev) =>
      prev.map((img) => (img.index === index ? { ...img, overlayText2: text } : img))
    );
  }, []);

  const downloadAsZip = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Apply overlays to all completed images
      const doneImages = generatedImages.filter((img) => img.status === 'done');
      const finals: FinalImage[] = [];

      for (const img of doneImages) {
        const imgSrc = `data:image/png;base64,${img.imageBase64}`;
        const blob = await applyTextOverlay(imgSrc, img.overlayText, overlayOptions, img.overlayText2, overlayOptions2);
        finals.push({
          index: img.index,
          blob,
          previewUrl: URL.createObjectURL(blob),
          overlayText: img.overlayText,
          overlayText2: img.overlayText2,
        });
      }

      setFinalImages(finals);

      // Build ZIP (dynamic import to keep it client-only)
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      finals.forEach((f) => zip.file(`carousel_${f.index + 1}.png`, f.blob));
      const zipBlob = await zip.generateAsync({ type: 'blob' });

      const suggestedName = `carousel_${new Date().toISOString().slice(0, 10)}.zip`;

      // Trigger download via a hidden anchor (works on all browsers)
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = suggestedName;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10_000);

      setStep(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al descargar');
    } finally {
      setIsLoading(false);
    }
  }, [generatedImages, overlayOptions, overlayOptions2, setStep]);

  return {
    // State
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

    // Actions
    maxReachedStep,
    setStep,
    setReferenceImages,
    setGeneralPrompt,
    setNumberOfImages,
    setImageStyle,
    setOverlayLanguage,
    stopGenerating,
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
  };
}
