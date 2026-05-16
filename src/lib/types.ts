export interface ReferenceImage {
  file: File;
  base64: string;
  preview: string; // object URL for preview
}

export type ImageType = 'reference' | 'free';

export interface CarouselPrompt {
  index: number;
  prompt: string;
  overlayText: string;
  overlayText2: string;
  imageType: ImageType;
}

export interface GeneratedImage {
  index: number;
  prompt: string;
  imageBase64: string;
  overlayText: string;
  overlayText2: string;
  status: 'pending' | 'generating' | 'done' | 'error';
  error?: string;
}

export interface OverlayOptions {
  position: 'top' | 'center' | 'bottom';
  fontSize: number;
  fontFamily: string;
  textColor: string;
  backgroundColor: string;
  backgroundOpacity: number;
  padding: number;
  borderRadius: number;
  strokeColor: string;
  strokeWidth: number;
  imageOverlayColor: string;
  imageOverlayOpacity: number;
}

export const DEFAULT_OVERLAY_OPTIONS: OverlayOptions = {
  position: 'bottom',
  fontSize: 32,
  fontFamily: 'Arial, sans-serif',
  textColor: '#FFFFFF',
  backgroundColor: '#000000',
  backgroundOpacity: 0.6,
  padding: 16,
  borderRadius: 12,
  strokeColor: '#000000',
  strokeWidth: 0,
  imageOverlayColor: '#000000',
  imageOverlayOpacity: 0,
};

export const DEFAULT_OVERLAY_OPTIONS_2: OverlayOptions = {
  position: 'top',
  fontSize: 22,
  fontFamily: 'Arial, sans-serif',
  textColor: '#FFFFFF',
  backgroundColor: '#000000',
  backgroundOpacity: 0.6,
  padding: 12,
  borderRadius: 10,
  strokeColor: '#000000',
  strokeWidth: 0,
  imageOverlayColor: '#000000',
  imageOverlayOpacity: 0,
};

export interface FinalImage {
  index: number;
  blob: Blob;
  previewUrl: string;
  overlayText: string;
  overlayText2: string;
}

export interface DriveUploadResult {
  filename: string;
  fileId: string;
  publicUrl: string;
  webViewUrl: string;
}

export interface CarouselSession {
  referenceImages: ReferenceImage[];
  generalPrompt: string;
  numberOfImages: number;
  prompts: CarouselPrompt[];
  generatedImages: GeneratedImage[];
  finalImages: FinalImage[];
  driveResults: DriveUploadResult[];
}

export type WizardStep = 1 | 2 | 3 | 4 | 5;

// --- OpenAI Batch API ---

export type BatchStatus =
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'cancelling'
  | 'cancelled'
  | 'expired';

export interface BatchJob {
  ids: string[];
  status: BatchStatus;
  total: number;
  completed: number;
  failed: number;
  createdAt: number;
  customIdMap: Record<string, number>;
  prompts: CarouselPrompt[];
  overlayLanguage: string;
  referenceFileId?: string;
}

// --- TikTok Analysis Types ---

export type AppMode = 'analyze' | 'analyze-instagram' | 'generate' | 'analyze-carousel';

export type AnalyzeStep = 'input' | 'loading' | 'results';

export type CarouselAnalyzerStep = 'input' | 'loading' | 'review' | 'analyzing' | 'result';

export interface CarouselAnalysisResult {
  generalPrompt: string;
  captionVariation: string;
  originalCaption: string;
  carouselImageUrls: string[];
}

export interface CarouselBookmark {
  id: string;
  url: string;
  platform: 'tiktok' | 'instagram' | 'unknown';
  addedAt: string;
}

export interface CarouselScrapeResult {
  imageUrls: string[];
  overlayTexts: string[]; // parallel array, same length as imageUrls
  originalCaption: string;
}

export interface InstagramResult {
  id: string;
  url: string;
  shortCode: string;
  caption: string;
  likesCount: number;
  commentsCount: number;
  timestamp: string;
  ownerUsername: string;
  ownerFullName: string;
  followers: number;
  imageUrls: string[];
  viralityRatio: number;
}

export interface TikTokAuthorMeta {
  id: string;
  name: string;
  nickName: string;
  fans: number;
  avatar: string;
}

export interface TikTokResult {
  id: string;
  webVideoUrl: string;
  text: string;
  playCount: number;
  diggCount: number;
  commentCount: number;
  shareCount: number;
  createTimeISO: string;
  authorMeta: TikTokAuthorMeta;
  imageUrls: string[];
  viralityRatio: number;
}
