'use client';

import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { StoryScene } from '@/types/story';
import { drawProceduralBibleIllustration } from '@/lib/video-renderer';
import type { StageHandle } from '@/components/ThreeBibleStage';

interface ImageVideoStageProps {
  scene: StoryScene;
  sceneProgress: number;
  isPlaying: boolean;
  isSpeaking?: boolean;
  getVoiceAmplitude?: () => number;
}

export const ImageVideoStage = forwardRef<StageHandle, ImageVideoStageProps>(
  function ImageVideoStage(
    { scene, sceneProgress, isPlaying, isSpeaking = false, getVoiceAmplitude },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const bufferCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
    const tickRef = useRef(0);
    const prevSceneRef = useRef<StoryScene | null>(null);
    const currentSceneRef = useRef<StoryScene>(scene);
    const transitionStartedAtRef = useRef<number>(0);
    const sceneProgressRef = useRef(sceneProgress);
    const isPlayingRef = useRef(isPlaying);
    const isSpeakingRef = useRef(isSpeaking);
    const getVoiceAmplitudeRef = useRef(getVoiceAmplitude);

    sceneProgressRef.current = sceneProgress;
    isPlayingRef.current = isPlaying;
    isSpeakingRef.current = isSpeaking;
    getVoiceAmplitudeRef.current = getVoiceAmplitude;

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current,
    }));

    // Track scene changes to drive smooth 0.45s crossfade transition
    useEffect(() => {
      if (currentSceneRef.current.id !== scene.id) {
        prevSceneRef.current = currentSceneRef.current;
        currentSceneRef.current = scene;
        transitionStartedAtRef.current = performance.now();
      }
    }, [scene]);

    useEffect(() => {
      if (scene.customImageDataUrl && !imgCacheRef.current.has(scene.customImageDataUrl)) {
        const img = new Image();
        img.onload = () => {
          if (scene.customImageDataUrl) {
            imgCacheRef.current.set(scene.customImageDataUrl, img);
          }
        };
        img.src = scene.customImageDataUrl;
      }
    }, [scene.customImageDataUrl]);

    useEffect(() => {
      let rafId = 0;

      const drawSceneLayer = (
        targetCtx: CanvasRenderingContext2D,
        targetScene: StoryScene,
        w: number,
        h: number,
        p: number,
        t: number
      ) => {
        const uploaded = targetScene.customImageDataUrl
          ? imgCacheRef.current.get(targetScene.customImageDataUrl)
          : undefined;

        if (uploaded) {
          const kb = targetScene.kenBurns;
          const zoom =
            kb === 'zoom_in'
              ? 1 + p * 0.14
              : kb === 'zoom_out'
                ? 1.14 - p * 0.14
                : 1.08;
          const panX =
            kb === 'pan_left'
              ? (0.5 - p) * 0.08 * w
              : kb === 'pan_right'
                ? (p - 0.5) * 0.08 * w
                : 0;
          const drawW = w * zoom;
          const drawH = h * zoom;
          const dx = (w - drawW) / 2 + panX;
          const dy = (h - drawH) / 2;
          targetCtx.drawImage(uploaded, dx, dy, drawW, drawH);
        } else {
          drawProceduralBibleIllustration(targetCtx, targetScene, w, h, t, {
            isSpeaking: isSpeakingRef.current,
            voiceAmplitude: getVoiceAmplitudeRef.current?.() ?? 0,
            sceneProgress: p,
          });
        }
      };

      const renderFrame = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Keep lively idle breathing & blinking even when paused, full energy when playing
        tickRef.current += isPlayingRef.current ? 0.032 : 0.008;

        const w = canvas.width;
        const h = canvas.height;
        const p = sceneProgressRef.current;
        const t = tickRef.current;
        const active = currentSceneRef.current;
        const prev = prevSceneRef.current;

        const elapsedMs = performance.now() - transitionStartedAtRef.current;
        const transitionDurationMs = 450;
        const fade = prev ? Math.min(1, elapsedMs / transitionDurationMs) : 1;

        if (prev && fade < 1) {
          if (!bufferCanvasRef.current) {
            bufferCanvasRef.current = document.createElement('canvas');
            bufferCanvasRef.current.width = w;
            bufferCanvasRef.current.height = h;
          }
          const bCtx = bufferCanvasRef.current.getContext('2d');
          if (bCtx) {
            drawSceneLayer(bCtx, prev, w, h, 1, t);
            ctx.globalAlpha = 1;
            ctx.drawImage(bufferCanvasRef.current, 0, 0);

            drawSceneLayer(bCtx, active, w, h, p, t);
            ctx.globalAlpha = fade;
            ctx.drawImage(bufferCanvasRef.current, 0, 0);
            ctx.globalAlpha = 1;
          }
        } else {
          prevSceneRef.current = null;
          ctx.globalAlpha = 1;
          drawSceneLayer(ctx, active, w, h, p, t);
        }

        rafId = requestAnimationFrame(renderFrame);
      };

      rafId = requestAnimationFrame(renderFrame);
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    }, []);

    return (
      <div className="relative h-full w-full overflow-hidden bg-slate-950">
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }
);
