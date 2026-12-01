'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clapperboard,
  Film,
  ImagePlay,
  CheckCircle2,
  LogOut,
  Video,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VideoPreviewPlayer } from '@/components/VideoPreviewPlayer';
import { ScriptAndScenePanel } from '@/components/ScriptAndScenePanel';
import { HistoryPanel } from '@/components/HistoryPanel';
import { ApproveUploadModal } from '@/components/ApproveUploadModal';
import type { StageHandle } from '@/components/ThreeBibleStage';
import { STORY_CATEGORIES, generateUniqueBibleStory } from '@/lib/story-engine';
import { generateYouTubeMetadata } from '@/lib/metadata-generator';
import {
  ProceduralBibleAudioEngine,
  prefetchTtsClip,
  stopAllSpeech,
} from '@/lib/audio-engine';
import { renderStoryVideoFile } from '@/lib/video-renderer';
import {
  getCachedYouTubeAccessToken,
  initAuth,
  signInWithGoogleForYouTube,
  signOutGoogle,
  syncStoryToFirestore,
  testFirestoreConnection,
} from '@/lib/firebase';
import {
  fetchConnectedYouTubeChannel,
  uploadVideoToYouTube,
} from '@/lib/youtube-service';
import type {
  BibleStory,
  LanguageCode,
  StoryCategory,
  VideoFormat,
  VoicePreset,
  YouTubeChannelInfo,
  YouTubeMetadata,
} from '@/types/story';

interface BibleCreatorStudioProps {
  initialStories: BibleStory[];
  initialHashes: string[];
}

export function BibleCreatorStudio({
  initialStories,
  initialHashes,
}: BibleCreatorStudioProps) {
  const [stories, setStories] = useState<BibleStory[]>(initialStories);
  const [usedHashes, setUsedHashes] = useState<string[]>(initialHashes);
  const [selectedCategory, setSelectedCategory] = useState<StoryCategory | 'Any'>('Any');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [voice, setVoice] = useState<VoicePreset>('narrator');

  const [activeStory, setActiveStory] = useState<BibleStory>(initialStories[0]);

  // Playback & Render state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [sceneElapsed, setSceneElapsed] = useState(0);
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);

  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderLabel, setRenderLabel] = useState('');

  // Auth & YouTube state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [ytToken, setYtToken] = useState<string | null>(null);
  const [ytChannel, setYtChannel] = useState<YouTubeChannelInfo | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Approve & Upload Modal state
  const [approveOpen, setApproveOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const stageRef = useRef<StageHandle | null>(null);
  const audioEngineRef = useRef<ProceduralBibleAudioEngine | null>(null);

  const hashSet = useMemo(() => new Set(usedHashes), [usedHashes]);

  // Initialize Firebase Auth & test Firestore connection
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = initAuth(
      (user, token) => {
        setUserEmail(user.email);
        if (token) {
          setYtToken(token);
          void fetchConnectedYouTubeChannel(token)
            .then((ch) => setYtChannel(ch))
            .catch(() => {});
        }
      },
      () => {
        setUserEmail(null);
        setYtToken(null);
        setYtChannel(null);
      }
    );
    return () => {
      unsub();
    };
  }, []);

  const activeStoryRef = useRef<BibleStory>(activeStory);
  activeStoryRef.current = activeStory;

  const getVoiceAmplitude = useCallback(
    () => audioEngineRef.current?.getVoiceAmplitude() ?? 0,
    []
  );

  // Audio engine lifecycle
  useEffect(() => {
    const engine = new ProceduralBibleAudioEngine();
    audioEngineRef.current = engine;

    return () => {
      stopAllSpeech();
      engine.dispose();
    };
  }, []);

  useEffect(() => {
    audioEngineRef.current?.setMuted(isMuted);
  }, [isMuted]);

  const currentScene = activeStory.scenes[activeSceneIndex] ?? activeStory.scenes[0];

  const syncSceneDurationFromAudio = useCallback(
    (sceneId: string, speechSeconds: number) => {
      const targetDuration = Number((Math.max(1.8, speechSeconds) + 0.2).toFixed(2));
      setActiveStory((prev) => {
        const idx = prev.scenes.findIndex((s) => s.id === sceneId);
        if (idx === -1) return prev;
        if (Math.abs(prev.scenes[idx].durationSeconds - targetDuration) < 0.12) {
          return prev;
        }
        const nextScenes = prev.scenes.map((sc, i) =>
          i === idx ? { ...sc, durationSeconds: targetDuration } : sc
        );
        const nextTotal = Math.round(
          nextScenes.reduce((sum, s) => sum + s.durationSeconds, 0)
        );
        return { ...prev, scenes: nextScenes, durationSeconds: nextTotal };
      });
    },
    []
  );

  // Pre-fetch calm neural storytelling clips for current & upcoming 2 scenes so transitions have zero gap
  useEffect(() => {
    const story = activeStoryRef.current;
    const indices = [activeSceneIndex, activeSceneIndex + 1, activeSceneIndex + 2];
    const ctx = audioEngineRef.current?.ensureContext() ?? null;

    indices.forEach((idx) => {
      const sc = story.scenes[idx];
      if (!sc) return;
      const text = language === 'ta' ? sc.narrationTa : sc.narrationEn;
      void prefetchTtsClip(text, language, voice, ctx, {
        emotion: sc.emotion,
        characterAction: sc.characterAction,
        format: story.format,
      }).then((clip) => {
        if (!clip.isFallback) {
          syncSceneDurationFromAudio(sc.id, clip.durationSeconds);
        }
      });
    });
  }, [activeStory.id, activeSceneIndex, language, voice, syncSceneDurationFromAudio]);

  // Narration-synced scene playback: scene transitions strictly 200ms after narration finishes
  useEffect(() => {
    if (!isPlaying) {
      audioEngineRef.current?.stopActiveVoice();
      audioEngineRef.current?.stopBackgroundMusic();
      setIsSpeaking(false);
      return;
    }

    const story = activeStoryRef.current;
    const scene = story.scenes[activeSceneIndex] ?? story.scenes[0];
    if (!scene) return;

    audioEngineRef.current?.startBackgroundMusic();
    audioEngineRef.current?.playSfx(
      scene.particleEffect === 'water_spray' ? 'waves' : 'sparkle'
    );

    let transitionTimeout: number | null = null;

    if (!isMuted && audioEngineRef.current) {
      const text = language === 'ta' ? scene.narrationTa : scene.narrationEn;
      const control = audioEngineRef.current.playSyncedNarration(text, language, voice, {
        expression: {
          emotion: scene.emotion,
          characterAction: scene.characterAction,
          format: story.format,
        },
        onStart: (measuredDuration) => {
          setIsSpeaking(true);
          syncSceneDurationFromAudio(scene.id, measuredDuration);
        },
        onEnd: () => {
          setIsSpeaking(false);
          // 0.2s transition buffer immediately after narration ends
          transitionTimeout = window.setTimeout(() => {
            if (activeSceneIndex + 1 < activeStoryRef.current.scenes.length) {
              setActiveSceneIndex((idx) => idx + 1);
              setSceneElapsed(0);
            } else {
              setIsPlaying(false);
              audioEngineRef.current?.playSfx('joy');
            }
          }, 200);
        },
      });

      return () => {
        if (transitionTimeout !== null) clearTimeout(transitionTimeout);
        control.cancel();
      };
    }
  }, [
    isPlaying,
    activeSceneIndex,
    activeStory.id,
    language,
    voice,
    isMuted,
    syncSceneDurationFromAudio,
  ]);

  // Smooth visual progress clock (auto-advances when muted; tracks speaking smoothly when unmuted)
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      const sceneDur =
        activeStoryRef.current.scenes[activeSceneIndex]?.durationSeconds ?? 4;
      setSceneElapsed((prev) => {
        const next = prev + 0.1;
        if (isMuted && next >= sceneDur) {
          if (activeSceneIndex + 1 < activeStoryRef.current.scenes.length) {
            setActiveSceneIndex((idx) => idx + 1);
            return 0;
          }
          setIsPlaying(false);
          audioEngineRef.current?.playSfx('joy');
          return sceneDur;
        }
        // When narration is active, hold visual progress just shy of 100% until onEnd fires
        return Math.min(next, Math.max(0.2, sceneDur - 0.1));
      });
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, isMuted, activeSceneIndex]);

  const elapsedSeconds = useMemo(() => {
    const completed = activeStory.scenes
      .slice(0, activeSceneIndex)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    return completed + sceneElapsed;
  }, [activeStory.scenes, activeSceneIndex, sceneElapsed]);

  const sceneProgress = Math.min(
    1,
    Math.max(0, sceneElapsed / Math.max(1, currentScene.durationSeconds))
  );

  const persistStory = useCallback(async (story: BibleStory) => {
    try {
      await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(story),
      });
      await syncStoryToFirestore(story);
    } catch (err) {
      console.warn('Story persistence warning:', err);
    }
  }, []);

  const handleGenerate = useCallback(
    async (format: VideoFormat) => {
      setIsPlaying(false);
      stopAllSpeech();

      const fresh = generateUniqueBibleStory({
        format,
        category: selectedCategory,
        language,
        voice,
        existingHashes: hashSet,
      });

      setActiveStory(fresh);
      setActiveSceneIndex(0);
      setSceneElapsed(0);
      setStories((prev) => [fresh, ...prev]);
      setUsedHashes((prev) => [...prev, fresh.storyHash]);
      setBannerMessage(`Created new unique story: "${fresh.title}"`);
      await persistStory(fresh);
    },
    [selectedCategory, language, voice, hashSet, persistStory]
  );

  const handleDownloadStory = useCallback(
    async (targetStory: BibleStory) => {
      try {
        setIsRendering(true);
        setRenderProgress(5);
        setRenderLabel('Preparing video pipeline...');

        const result = await renderStoryVideoFile({
          story: targetStory,
          language,
          voice,
          sourceCanvas:
            targetStory.id === activeStory.id ? stageRef.current?.getCanvas() : null,
          audioStream: audioEngineRef.current?.getRecordingStream(),
          onProgress: (pct, label) => {
            setRenderProgress(pct);
            setRenderLabel(label);
          },
        });

        const url = URL.createObjectURL(result.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);

        const nextStatus =
          targetStory.status === 'draft' ? 'rendered' : targetStory.status;
        const patchRes = await fetch(`/api/stories/${targetStory.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: nextStatus }),
        });
        if (patchRes.ok) {
          const { story: updated } = (await patchRes.json()) as { story: BibleStory };
          setStories((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
          if (activeStory.id === updated.id) setActiveStory(updated);
        }
        setBannerMessage(`Downloaded ${result.filename}`);
      } catch (err) {
        setBannerMessage(
          err instanceof Error ? err.message : 'Unable to render video download.'
        );
      } finally {
        setIsRendering(false);
      }
    },
    [activeStory.id, language, voice]
  );

  const handleUploadSceneImage = useCallback(
    async (sceneId: string, dataUrl: string) => {
      const updatedScenes = activeStory.scenes.map((sc) =>
        sc.id === sceneId ? { ...sc, customImageDataUrl: dataUrl } : sc
      );
      const updatedStory: BibleStory = {
        ...activeStory,
        scenes: updatedScenes,
        updatedAt: new Date().toISOString(),
      };
      setActiveStory(updatedStory);
      setStories((prev) =>
        prev.map((s) => (s.id === updatedStory.id ? updatedStory : s))
      );
      await fetch(`/api/stories/${activeStory.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenes: updatedScenes }),
      });
    },
    [activeStory]
  );

  const handlePreviewVoice = () => {
    const sample =
      language === 'ta'
        ? currentScene.narrationTa
        : currentScene.narrationEn;
    setIsPreviewingVoice(true);
    audioEngineRef.current?.playVoicePreviewCue(voice);
    audioEngineRef.current?.playSyncedNarration(sample, language, voice, {
      expression: {
        emotion: currentScene.emotion,
        characterAction: currentScene.characterAction,
        format: activeStory.format,
      },
      onStart: (measured) => {
        setIsPreviewingVoice(true);
        syncSceneDurationFromAudio(currentScene.id, measured);
      },
      onEnd: () => setIsPreviewingVoice(false),
    });
  };

  const handleSignInGoogle = async () => {
    setIsAuthenticating(true);
    setAuthNotice(null);
    try {
      const { user, accessToken } = await signInWithGoogleForYouTube();
      setUserEmail(user.email);
      setYtToken(accessToken);
      const channel = await fetchConnectedYouTubeChannel(accessToken);
      setYtChannel(channel);
      setBannerMessage(
        channel
          ? `Connected YouTube channel: ${channel.title}`
          : 'Google account signed in.'
      );
    } catch (err) {
      setAuthNotice(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.'
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleConfirmUpload = async (payload: {
    metadata: YouTubeMetadata;
    privacyStatus: 'private' | 'unlisted' | 'public';
    scheduledIso?: string;
  }) => {
    const token = ytToken ?? getCachedYouTubeAccessToken();
    if (!token) {
      setUploadError('Please sign in with Google to authorize YouTube uploads.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadProgress(5);

    try {
      const rendered = await renderStoryVideoFile({
        story: activeStory,
        language,
        voice,
        sourceCanvas: stageRef.current?.getCanvas(),
        audioStream: audioEngineRef.current?.getRecordingStream(),
        onProgress: (pct) => setUploadProgress(Math.round(pct * 0.45)),
      });

      const result = await uploadVideoToYouTube({
        accessToken: token,
        videoBlob: rendered.blob,
        metadata: payload.metadata,
        privacyStatus: payload.privacyStatus,
        scheduledIso: payload.scheduledIso,
        onProgress: (pct) => setUploadProgress(45 + Math.round(pct * 0.55)),
      });

      const nextStatus = payload.scheduledIso ? 'scheduled' : 'uploaded';
      const patch = {
        status: nextStatus,
        metadata: payload.metadata,
        scheduledAt: payload.scheduledIso,
        youtubeVideoId: result.videoId,
        youtubeUrl: result.youtubeUrl,
      } as Partial<BibleStory>;

      const patchRes = await fetch(`/api/stories/${activeStory.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });

      const updated: BibleStory = patchRes.ok
        ? ((await patchRes.json()) as { story: BibleStory }).story
        : { ...activeStory, ...patch };

      setActiveStory(updated);
      setStories((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      await syncStoryToFirestore(updated);
      setApproveOpen(false);
      setBannerMessage(`Uploaded to YouTube! Video ID: ${result.videoId}`);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'YouTube upload failed.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-slate-900">
      {/* Top Bar Contract: Brand Wordmark | Nav Links | Google Auth / Channel */}
      <header className="border-b border-violet-100 bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#studio"
            className="text-lg font-bold tracking-tight text-violet-900 whitespace-nowrap shrink-0"
          >
            Bible Kids Video Creator
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#studio"
              className="hover:text-violet-700 transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </a>
            <a
              href="#script-voice"
              className="hover:text-violet-700 transition-colors whitespace-nowrap shrink-0"
            >
              Voice & Script
            </a>
            <a
              href="#history"
              className="hover:text-violet-700 transition-colors whitespace-nowrap shrink-0"
            >
              History
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {ytToken ? (
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-900 whitespace-nowrap shrink-0">
                  <Video className="h-4 w-4 text-violet-700" />
                  <span>{ytChannel?.title ?? userEmail ?? 'Connected'}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void signOutGoogle()}
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </Button>
              </div>
            ) : (
              <button
                type="button"
                className="gsi-material-button"
                onClick={() => void handleSignInGoogle()}
                disabled={isAuthenticating}
              >
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                </div>
                <span>{isAuthenticating ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="studio" className="mx-auto max-w-[1320px] space-y-6 px-6 py-6">
        {/* Generation Action Header Bar */}
        <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                onClick={() => void handleGenerate('shorts')}
              >
                <Clapperboard className="h-4 w-4" />
                Generate Shorts
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => void handleGenerate('video')}
              >
                <Film className="h-4 w-4" />
                Generate Video
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => void handleGenerate('image-video')}
              >
                <ImagePlay className="h-4 w-4 text-violet-700" />
                Generate Image Based Video
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Bible Story Category"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as StoryCategory | 'Any')
                }
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 focus:border-violet-600 focus:outline-none"
              >
                <option value="Any">All 12 Bible Categories</option>
                {STORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <div className="flex items-center rounded-xl bg-violet-50/80 p-1">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    language === 'en'
                      ? 'bg-white text-violet-800 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('ta')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    language === 'ta'
                      ? 'bg-white text-violet-800 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  தமிழ்
                </button>
              </div>
            </div>
          </div>

          {(bannerMessage || authNotice) && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-violet-50 px-4 py-2 text-xs font-medium text-violet-900">
              <span>{authNotice ?? bannerMessage}</span>
              <button
                type="button"
                onClick={() => {
                  setBannerMessage(null);
                  setAuthNotice(null);
                }}
                className="text-violet-700 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
        </section>

        {/* Center Section: Hero Video Preview + Script & Voice Panel */}
        <section className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            <VideoPreviewPlayer
              story={activeStory}
              activeSceneIndex={activeSceneIndex}
              sceneProgress={sceneProgress}
              elapsedSeconds={elapsedSeconds}
              isPlaying={isPlaying}
              isSpeaking={isSpeaking}
              isMuted={isMuted}
              isRendering={isRendering}
              renderProgress={renderProgress}
              renderLabel={renderLabel}
              language={language}
              stageRef={stageRef}
              getVoiceAmplitude={getVoiceAmplitude}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onRestart={() => {
                setActiveSceneIndex(0);
                setSceneElapsed(0);
                setIsPlaying(true);
              }}
              onToggleMute={() => setIsMuted((m) => !m)}
              onSeekScene={(idx) => {
                setActiveSceneIndex(idx);
                setSceneElapsed(0);
              }}
              onDownload={() => void handleDownloadStory(activeStory)}
            />

            {/* Bottom Section: Large APPROVE Button */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-100 bg-white px-5 py-4 shadow-xs">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Ready to Publish to YouTube?
                </p>
                <p className="text-xs text-slate-500">
                  Generate SEO title, summary, lesson, tags, hashtags, thumbnail prompt & schedule upload.
                </p>
              </div>

              <Button
                size="lg"
                className="min-w-44 bg-violet-700 hover:bg-violet-800 text-base font-bold tracking-wide"
                onClick={() => {
                  const withMeta: BibleStory = {
                    ...activeStory,
                    metadata:
                      activeStory.metadata ?? generateYouTubeMetadata(activeStory),
                  };
                  setActiveStory(withMeta);
                  setApproveOpen(true);
                }}
              >
                <CheckCircle2 className="h-5 w-5" />
                APPROVE
              </Button>
            </div>
          </div>

          <div id="script-voice" className="lg:col-span-5">
            <ScriptAndScenePanel
              story={activeStory}
              activeSceneIndex={activeSceneIndex}
              language={language}
              voice={voice}
              isPreviewingVoice={isPreviewingVoice}
              onSelectLanguage={setLanguage}
              onSelectVoice={setVoice}
              onPreviewVoice={handlePreviewVoice}
              onStopVoicePreview={() => {
                audioEngineRef.current?.stopActiveVoice();
                setIsPreviewingVoice(false);
              }}
              onSelectScene={(idx) => {
                setActiveSceneIndex(idx);
                setSceneElapsed(0);
              }}
              onUploadSceneImage={(sceneId, dataUrl) =>
                void handleUploadSceneImage(sceneId, dataUrl)
              }
            />
          </div>
        </section>

        {/* History Section */}
        <HistoryPanel
          stories={stories}
          activeStoryId={activeStory.id}
          isLoading={false}
          onOpenStory={(item) => {
            setIsPlaying(false);
            setActiveStory(item);
            setLanguage(item.language);
            setVoice(item.voice);
            setActiveSceneIndex(0);
            setSceneElapsed(0);
          }}
          onRegenerateStory={(item) => {
            setSelectedCategory(item.category);
            void handleGenerate(item.format);
          }}
          onDownloadStory={(item) => void handleDownloadStory(item)}
        />
      </main>

      <ApproveUploadModal
        open={approveOpen}
        onOpenChange={setApproveOpen}
        story={activeStory}
        channel={ytChannel}
        hasYouTubeToken={Boolean(ytToken)}
        isAuthenticating={isAuthenticating}
        isUploading={isUploading}
        uploadProgress={uploadProgress}
        uploadError={uploadError}
        onSignInGoogle={() => void handleSignInGoogle()}
        onConfirmUpload={handleConfirmUpload}
      />
    </div>
  );
}
