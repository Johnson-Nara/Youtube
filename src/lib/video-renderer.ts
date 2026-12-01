'use client';

import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { prefetchTtsClip } from '@/lib/audio-engine';
import type { BibleStory, LanguageCode, StoryScene, VoicePreset } from '@/types/story';

const ENV_PALETTES: Record<
  StoryScene['environment'],
  { skyTop: string; skyBottom: string; hillBack: string; hillFront: string; accent: string }
> = {
  meadow: {
    skyTop: '#7DD3FC',
    skyBottom: '#FEF3C7',
    hillBack: '#34D399',
    hillFront: '#16A34A',
    accent: '#FBBF24',
  },
  sea: {
    skyTop: '#38BDF8',
    skyBottom: '#E0F2FE',
    hillBack: '#0284C7',
    hillFront: '#0369A1',
    accent: '#FDE047',
  },
  desert: {
    skyTop: '#FB923C',
    skyBottom: '#FEF08A',
    hillBack: '#F59E0B',
    hillFront: '#D97706',
    accent: '#FDE68A',
  },
  garden: {
    skyTop: '#A78BFA',
    skyBottom: '#FDE68A',
    hillBack: '#4ADE80',
    hillFront: '#15803D',
    accent: '#F472B6',
  },
  village: {
    skyTop: '#60A5FA',
    skyBottom: '#FEF9C3',
    hillBack: '#FDBA74',
    hillFront: '#EA580C',
    accent: '#A855F7',
  },
  palace: {
    skyTop: '#6D28D9',
    skyBottom: '#FBCFE8',
    hillBack: '#8B5CF6',
    hillFront: '#5B21B6',
    accent: '#FDE047',
  },
  starry_night: {
    skyTop: '#1E1B4B',
    skyBottom: '#4C1D95',
    hillBack: '#312E81',
    hillFront: '#1E1B4B',
    accent: '#FDE047',
  },
};

export interface IllustrationAnimOptions {
  isSpeaking?: boolean;
  voiceAmplitude?: number;
  sceneProgress?: number;
}

export function drawProceduralBibleIllustration(
  ctx: CanvasRenderingContext2D,
  scene: StoryScene,
  width: number,
  height: number,
  t: number,
  options?: IllustrationAnimOptions
): void {
  const palette = ENV_PALETTES[scene.environment];
  const progress = options?.sceneProgress ?? ((t * 0.18) % 1);

  // Subtle camera Ken Burns pan & zoom across every illustrated scene
  const kb = scene.kenBurns;
  const camZoom =
    kb === 'zoom_in'
      ? 1 + progress * 0.08
      : kb === 'zoom_out'
        ? 1.08 - progress * 0.08
        : 1.04;
  const camPanX =
    kb === 'pan_left'
      ? (0.5 - progress) * 0.05 * width
      : kb === 'pan_right'
        ? (progress - 0.5) * 0.05 * width
        : Math.sin(t * 0.6) * width * 0.01;

  ctx.save();
  ctx.translate(width / 2 + camPanX, height / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-width / 2, -height / 2);

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(-width * 0.1, -height * 0.1, width * 1.2, height * 1.2);

  // Sun / Moon glow
  const sunX = width * (0.76 + Math.sin(t * 0.45) * 0.035);
  const sunY = height * (0.22 + Math.cos(t * 0.35) * 0.015);
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, width * 0.17);
  sunGrad.addColorStop(0, '#FFFBEB');
  sunGrad.addColorStop(0.35, palette.accent);
  sunGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, width * 0.17, 0, Math.PI * 2);
  ctx.fill();

  // Soft drifting clouds
  if (scene.environment !== 'starry_night') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let c = 0; c < 3; c++) {
      const cloudX = ((width * (0.18 + c * 0.32) + t * (14 + c * 4)) % (width * 1.2)) - width * 0.1;
      const cloudY = height * (0.15 + (c % 2) * 0.09);
      const r = width * 0.032;
      ctx.beginPath();
      ctx.arc(cloudX, cloudY, r, 0, Math.PI * 2);
      ctx.arc(cloudX + r * 0.9, cloudY - r * 0.25, r * 0.85, 0, Math.PI * 2);
      ctx.arc(cloudX + r * 1.75, cloudY, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rainbow for rainbow_mist or rainbow prop
  if (scene.particleEffect === 'rainbow_mist' || scene.propType === 'rainbow') {
    const colors = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'];
    colors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = Math.max(6, width * 0.012);
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.75, width * (0.34 - i * 0.018), Math.PI, 0);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  // Stars if night
  if (scene.environment === 'starry_night') {
    ctx.fillStyle = '#FEF9C3';
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197) % 100) * (width / 100);
      const sy = ((i * 89) % 55) * (height / 100);
      const r = 1.5 + Math.sin(t * 3.5 + i) * 1.3;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(0.8, r), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rolling hills / Sea waves
  const waveShift = scene.environment === 'sea' ? Math.sin(t * 2.2) * height * 0.015 : 0;
  ctx.fillStyle = palette.hillBack;
  ctx.beginPath();
  ctx.moveTo(-width * 0.1, height * 0.65 + waveShift);
  ctx.quadraticCurveTo(width * 0.3, height * 0.52 - waveShift, width * 0.6, height * 0.62 + waveShift);
  ctx.quadraticCurveTo(width * 0.85, height * 0.7, width * 1.1, height * 0.58 - waveShift);
  ctx.lineTo(width * 1.1, height * 1.1);
  ctx.lineTo(-width * 0.1, height * 1.1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.hillFront;
  ctx.beginPath();
  ctx.moveTo(-width * 0.1, height * 0.75 - waveShift);
  ctx.quadraticCurveTo(width * 0.25, height * 0.68 + waveShift, width * 0.55, height * 0.74);
  ctx.quadraticCurveTo(width * 0.82, height * 0.8, width * 1.1, height * 0.7 + waveShift);
  ctx.lineTo(width * 1.1, height * 1.1);
  ctx.lineTo(-width * 0.1, height * 1.1);
  ctx.closePath();
  ctx.fill();

  // Animated Boat on sea scenes
  if (scene.propType === 'boat' || scene.environment === 'sea') {
    const bx = width * 0.74 + Math.sin(t * 0.9) * width * 0.04;
    const by = height * 0.64 + Math.sin(t * 2.4) * height * 0.012;
    const s = Math.min(width, height) / 720;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 2.2) * 0.06);
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.moveTo(-54 * s, 0);
    ctx.lineTo(54 * s, 0);
    ctx.lineTo(36 * s, 26 * s);
    ctx.lineTo(-36 * s, 26 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.moveTo(-4 * s, 0);
    ctx.lineTo(-4 * s, -58 * s);
    ctx.lineTo(32 * s, -12 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Stylized Character with Full Living Motion (walk, head, hands, blink, expression, lip sync)
  const scale = Math.min(width, height) / 720;
  const action = scene.characterAction;
  const moveRange =
    action === 'run' ? width * 0.075 : action === 'walk' || action === 'shepherd' ? width * 0.05 : width * 0.012;
  const moveSpeed = action === 'run' ? 2.4 : action === 'walk' ? 1.5 : 0.9;
  const cx = width * 0.44 + Math.sin(t * moveSpeed) * moveRange;
  const bounce =
    action === 'jump'
      ? -Math.abs(Math.sin(t * 4.2)) * height * 0.085
      : action === 'run'
        ? -Math.abs(Math.sin(t * 8.5)) * height * 0.025
        : action === 'walk'
          ? -Math.abs(Math.sin(t * 5.0)) * height * 0.015
          : Math.sin(t * 2.8) * height * 0.008;
  const cy = height * 0.66 + bounce;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, height * 0.79, 46 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated Legs (stride when walking/running, subtle weight shift otherwise)
  const legSwing =
    action === 'run'
      ? Math.sin(t * 8.5) * 18 * scale
      : action === 'walk' || action === 'shepherd'
        ? Math.sin(t * 5.0) * 13 * scale
        : Math.sin(t * 2.0) * 2.5 * scale;
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 10 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 10 * scale, cy + 48 * scale);
  ctx.lineTo(cx - 12 * scale + legSwing, cy + 84 * scale);
  ctx.moveTo(cx + 10 * scale, cy + 48 * scale);
  ctx.lineTo(cx + 12 * scale - legSwing, cy + 84 * scale);
  ctx.stroke();

  // Tunic body with gentle breathing sway
  const torsoTilt = Math.sin(t * 2.4) * 0.035;
  ctx.save();
  ctx.translate(cx, cy + 20 * scale);
  ctx.rotate(torsoTilt);
  ctx.translate(-cx, -(cy + 20 * scale));

  ctx.fillStyle = scene.tunicColor;
  ctx.beginPath();
  ctx.moveTo(cx - 28 * scale, cy + 56 * scale);
  ctx.lineTo(cx - 18 * scale, cy - 18 * scale);
  ctx.lineTo(cx + 18 * scale, cy - 18 * scale);
  ctx.lineTo(cx + 28 * scale, cy + 56 * scale);
  ctx.closePath();
  ctx.fill();

  // Sash
  ctx.fillStyle = scene.sashColor;
  ctx.fillRect(cx - 20 * scale, cy + 6 * scale, 40 * scale, 10 * scale);

  // Expressive Arms (continuous storytelling motion for all actions)
  ctx.strokeStyle = '#FDBA74';
  ctx.lineWidth = 10 * scale;
  ctx.lineCap = 'round';
  const leftHandY =
    action === 'pray'
      ? cy - 8 * scale + Math.sin(t * 2.5) * 3 * scale
      : action === 'jump'
        ? cy - 34 * scale + Math.sin(t * 4.2) * 8 * scale
        : cy + 14 * scale - Math.sin(t * 3.8) * 12 * scale;
  const rightHandY =
    action === 'wave'
      ? cy - 28 * scale - Math.sin(t * 7.5) * 16 * scale
      : action === 'pray'
        ? cy - 8 * scale + Math.sin(t * 2.5) * 3 * scale
        : action === 'jump'
          ? cy - 34 * scale - Math.sin(t * 4.2) * 8 * scale
          : cy + 10 * scale + Math.cos(t * 3.8) * 14 * scale;

  ctx.beginPath();
  ctx.moveTo(cx - 16 * scale, cy - 10 * scale);
  ctx.lineTo(cx - (action === 'pray' ? 8 : 38) * scale, leftHandY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 16 * scale, cy - 10 * scale);
  ctx.lineTo(cx + (action === 'pray' ? 8 : 38) * scale, rightHandY);
  ctx.stroke();

  // Shepherd Staff / Lantern Prop
  if (scene.propType === 'staff') {
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(cx + 40 * scale, cy + 78 * scale);
    ctx.lineTo(cx + 38 * scale, rightHandY - 36 * scale);
    ctx.stroke();
  } else if (scene.propType === 'lantern') {
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(cx + 40 * scale, rightHandY + 8 * scale, 10 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head with natural nod & tilt
  const headX = cx + Math.sin(t * 1.7) * 3 * scale;
  const headY = cy - 42 * scale + Math.sin(t * 3.0) * 2.5 * scale;
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(Math.sin(t * 1.5) * 0.08);

  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.arc(0, 0, 26 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Hair + Headband
  ctx.fillStyle = '#451A03';
  ctx.beginPath();
  ctx.arc(0, -7 * scale, 26 * scale, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = scene.sashColor;
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(-24 * scale, -9 * scale);
  ctx.lineTo(24 * scale, -9 * scale);
  ctx.stroke();

  // Blinking Eyes (every ~2.8s)
  const blink = t % 2.8 > 2.66;
  ctx.fillStyle = '#1E1B2E';
  if (blink) {
    ctx.lineWidth = 2.5 * scale;
    ctx.strokeStyle = '#1E1B2E';
    ctx.beginPath();
    ctx.moveTo(-13 * scale, -2 * scale);
    ctx.lineTo(-5 * scale, -2 * scale);
    ctx.moveTo(5 * scale, -2 * scale);
    ctx.lineTo(13 * scale, -2 * scale);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-9 * scale, -2 * scale, 3.4 * scale, 0, Math.PI * 2);
    ctx.arc(9 * scale, -2 * scale, 3.4 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive Eyebrows
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2.4 * scale;
  const browTilt = scene.emotion === 'brave' ? 3 * scale : scene.emotion === 'curious' ? -2 * scale : 0;
  ctx.beginPath();
  ctx.moveTo(-13 * scale, -9 * scale - browTilt);
  ctx.lineTo(-5 * scale, -9 * scale + browTilt);
  ctx.moveTo(5 * scale, -9 * scale + browTilt);
  ctx.lineTo(13 * scale, -9 * scale - browTilt);
  ctx.stroke();

  // Lip-sync Mouth driven by voice amplitude or speaking flag
  const amp = options?.voiceAmplitude ?? 0;
  const talking = Boolean(options?.isSpeaking || action === 'speak' || amp > 0.03);
  const mouthOpen = talking
    ? amp > 0.03
      ? (3 + amp * 7) * scale
      : (3 + Math.abs(Math.sin(t * 14)) * 5.5) * scale
    : 0;

  if (talking && mouthOpen > 2.2 * scale) {
    ctx.fillStyle = '#9A3412';
    ctx.beginPath();
    ctx.ellipse(0, 8 * scale, 6.5 * scale, mouthOpen * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.arc(0, 6 * scale, 8 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore(); // head
  ctx.restore(); // torso

  // Cute companion lamb on right (bouncing & nodding happily)
  const lx = cx + 96 * scale;
  const ly = height * 0.74 + Math.sin(t * 3.4 + 1) * 6 * scale;
  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.arc(lx, ly, 20 * scale, 0, Math.PI * 2);
  ctx.arc(lx - 14 * scale, ly - 6 * scale, 13 * scale, 0, Math.PI * 2);
  ctx.arc(lx + 14 * scale, ly - 5 * scale, 14 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#451A03';
  ctx.beginPath();
  ctx.arc(lx - 20 * scale, ly - 10 * scale + Math.sin(t * 2.8) * 2 * scale, 9 * scale, 0, Math.PI * 2);
  ctx.fill();

  // PixelFX Particles
  for (let i = 0; i < 24; i++) {
    const px = (i * 173 + t * 44) % width;
    const py = (i * 97 - t * 30 + height * 2) % (height * 0.78);
    const alpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 2.5 + i));
    ctx.fillStyle =
      scene.particleEffect === 'water_spray'
        ? `rgba(224, 242, 254, ${alpha})`
        : `rgba(253, 224, 71, ${alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, (2.2 + (i % 3)) * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawSubtitleOverlay(
  ctx: CanvasRenderingContext2D,
  text: string,
  title: string,
  width: number,
  height: number
): void {
  const paddingX = Math.round(width * 0.05);
  const boxHeight = Math.round(height * 0.17);
  const boxY = height - boxHeight - Math.round(height * 0.04);

  ctx.fillStyle = 'rgba(20, 14, 38, 0.8)';
  const r = 18;
  ctx.beginPath();
  ctx.roundRect(paddingX, boxY, width - paddingX * 2, boxHeight, r);
  ctx.fill();

  ctx.fillStyle = '#C4B5FD';
  ctx.font = `600 ${Math.max(14, Math.round(height * 0.022))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, boxY + Math.round(boxHeight * 0.28), width - paddingX * 2.6);

  ctx.fillStyle = '#FFFFFF';
  const fontSize = Math.max(18, Math.round(height * 0.032));
  ctx.font = `600 ${fontSize}px sans-serif`;
  wrapCenteredText(
    ctx,
    text,
    width / 2,
    boxY + Math.round(boxHeight * 0.58),
    width - paddingX * 2.8,
    fontSize * 1.28
  );
}

function wrapCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  lines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
}

async function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export interface RenderExportOptions {
  story: BibleStory;
  language: LanguageCode;
  voice?: VoicePreset;
  sourceCanvas?: HTMLCanvasElement | null;
  audioStream?: MediaStream | null;
  onProgress?: (percent: number, label: string) => void;
}

export interface RenderedVideoResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  extension: 'mp4' | 'webm';
}

function resolveSceneAtTime(
  scenes: StoryScene[],
  timeSec: number
): {
  scene: StoryScene;
  prevScene: StoryScene | null;
  localProgress: number;
  sceneElapsed: number;
  fadeProgress: number;
} {
  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const dur = Math.max(1.5, sc.durationSeconds);
    if (timeSec <= cursor + dur || i === scenes.length - 1) {
      const sceneElapsed = Math.max(0, timeSec - cursor);
      const localProgress = Math.min(1, sceneElapsed / dur);
      const transitionSec = 0.45;
      const fadeProgress =
        i > 0 && sceneElapsed < transitionSec ? sceneElapsed / transitionSec : 1;
      return {
        scene: sc,
        prevScene: i > 0 ? scenes[i - 1] : null,
        localProgress,
        sceneElapsed,
        fadeProgress,
      };
    }
    cursor += dur;
  }
  const last = scenes[scenes.length - 1];
  return {
    scene: last,
    prevScene: null,
    localProgress: 1,
    sceneElapsed: last.durationSeconds,
    fadeProgress: 1,
  };
}

async function buildOfflineMixedAudio(
  scenes: StoryScene[],
  language: LanguageCode,
  voice: VoicePreset,
  format: BibleStory['format'],
  maxSeconds: number,
  onProgress?: (percent: number, label: string) => void
): Promise<{
  syncedScenes: StoryScene[];
  totalSeconds: number;
  mixedBuffer: AudioBuffer | null;
}> {
  if (typeof window === 'undefined') {
    const total = scenes.reduce((s, sc) => s + sc.durationSeconds, 0);
    return { syncedScenes: scenes, totalSeconds: Math.min(total, maxSeconds), mixedBuffer: null };
  }

  onProgress?.(8, 'Synthesizing calm storytelling audio...');
  const clips: Array<{ buffer: AudioBuffer | null; duration: number }> = [];

  for (let i = 0; i < scenes.length; i += 3) {
    const batch = scenes.slice(i, i + 3);
    const results = await Promise.all(
      batch.map((sc) => {
        const text = language === 'ta' ? sc.narrationTa : sc.narrationEn;
        return prefetchTtsClip(text, language, voice, null, {
          emotion: sc.emotion,
          characterAction: sc.characterAction,
          format,
        });
      })
    );
    results.forEach((clip, idx) => {
      const sc = batch[idx];
      clips.push({
        buffer: clip.audioBuffer,
        duration: !clip.isFallback
          ? Number((Math.max(1.8, clip.durationSeconds) + 0.2).toFixed(2))
          : sc.durationSeconds,
      });
    });
  }

  const syncedScenes = scenes.map((sc, idx) => ({
    ...sc,
    durationSeconds: clips[idx]?.duration ?? sc.durationSeconds,
  }));

  const fullDuration = syncedScenes.reduce((s, sc) => s + sc.durationSeconds, 0);
  const totalSeconds = Math.max(2, Math.min(fullDuration, maxSeconds));

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  if (!OfflineCtx) {
    return { syncedScenes, totalSeconds, mixedBuffer: null };
  }

  try {
    const sampleRate = 44100;
    const offline = new OfflineCtx(1, Math.ceil(totalSeconds * sampleRate), sampleRate);

    // Gentle procedural harp accompaniment under narration
    const harpScale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const musicGain = offline.createGain();
    musicGain.gain.value = 0.14;
    musicGain.connect(offline.destination);

    let step = 0;
    for (let t = 0; t < totalSeconds - 0.3; t += 0.44) {
      const osc = offline.createOscillator();
      const g = offline.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(harpScale[(step * 2 + (step % 3)) % harpScale.length], t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(g);
      g.connect(musicGain);
      osc.start(t);
      osc.stop(t + 0.48);
      step++;
    }

    // Place Edge-TTS voice clips at exact scene boundaries
    const voiceGain = offline.createGain();
    voiceGain.gain.value = 0.95;
    voiceGain.connect(offline.destination);

    let cursor = 0;
    for (let i = 0; i < syncedScenes.length; i++) {
      if (cursor >= totalSeconds) break;
      const buf = clips[i]?.buffer;
      if (buf) {
        const src = offline.createBufferSource();
        src.buffer = buf;
        src.connect(voiceGain);
        src.start(cursor);
      }
      cursor += syncedScenes[i].durationSeconds;
    }

    const mixedBuffer = await offline.startRendering();
    return { syncedScenes, totalSeconds, mixedBuffer };
  } catch {
    return { syncedScenes, totalSeconds, mixedBuffer: null };
  }
}

/**
 * Renders the story into a downloadable MP4 (via WebCodecs + mp4-muxer with Edge-TTS AAC audio)
 * or falls back cleanly to MediaRecorder WebM when VideoEncoder is unavailable.
 * Uses exact scene durations + smooth 0.45s crossfade transitions (zero black gaps).
 */
export async function renderStoryVideoFile(
  options: RenderExportOptions
): Promise<RenderedVideoResult> {
  const { story, language, sourceCanvas, onProgress } = options;
  const activeVoice = options.voice ?? story.voice;

  const isPortrait = story.format === 'shorts';
  const width = isPortrait ? 720 : 1280;
  const height = isPortrait ? 1280 : 720;
  const fps = 24;

  const maxSeconds = isPortrait ? 65 : story.format === 'video' ? 125 : 360;
  const { syncedScenes, totalSeconds: totalRenderSeconds, mixedBuffer } =
    await buildOfflineMixedAudio(
      story.scenes,
      language,
      activeVoice,
      story.format,
      maxSeconds,
      onProgress
    );

  const totalFrames = Math.max(24, Math.round(totalRenderSeconds * fps));

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = width;
  exportCanvas.height = height;
  const ctx = exportCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D rendering context');
  }

  const transitionBuffer = document.createElement('canvas');
  transitionBuffer.width = width;
  transitionBuffer.height = height;
  const tCtx = transitionBuffer.getContext('2d');

  // Preload any custom uploaded images
  const customImages = new Map<string, HTMLImageElement>();
  for (const scene of syncedScenes) {
    if (scene.customImageDataUrl) {
      const img = await loadImage(scene.customImageDataUrl);
      if (img) customImages.set(scene.id, img);
    }
  }

  const drawSingleScene = (
    targetCtx: CanvasRenderingContext2D,
    scene: StoryScene,
    localProgress: number,
    timeSec: number
  ) => {
    if (story.format !== 'image-video' && sourceCanvas && sourceCanvas.width > 0) {
      targetCtx.drawImage(sourceCanvas, 0, 0, width, height);
    } else {
      const uploaded = customImages.get(scene.id);
      if (uploaded) {
        const kb = scene.kenBurns;
        const zoom =
          kb === 'zoom_in'
            ? 1 + localProgress * 0.14
            : kb === 'zoom_out'
              ? 1.14 - localProgress * 0.14
              : 1.08;
        const panX =
          kb === 'pan_left'
            ? (0.5 - localProgress) * 0.08 * width
            : kb === 'pan_right'
              ? (localProgress - 0.5) * 0.08 * width
              : 0;
        const drawW = width * zoom;
        const drawH = height * zoom;
        const dx = (width - drawW) / 2 + panX;
        const dy = (height - drawH) / 2;
        targetCtx.drawImage(uploaded, dx, dy, drawW, drawH);
      } else {
        drawProceduralBibleIllustration(targetCtx, scene, width, height, timeSec, {
          isSpeaking: true,
          sceneProgress: localProgress,
        });
      }
    }
  };

  const drawFrameAtTime = (timeSec: number) => {
    const { scene, prevScene, localProgress, fadeProgress } = resolveSceneAtTime(
      syncedScenes,
      timeSec
    );

    if (prevScene && fadeProgress < 1 && tCtx) {
      // Smooth 0.45s crossfade with zero black frames
      drawSingleScene(tCtx, prevScene, 1, timeSec);
      ctx.globalAlpha = 1;
      ctx.drawImage(transitionBuffer, 0, 0);

      drawSingleScene(tCtx, scene, localProgress, timeSec);
      ctx.globalAlpha = fadeProgress;
      ctx.drawImage(transitionBuffer, 0, 0);
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 1;
      drawSingleScene(ctx, scene, localProgress, timeSec);
    }

    const subtitle = language === 'ta' ? scene.narrationTa : scene.narrationEn;
    const title = language === 'ta' ? story.titleTa : story.title;
    drawSubtitleOverlay(ctx, subtitle, title, width, height);
  };

  // Prefer true MP4 via WebCodecs + mp4-muxer when supported
  const canUseWebCodecs =
    typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined';

  if (canUseWebCodecs) {
    try {
      let useAacAudio = false;
      const audioConfig: AudioEncoderConfig = {
        codec: 'mp4a.40.2',
        numberOfChannels: 1,
        sampleRate: 44100,
        bitrate: 96_000,
      };
      if (mixedBuffer && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
        const audioSupport = await AudioEncoder.isConfigSupported(audioConfig);
        useAacAudio = Boolean(audioSupport.supported);
      }

      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: {
          codec: 'avc',
          width,
          height,
        },
        ...(useAacAudio
          ? {
              audio: {
                codec: 'aac',
                numberOfChannels: 1,
                sampleRate: 44100,
              },
            }
          : {}),
        fastStart: 'in-memory',
      });

      const encoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (err) => console.error('VideoEncoder error:', err),
      });

      const config: VideoEncoderConfig = {
        codec: 'avc1.42001f',
        width,
        height,
        bitrate: isPortrait ? 2_200_000 : 2_800_000,
        framerate: fps,
      };

      const support = await VideoEncoder.isConfigSupported(config);
      if (support.supported) {
        encoder.configure(config);

        let audioEncoder: AudioEncoder | null = null;
        if (useAacAudio && mixedBuffer) {
          audioEncoder = new AudioEncoder({
            output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
            error: (err) => console.error('AudioEncoder error:', err),
          });
          audioEncoder.configure(audioConfig);
        }

        for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
          const timeSec = (frameIdx / totalFrames) * totalRenderSeconds;
          drawFrameAtTime(timeSec);

          const timestampUs = Math.round((frameIdx / fps) * 1_000_000);
          const frame = new VideoFrame(exportCanvas, { timestamp: timestampUs });
          encoder.encode(frame, { keyFrame: frameIdx % (fps * 2) === 0 });
          frame.close();

          if (frameIdx % 12 === 0) {
            const pct = 15 + Math.round((frameIdx / totalFrames) * 75);
            onProgress?.(pct, `Encoding MP4 frame ${frameIdx + 1}/${totalFrames}...`);
            await new Promise((r) => setTimeout(r, 0));
          }
        }

        if (audioEncoder && mixedBuffer) {
          onProgress?.(92, 'Mixing Edge-TTS neural audio track...');
          const channelData = mixedBuffer.getChannelData(0);
          const chunkSamples = 4096;
          for (let offset = 0; offset < channelData.length; offset += chunkSamples) {
            const slice = channelData.subarray(offset, Math.min(offset + chunkSamples, channelData.length));
            const audioData = new AudioData({
              format: 'f32',
              sampleRate: 44100,
              numberOfFrames: slice.length,
              numberOfChannels: 1,
              timestamp: Math.round((offset / 44100) * 1_000_000),
              data: slice,
            });
            audioEncoder.encode(audioData);
            audioData.close();
          }
          await audioEncoder.flush();
        }

        await encoder.flush();
        muxer.finalize();
        const blob = new Blob([target.buffer], { type: 'video/mp4' });
        const safeName = story.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
        onProgress?.(100, 'MP4 ready!');
        return {
          blob,
          filename: `${safeName || 'bible-kids-story'}.mp4`,
          mimeType: 'video/mp4',
          extension: 'mp4',
        };
      }
    } catch (err) {
      console.warn('WebCodecs MP4 fallback to MediaRecorder:', err);
    }
  }

  // Fallback: MediaRecorder real-time stream (works in headless Chromium & Firefox)
  onProgress?.(15, 'Recording video stream...');
  const stream = exportCanvas.captureStream(fps);
  if (options.audioStream) {
    options.audioStream.getAudioTracks().forEach((track) => stream.addTrack(track));
  }

  const preferredMime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';

  const recorder = new MediaRecorder(stream, { mimeType: preferredMime });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: preferredMime }));
  });

  recorder.start(200);
  const previewFrames = Math.min(totalFrames, fps * 8);
  for (let i = 0; i < previewFrames; i++) {
    const timeSec = (i / previewFrames) * totalRenderSeconds;
    drawFrameAtTime(timeSec);
    onProgress?.(15 + Math.round((i / previewFrames) * 80), 'Rendering video frames...');
    await new Promise((r) => setTimeout(r, Math.round(1000 / fps)));
  }
  recorder.stop();

  const blob = await done;
  const safeName = story.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
  onProgress?.(100, 'Video ready!');
  return {
    blob,
    filename: `${safeName || 'bible-kids-story'}.webm`,
    mimeType: preferredMime,
    extension: 'webm',
  };
}
