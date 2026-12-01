'use client';

import React, { useMemo, useState } from 'react';
import { Download, RefreshCw, FolderOpen, Search, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDateTime, formatDuration, getFormatLabel } from '@/lib/utils';
import type { BibleStory, VideoFormat } from '@/types/story';

interface HistoryPanelProps {
  stories: BibleStory[];
  activeStoryId?: string;
  isLoading: boolean;
  onOpenStory: (story: BibleStory) => void;
  onRegenerateStory: (story: BibleStory) => void;
  onDownloadStory: (story: BibleStory) => void;
}

export function HistoryPanel({
  stories,
  activeStoryId,
  isLoading,
  onOpenStory,
  onRegenerateStory,
  onDownloadStory,
}: HistoryPanelProps) {
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | VideoFormat>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stories.filter((s) => {
      if (formatFilter !== 'all' && s.format !== formatFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.characterName.toLowerCase().includes(q)
      );
    });
  }, [stories, search, formatFilter]);

  return (
    <section
      id="history"
      className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Story & Video History
          </h3>
          <p className="text-xs text-slate-500">
            {stories.length} unique stories saved locally · Duplicate prevention active
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stories..."
              className="h-9 w-44 rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 focus:border-violet-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-violet-50/80 p-1">
            {(['all', 'shorts', 'video', 'image-video'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  formatFilter === fmt
                    ? 'bg-white text-violet-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fmt === 'all'
                  ? 'All'
                  : fmt === 'shorts'
                    ? 'Shorts'
                    : fmt === 'video'
                      ? 'Video'
                      : 'Image'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-4 space-y-2.5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            No matching stories in history yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Click Generate Shorts, Generate Video, or Generate Image Based Video above to create your first original Bible story.
          </p>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-100">
          {filtered.map((item) => {
            const isCurrent = item.id === activeStoryId;
            return (
              <div
                key={item.id}
                className={`flex flex-wrap items-center justify-between gap-3 py-3 transition-colors ${
                  isCurrent ? 'bg-violet-50/40 -mx-2 px-2 rounded-xl' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.language === 'ta' ? item.titleTa : item.title}
                    </p>
                    {item.youtubeUrl && (
                      <a
                        href={item.youtubeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline shrink-0"
                      >
                        YouTube
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{getFormatLabel(item.format)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDuration(item.durationSeconds)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Status: {item.status}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant={isCurrent ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onOpenStory(item)}
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Open
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onRegenerateStory(item)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDownloadStory(item)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
