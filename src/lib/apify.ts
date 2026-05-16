import { TikTokResult, TikTokAuthorMeta, InstagramResult } from './types';
import { getApifyTokenOrThrow } from './config';

const ACTOR_ID = 'clockworks~tiktok-scraper';

interface ScrapeTikTokOptions {
  resultsPerPage?: number;
  searchDatePosted?: string;
}

interface RawTikTokItem {
  id?: string;
  webVideoUrl?: string;
  text?: string;
  playCount?: number;
  diggCount?: number;
  commentCount?: number;
  shareCount?: number;
  createTimeISO?: string;
  isSlideshow?: boolean;
  authorMeta?: {
    id?: string;
    name?: string;
    nickName?: string;
    fans?: number;
    following?: number;
    avatar?: string;
  };
  imageUrls?: string[];
  slideshowImages?: string[];
  images?: string[];
}

export async function scrapeTikTok(
  keywords: string[],
  options: ScrapeTikTokOptions = {}
): Promise<TikTokResult[]> {
  const token = await getApifyTokenOrThrow();

  const { resultsPerPage = 50, searchDatePosted = '2' } = options;

  const body = {
    commentsPerPost: 0,
    excludePinnedPosts: false,
    hashtags: keywords,
    maxRepliesPerComment: 0,
    proxyCountryCode: 'None',
    resultsPerPage,
    scrapeRelatedVideos: false,
    searchDatePosted,
    searchSorting: '1',
    shouldDownloadAvatars: false,
    shouldDownloadCovers: false,
    shouldDownloadMusicCovers: false,
    shouldDownloadSlideshowImages: true,
    shouldDownloadVideos: false,
    videoKvStoreIdOrName: 'TikTokStorage',
  };

  const url = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items?token=${token}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error de Apify (${response.status}): ${errorText}`);
  }

  const rawItems: RawTikTokItem[] = await response.json();

  // Filter only carousels (isSlideshow flag) and transform
  const results: TikTokResult[] = rawItems
    .filter((item) => item.isSlideshow === true)
    .map((item) => {
      const fans = item.authorMeta?.fans ?? 0;
      const playCount = item.playCount ?? 0;
      const viralityRatio = fans > 0 ? playCount / fans : 0;

      const authorMeta: TikTokAuthorMeta = {
        id: item.authorMeta?.id ?? '',
        name: item.authorMeta?.name ?? '',
        nickName: item.authorMeta?.nickName ?? '',
        fans,
        avatar: item.authorMeta?.avatar ?? '',
      };

      // Images can come in different fields depending on the scraper version
      const imageUrls =
        item.imageUrls ?? item.slideshowImages ?? item.images ?? [];

      return {
        id: item.id ?? '',
        webVideoUrl: item.webVideoUrl ?? '',
        text: item.text ?? '',
        playCount,
        diggCount: item.diggCount ?? 0,
        commentCount: item.commentCount ?? 0,
        shareCount: item.shareCount ?? 0,
        createTimeISO: item.createTimeISO ?? '',
        authorMeta,
        imageUrls,
        viralityRatio,
      };
    })
    .sort((a, b) => b.viralityRatio - a.viralityRatio);

  return results;
}

export async function scrapeTikTokByUrl(url: string): Promise<TikTokResult | null> {
  const token = await getApifyTokenOrThrow();

  const body = {
    commentsPerPost: 0,
    excludePinnedPosts: false,
    maxRepliesPerComment: 0,
    postURLs: [url],
    proxyCountryCode: 'None',
    scrapeRelatedVideos: false,
    shouldDownloadAvatars: false,
    shouldDownloadCovers: true,
    shouldDownloadMusicCovers: false,
    shouldDownloadSlideshowImages: true,
    shouldDownloadVideos: false,
  };

  const endpoint = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items?token=${token}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error de Apify (${response.status}): ${errorText}`);
  }

  // Use unknown[] so we can inspect ALL fields Apify returns, not just typed ones
  const rawItems: Record<string, unknown>[] = await response.json();

  if (!rawItems || rawItems.length === 0) return null;

  const carouselItem = rawItems[0];

  // When scraping by URL, images come in slideshowImageLinks[].downloadLink
  // (Apify KV store copies, more stable than TikTok CDN signed URLs).
  // Fall back to tiktokLink, then legacy flat arrays.
  type SlideshowImageLink = { tiktokLink?: string; downloadLink?: string };
  const slideshowLinks = carouselItem.slideshowImageLinks as SlideshowImageLink[] | undefined;
  const imageUrls: string[] = slideshowLinks && slideshowLinks.length > 0
    ? slideshowLinks.map((l) => l.downloadLink ?? l.tiktokLink ?? '').filter(Boolean)
    : (
        (carouselItem.imageUrls as string[] | undefined) ??
        (carouselItem.slideshowImages as string[] | undefined) ??
        (carouselItem.images as string[] | undefined) ??
        []
      );

  const authorRaw = carouselItem.authorMeta as RawTikTokItem['authorMeta'];
  const fans = authorRaw?.fans ?? 0;
  const playCount = (carouselItem.playCount as number | undefined) ?? 0;

  const authorMeta: TikTokAuthorMeta = {
    id: authorRaw?.id ?? '',
    name: authorRaw?.name ?? '',
    nickName: authorRaw?.nickName ?? '',
    fans,
    avatar: authorRaw?.avatar ?? '',
  };

  return {
    id: (carouselItem.id as string | undefined) ?? '',
    webVideoUrl: (carouselItem.webVideoUrl as string | undefined) ?? '',
    text: (carouselItem.text as string | undefined) ?? '',
    playCount,
    diggCount: (carouselItem.diggCount as number | undefined) ?? 0,
    commentCount: (carouselItem.commentCount as number | undefined) ?? 0,
    shareCount: (carouselItem.shareCount as number | undefined) ?? 0,
    createTimeISO: (carouselItem.createTimeISO as string | undefined) ?? '',
    authorMeta,
    imageUrls,
    viralityRatio: fans > 0 ? playCount / fans : 0,
  };
}

const INSTAGRAM_ACTOR_ID = 'apify~instagram-hashtag-scraper';

interface RawInstagramItem {
  id?: string;
  type?: string;
  shortCode?: string;
  url?: string;
  caption?: string;
  likesCount?: number;
  commentsCount?: number;
  timestamp?: string;
  ownerUsername?: string;
  ownerFullName?: string;
  images?: string[];
  displayUrl?: string;
  ownerUser?: {
    followersCount?: number;
  };
}

const INSTAGRAM_POST_ACTOR_ID = 'apify~instagram-scraper';

export async function scrapeInstagramByUrl(
  url: string
): Promise<{ imageUrls: string[]; originalCaption: string } | null> {
  const token = await getApifyTokenOrThrow();

  const body = {
    addParentData: false,
    directUrls: [url],
    resultsLimit: 1,
    resultsType: 'details',
  };

  const endpoint = `https://api.apify.com/v2/acts/${INSTAGRAM_POST_ACTOR_ID}/run-sync-get-dataset-items?token=${token}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error de Apify (${response.status}): ${errorText}`);
  }

  const rawItems: RawInstagramItem[] = await response.json();

  if (!rawItems || rawItems.length === 0) return null;

  const item = rawItems[0];

  const imageUrls: string[] =
    item.images && item.images.length > 0
      ? item.images
      : item.displayUrl
      ? [item.displayUrl]
      : [];

  return {
    imageUrls,
    originalCaption: item.caption ?? '',
  };
}

export async function scrapeInstagram(
  keywords: string[],
  resultsLimit: number = 50
): Promise<InstagramResult[]> {
  const token = await getApifyTokenOrThrow();

  const body = {
    hashtags: keywords,
    keywordSearch: true,
    resultsLimit,
    resultsType: 'posts',
  };

  const url = `https://api.apify.com/v2/acts/${INSTAGRAM_ACTOR_ID}/run-sync-get-dataset-items?token=${token}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error de Apify (${response.status}): ${errorText}`);
  }

  const rawItems: RawInstagramItem[] = await response.json();

  const results: InstagramResult[] = rawItems
    .filter((item) => item.type === 'Sidecar')
    .map((item) => {
      const followers = item.ownerUser?.followersCount ?? 0;
      const likesCount = item.likesCount ?? 0;
      const viralityRatio = followers > 0 ? likesCount / followers : likesCount;

      const shortCode = item.shortCode ?? '';
      const postUrl = item.url ?? (shortCode ? `https://www.instagram.com/p/${shortCode}/` : '');

      const imageUrls: string[] = item.images && item.images.length > 0
        ? item.images
        : item.displayUrl
        ? [item.displayUrl]
        : [];

      return {
        id: item.id ?? '',
        url: postUrl,
        shortCode,
        caption: item.caption ?? '',
        likesCount,
        commentsCount: item.commentsCount ?? 0,
        timestamp: item.timestamp ?? '',
        ownerUsername: item.ownerUsername ?? '',
        ownerFullName: item.ownerFullName ?? '',
        followers,
        imageUrls,
        viralityRatio,
      };
    })
    .sort((a, b) => b.viralityRatio - a.viralityRatio);

  return results;
}
