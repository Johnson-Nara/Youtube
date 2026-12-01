'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Check, Copy, Upload, Video, AlertCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { generateYouTubeMetadata } from '@/lib/metadata-generator';
import type { BibleStory, YouTubeChannelInfo, YouTubeMetadata } from '@/types/story';

interface ApproveUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  story: BibleStory;
  channel: YouTubeChannelInfo | null;
  hasYouTubeToken: boolean;
  isAuthenticating: boolean;
  isUploading: boolean;
  uploadProgress: number;
  uploadError: string | null;
  onSignInGoogle: () => void;
  onConfirmUpload: (payload: {
    metadata: YouTubeMetadata;
    privacyStatus: 'private' | 'unlisted' | 'public';
    scheduledIso?: string;
  }) => Promise<void>;
}

export function ApproveUploadModal({
  open,
  onOpenChange,
  story,
  channel,
  hasYouTubeToken,
  isAuthenticating,
  isUploading,
  uploadProgress,
  uploadError,
  onSignInGoogle,
  onConfirmUpload,
}: ApproveUploadModalProps) {
  const [metadata, setMetadata] = useState<YouTubeMetadata>(() =>
    story.metadata ?? generateYouTubeMetadata(story)
  );
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [privacyStatus, setPrivacyStatus] = useState<'private' | 'unlisted' | 'public'>('private');
  const [copiedThumb, setCopiedThumb] = useState(false);
  const [confirmReady, setConfirmReady] = useState(false);

  useEffect(() => {
    if (open) {
      setMetadata(story.metadata ?? generateYouTubeMetadata(story));
      setConfirmReady(false);
    }
  }, [open, story]);

  const scheduledIso =
    scheduledDate && scheduledTime
      ? new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString()
      : undefined;

  const handleCopyThumb = async () => {
    try {
      await navigator.clipboard.writeText(metadata.thumbnailPrompt);
      setCopiedThumb(true);
      setTimeout(() => setCopiedThumb(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleUploadSubmit = async () => {
    await onConfirmUpload({
      metadata,
      privacyStatus,
      scheduledIso,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve & Publish to YouTube</DialogTitle>
          <DialogDescription>
            Review auto-generated SEO metadata, schedule your release, and upload directly to your connected YouTube channel.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 space-y-5">
          {/* Channel Connection Card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-700 text-white">
                <Video className="h-5 w-5" />
              </div>
              <div>
                {channel ? (
                  <>
                    <p className="text-sm font-semibold text-slate-900">
                      Connected: {channel.title}
                    </p>
                    <p className="text-xs text-slate-600">
                      {channel.handle ?? 'YouTube Data API v3'} · Ready to upload
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-slate-900">
                      Connect Your YouTube Channel
                    </p>
                    <p className="text-xs text-slate-600">
                      Sign in with Google to authorize direct YouTube uploads.
                    </p>
                  </>
                )}
              </div>
            </div>

            {!hasYouTubeToken && (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={onSignInGoogle}
                disabled={isAuthenticating}
              >
                {isAuthenticating ? 'Connecting...' : 'Sign in with Google'}
              </Button>
            )}
          </div>

          {/* 1. SEO Title */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              1. SEO YouTube Title
            </label>
            <input
              type="text"
              value={metadata.seoTitle}
              onChange={(e) => setMetadata({ ...metadata, seoTitle: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
            />
          </div>

          {/* 2. Description (Story Summary + Bible Lesson + CTA) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              2. YouTube Description (Story Summary · Bible Lesson · Call To Action)
            </label>
            <textarea
              rows={6}
              value={metadata.description}
              onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs leading-relaxed text-slate-800 focus:border-violet-600 focus:outline-none"
            />
          </div>

          {/* 3-5. Tags, Keywords, Hashtags */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                3. Tags
              </label>
              <textarea
                rows={3}
                value={metadata.tags.join(', ')}
                onChange={(e) =>
                  setMetadata({
                    ...metadata,
                    tags: e.target.value
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-violet-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                4. Keywords & 5. Hashtags
              </label>
              <textarea
                rows={3}
                value={`${metadata.keywords.join(', ')}\n\n${metadata.hashtags.join(' ')}`}
                onChange={(e) => {
                  const [kwLine, hashLine] = e.target.value.split('\n\n');
                  setMetadata({
                    ...metadata,
                    keywords: (kwLine ?? '')
                      .split(',')
                      .map((k) => k.trim())
                      .filter(Boolean),
                    hashtags: (hashLine ?? '')
                      .split(/\s+/)
                      .map((h) => h.trim())
                      .filter(Boolean),
                  });
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-violet-600 focus:outline-none"
              />
            </div>
          </div>

          {/* 6. Thumbnail Prompt */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                6. Thumbnail Prompt
              </label>
              <button
                type="button"
                onClick={() => void handleCopyThumb()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline cursor-pointer"
              >
                {copiedThumb ? (
                  <>
                    <Check className="h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy Prompt
                  </>
                )}
              </button>
            </div>
            <textarea
              rows={2}
              value={metadata.thumbnailPrompt}
              onChange={(e) => setMetadata({ ...metadata, thumbnailPrompt: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-violet-600 focus:outline-none"
            />
          </div>

          {/* Schedule Section */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Calendar className="h-4 w-4 text-violet-700" />
              Schedule Publication (Optional)
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-600">Scheduled Date</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600">Scheduled Time</label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600">Visibility</label>
                <select
                  value={scheduledIso ? 'private' : privacyStatus}
                  disabled={Boolean(scheduledIso)}
                  onChange={(e) =>
                    setPrivacyStatus(e.target.value as 'private' | 'unlisted' | 'public')
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800"
                >
                  <option value="private">Private</option>
                  <option value="unlisted">Unlisted</option>
                  <option value="public">Public</option>
                </select>
              </div>
            </div>
          </div>

          {uploadError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {isUploading && (
            <div className="rounded-xl bg-violet-50 p-3">
              <div className="flex justify-between text-xs font-semibold text-violet-900">
                <span>Uploading video to YouTube...</span>
                <span className="font-mono tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-violet-200">
                <div
                  className="h-full bg-violet-700 transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Confirmation & Upload Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmReady}
                onChange={(e) => setConfirmReady(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-violet-700"
              />
              <span>
                Confirm upload as Made for Kids ({scheduledIso ? 'Scheduled' : privacyStatus})
              </span>
            </label>

            <Button
              type="button"
              size="lg"
              disabled={!hasYouTubeToken || !confirmReady || isUploading}
              onClick={() => void handleUploadSubmit()}
            >
              <Upload className="h-4 w-4" />
              {isUploading ? 'Uploading...' : 'UPLOAD TO YOUTUBE'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
