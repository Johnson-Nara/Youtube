'use client';

import React, { useRef } from 'react';
import {
  Play,
  Pause,
  Maximize2,
  Download,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThreeBibleStage, type StageHandle } from '@/components/ThreeBibleStage';
import { ImageVideoStage } from '@/components/ImageVideoStage';
import { formatDateTime, formatDuration, getFormatLabel } from '@/lib/utils';
import type { BibleStory, LanguageCode } from '@/types/story';

interface VideoPreviewPlayerProps {
  story: BibleStory;
  activeSceneIndex: number;
  sceneProgress: number;
  elapsedSeconds: number;
  isPlaying: boolean;
  isSpeaking: boolean;
  isMuted: boolean;
  isRendering: boolean;
  renderProgress: number;
  renderLabel: string;
  language: LanguageCode;
  stageRef: React.RefObject<StageHandle | null>;
  getVoiceAmplitude?: () => number;
  onTogglePlay: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onSeekScene: (sceneIndex: number) => void;
  onDownload: () => void;
}

export function VideoPreviewPlayer({
  story,
  activeSceneIndex,
  sceneProgress,
  elapsedSeconds,
  isPlaying,
  isSpeaking,
  isMuted,
  isRendering,
  renderProgress,
  renderLabel,
  language,
  stageRef,
  getVoiceAmplitude,
  onTogglePlay,
  onRestart,
  onToggleMute,
  onSeekScene,
  onDownload,
}: VideoPreviewPlayerProps) {
  const playerWrapperRef = useRef<HTMLDivElement>(null);
  const currentScene = story.scenes[activeSceneIndex] ?? story.scenes[0];
  const isPortrait = story.format === 'shorts';

  const handleFullscreen = () => {
    const el = playerWrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const displayTitle = language === 'ta' ? story.titleTa : story.title;
  const displaySubtitle =
    language === 'ta' ? currentScene.narrationTa : currentScene.narrationEn;
  const statusLabel =
    story.status.charAt(0).toUpperCase() + story.status.slice(1);

  return (
    <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-violet-700">
            {getFormatLabel(story.format)} · {story.resolution}
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900">
            {displayTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRestart}
            title="Restart preview"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onDownload}
            disabled={isRendering}
          >
            <Download className="h-3.5 w-3.5" />
            {isRendering ? `${renderProgress}%` : 'Download'}
          </Button>
        </div>
      </div>

      {/* Stage Container: Adapts Portrait (9:16) vs Landscape (16:9) */}
      <div
        ref={playerWrapperRef}
        className="flex flex-col items-center justify-center rounded-xl bg-slate-950 p-3 sm:p-5"
      >
        <div
          className={
            isPortrait
              ? 'relative aspect-[9/16] w-full max-w-[320px] overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-lg'
              : 'relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-lg'
          }
        >
          {story.format === 'image-video' ? (
            <ImageVideoStage
              ref={stageRef}
              scene={currentScene}
              sceneProgress={sceneProgress}
              isPlaying={isPlaying}
              isSpeaking={isSpeaking}
              getVoiceAmplitude={getVoiceAmplitude}
            />
          ) : (
            <ThreeBibleStage
              ref={stageRef}
              scene={currentScene}
              isPlaying={isPlaying}
              isSpeaking={isSpeaking}
              isPortrait={isPortrait}
              getVoiceAmplitude={getVoiceAmplitude}
            />
          )}

          {/* Live Subtitles Scrim */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent px-4 pb-4 pt-10 text-center">
            <p className="text-[11px] font-semibold text-violet-300">
              Scene {currentScene.index} of {story.scenes.length} ·{' '}
              {language === 'ta' ? currentScene.headingTa : currentScene.heading}
            </p>
            <p className="mt-1 text-sm font-semibold leading-snug text-white sm:text-base">
              {displaySubtitle}
            </p>
          </div>
        </div>

        {/* Video Controls Bar */}
        <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-3 px-1 text-white">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={onTogglePlay}
              className="bg-violet-600 hover:bg-violet-500 text-white"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Play
                </>
              )}
            </Button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <span className="ml-1 font-mono text-xs tabular-nums text-slate-300">
              {formatDuration(elapsedSeconds)} / {formatDuration(story.durationSeconds)}
            </span>
          </div>

          {/* Scene Jump Dots */}
          <div className="flex flex-1 items-center justify-center gap-1 overflow-hidden px-2">
            {story.scenes.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSeekScene(idx)}
                title={`Jump to Scene ${idx + 1}: ${sc.heading}`}
                className={`h-2 min-w-[3px] flex-1 max-w-10 rounded-full transition-colors cursor-pointer ${
                  idx === activeSceneIndex
                    ? 'bg-violet-400'
                    : idx < activeSceneIndex
                      ? 'bg-violet-700'
                      : 'bg-white/20 hover:bg-white/35'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Toggle fullscreen"
            className="flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fullscreen
          </button>
        </div>
      </div>

      {isRendering && (
        <div className="mt-3 rounded-xl bg-violet-50 px-4 py-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-violet-900">
            <span>{renderLabel}</span>
            <span className="font-mono tabular-nums">{renderProgress}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-violet-200">
            <div
              className="h-full bg-violet-700 transition-all duration-150"
              style={{ width: `${renderProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Below Preview: Clean Unboxed Metadata Strip */}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
        <span className="font-semibold text-slate-900">{displayTitle}</span>
        <span aria-hidden="true">·</span>
        <span>Language: {language === 'ta' ? 'Tamil (தமிழ்)' : 'English'}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          Duration: {formatDuration(story.durationSeconds)}
        </span>
        <span aria-hidden="true">·</span>
        <span>Status: {statusLabel}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">
          Created: {formatDateTime(story.createdAt)}
        </span>
      </div>
    </div>
  );
}
