'use client';

import type { YouTubeChannelInfo, YouTubeMetadata } from '@/types/story';

export async function fetchConnectedYouTubeChannel(
  accessToken: string
): Promise<YouTubeChannelInfo | null> {
  const response = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Unable to read YouTube channel (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    items?: Array<{
      id: string;
      snippet?: {
        title?: string;
        customUrl?: string;
        thumbnails?: { default?: { url?: string }; medium?: { url?: string } };
      };
      statistics?: {
        subscriberCount?: string;
        videoCount?: string;
      };
    }>;
  };

  const item = data.items?.[0];
  if (!item) return null;

  return {
    id: item.id,
    title: item.snippet?.title ?? 'My YouTube Channel',
    handle: item.snippet?.customUrl,
    thumbnailUrl: item.snippet?.thumbnails?.medium?.url ?? item.snippet?.thumbnails?.default?.url,
    subscriberCount: item.statistics?.subscriberCount,
    videoCount: item.statistics?.videoCount,
  };
}

export interface UploadYouTubeOptions {
  accessToken: string;
  videoBlob: Blob;
  metadata: YouTubeMetadata;
  privacyStatus: 'private' | 'unlisted' | 'public';
  scheduledIso?: string;
  onProgress?: (percent: number) => void;
}

export interface UploadYouTubeResult {
  videoId: string;
  youtubeUrl: string;
  scheduledAt?: string;
}

export async function uploadVideoToYouTube(
  options: UploadYouTubeOptions
): Promise<UploadYouTubeResult> {
  const { accessToken, videoBlob, metadata, privacyStatus, scheduledIso, onProgress } = options;

  const effectivePrivacy = scheduledIso ? 'private' : privacyStatus;

  const snippet = {
    title: metadata.seoTitle.slice(0, 100),
    description: `${metadata.description}\n\n${metadata.hashtags.join(' ')}`.slice(0, 5000),
    tags: metadata.tags.slice(0, 15),
    categoryId: '27', // Education / Kids Learning
  };

  const status: Record<string, unknown> = {
    privacyStatus: effectivePrivacy,
    selfDeclaredMadeForKids: true,
    ...(scheduledIso ? { publishAt: scheduledIso } : {}),
  };

  onProgress?.(10);

  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(videoBlob.size),
        'X-Upload-Content-Type': videoBlob.type || 'video/mp4',
      },
      body: JSON.stringify({ snippet, status }),
    }
  );

  if (!initRes.ok) {
    const errText = await initRes.text();
    throw new Error(`YouTube upload initialization failed (${initRes.status}): ${errText}`);
  }

  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) {
    throw new Error('YouTube did not return a resumable upload location.');
  }

  onProgress?.(35);

  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': videoBlob.type || 'video/mp4',
    },
    body: videoBlob,
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`YouTube video upload failed (${uploadRes.status}): ${errText}`);
  }

  onProgress?.(100);

  const uploaded = (await uploadRes.json()) as { id: string };
  return {
    videoId: uploaded.id,
    youtubeUrl: `https://www.youtube.com/watch?v=${uploaded.id}`,
    scheduledAt: scheduledIso,
  };
}
