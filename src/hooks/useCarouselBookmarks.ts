'use client';

import { useState, useEffect, useCallback } from 'react';
import { CarouselBookmark } from '@/lib/types';

const STORAGE_KEY = 'carousel_bookmarks';

function detectPlatform(url: string): CarouselBookmark['platform'] {
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com')) return 'instagram';
  return 'unknown';
}

function loadFromStorage(): CarouselBookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CarouselBookmark[]) : [];
  } catch {
    return [];
  }
}

function saveToStorage(bookmarks: CarouselBookmark[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  } catch {
    // Quota exceeded or private browsing — fail silently
  }
}

export function useCarouselBookmarks() {
  const [bookmarks, setBookmarks] = useState<CarouselBookmark[]>([]);

  useEffect(() => {
    setBookmarks(loadFromStorage());
  }, []);

  const saveBookmark = useCallback((url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;

    setBookmarks((prev) => {
      const filtered = prev.filter((b) => b.url !== trimmed);
      const next: CarouselBookmark[] = [
        {
          id: crypto.randomUUID(),
          url: trimmed,
          platform: detectPlatform(trimmed),
          addedAt: new Date().toISOString(),
        },
        ...filtered,
      ];
      saveToStorage(next);
      return next;
    });
  }, []);

  const removeBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      saveToStorage(next);
      return next;
    });
  }, []);

  return { bookmarks, saveBookmark, removeBookmark };
}
