'use client';

import type {
  CharacterAction,
  LanguageCode,
  StoryScene,
  TtsEngineKind,
  VideoFormat,
  VoicePreset,
} from '@/types/story';

interface VoiceTuning {
  pitch: number;
  rate: number;
  preferredKeywords: string[];
}

const VOICE_TUNINGS: Record<VoicePreset, VoiceTuning> = {
  narrator: {
    pitch: 1.0,
    rate: 0.94,
    preferredKeywords: [
      'ava',
      'pallavi',
      'jenny',
      'natural',
      'samantha',
      'female',
      'google',
    ],
  },
  boy: {
    pitch: 1.0,
    rate: 0.98,
    preferredKeywords: [
      'brian',
      'andrew',
      'valluvar',
      'natural',
      'ryan',
      'daniel',
      'male',
    ],
  },
  girl: {
    pitch: 1.02,
    rate: 0.96,
    preferredKeywords: [
      'emma',
      'ana',
      'kani',
      'natural',
      'samantha',
      'female',
    ],
  },
};

export interface TtsSynthesizedClip {
  key: string;
  audioBuffer: AudioBuffer | null;
  durationSeconds: number;
  voiceUsed: string;
  engine: TtsEngineKind;
  isFallback: boolean;
}

export interface TtsExpressionOptions {
  emotion?: StoryScene['emotion'];
  characterAction?: CharacterAction;
  format?: VideoFormat;
}

const clipPromiseCache = new Map<string, Promise<TtsSynthesizedClip>>();
const MAX_CLIENT_CACHE = 90;

function makeClipKey(
  text: string,
  language: LanguageCode,
  preset: VoicePreset,
  expr?: TtsExpressionOptions
): string {
  return `${language}::${preset}::${expr?.format || 'shorts'}::${expr?.emotion || 'joyful'}::${expr?.characterAction || 'speak'}::${text.trim()}`;
}

function estimateFallbackDuration(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2.6, Number((words / 2.35).toFixed(2)));
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function decodeMp3Base64(
  base64: string,
  audioCtx?: AudioContext | null
): Promise<AudioBuffer | null> {
  if (typeof window === 'undefined') return null;
  try {
    const arrayBuffer = base64ToArrayBuffer(base64);
    if (audioCtx) {
      return await audioCtx.decodeAudioData(arrayBuffer.slice(0));
    }
    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    if (OfflineCtx) {
      const offline = new OfflineCtx(1, 44100, 44100);
      return await offline.decodeAudioData(arrayBuffer.slice(0));
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const tmp = new AudioCtx();
      const decoded = await tmp.decodeAudioData(arrayBuffer.slice(0));
      void tmp.close();
      return decoded;
    }
  } catch {
    return null;
  }
  return null;
}

export async function prefetchTtsClip(
  text: string,
  language: LanguageCode,
  preset: VoicePreset,
  audioCtx?: AudioContext | null,
  expr?: TtsExpressionOptions
): Promise<TtsSynthesizedClip> {
  const trimmed = text.trim();
  const key = makeClipKey(trimmed, language, preset, expr);
  const existing = clipPromiseCache.get(key);
  if (existing) {
    const resolved = await existing;
    if (!resolved.audioBuffer && !resolved.isFallback) {
      clipPromiseCache.delete(key);
    } else {
      return resolved;
    }
  }

  const promise = (async (): Promise<TtsSynthesizedClip> => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          language,
          voice: preset,
          emotion: expr?.emotion,
          characterAction: expr?.characterAction,
          format: expr?.format,
        }),
      });
      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        audioBase64?: string;
        durationSeconds?: number;
        estimatedDurationSeconds?: number;
        voiceUsed?: string;
        engine?: TtsEngineKind;
        fallback?: string;
      };

      if (data.audioBase64) {
        const buffer = await decodeMp3Base64(data.audioBase64, audioCtx);
        const exactDuration = buffer
          ? Number(buffer.duration.toFixed(2))
          : data.durationSeconds ?? estimateFallbackDuration(trimmed);
        return {
          key,
          audioBuffer: buffer,
          durationSeconds: Math.max(1.8, exactDuration),
          voiceUsed: data.voiceUsed ?? 'Neural Voice',
          engine: data.engine ?? 'edge-tts',
          isFallback: !buffer,
        };
      }

      return {
        key,
        audioBuffer: null,
        durationSeconds:
          data.estimatedDurationSeconds ?? estimateFallbackDuration(trimmed),
        voiceUsed: data.voiceUsed ?? 'Web Speech API',
        engine: 'web-speech',
        isFallback: true,
      };
    } catch {
      return {
        key,
        audioBuffer: null,
        durationSeconds: estimateFallbackDuration(trimmed),
        voiceUsed: 'Web Speech API',
        engine: 'web-speech',
        isFallback: true,
      };
    }
  })();

  if (clipPromiseCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = clipPromiseCache.keys().next().value;
    if (oldestKey) clipPromiseCache.delete(oldestKey);
  }
  clipPromiseCache.set(key, promise);
  return promise;
}

export function pickSpeechVoice(
  voices: SpeechSynthesisVoice[],
  language: LanguageCode,
  preset: VoicePreset
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const langPrefix = language === 'ta' ? 'ta' : 'en';
  const langMatches = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = langMatches.length > 0 ? langMatches : voices;
  const keywords = VOICE_TUNINGS[preset].preferredKeywords;
  for (const kw of keywords) {
    const found = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return pool[0] ?? null;
}

export function stopAllSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakNarration(
  text: string,
  language: LanguageCode,
  preset: VoicePreset,
  options?: {
    rateMultiplier?: number;
    onStart?: () => void;
    onEnd?: () => void;
  }
): { cancel: () => void } {
  let cancelled = false;
  const tuning = VOICE_TUNINGS[preset];

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'ta' ? 'ta-IN' : 'en-US';
    utterance.pitch = tuning.pitch;
    utterance.rate = Math.min(1.25, Math.max(0.72, tuning.rate * (options?.rateMultiplier ?? 1)));

    const voices = window.speechSynthesis.getVoices();
    const selected = pickSpeechVoice(voices, language, preset);
    if (selected) utterance.voice = selected;

    utterance.onstart = () => {
      if (!cancelled) options?.onStart?.();
    };
    utterance.onend = () => {
      if (!cancelled) options?.onEnd?.();
    };
    utterance.onerror = () => {
      if (!cancelled) options?.onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  } else {
    options?.onStart?.();
    setTimeout(() => {
      if (!cancelled) options?.onEnd?.();
    }, Math.round(estimateFallbackDuration(text) * 1000));
  }

  return {
    cancel: () => {
      cancelled = true;
      stopAllSpeech();
    },
  };
}

/**
 * Unified Edge-TTS Neural Voice + Procedural Web Audio Music & SFX Engine (100% Free)
 * - Plays neural Edge-TTS buffers through an AnalyserNode for real-time lip-sync amplitude
 * - Ducking music volume smoothly while narration is speaking
 * - Routes both voice and gentle background music to speakers + MediaStream for video export
 */
export class ProceduralBibleAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private voiceAnalyser: AnalyserNode | null = null;
  private analyserData: Uint8Array<ArrayBuffer> | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private loopTimer: number | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private activeSpeechControl: { cancel: () => void } | null = null;
  private fallbackSpeechActive = false;
  private fallbackSpeechStartedAt = 0;
  private step = 0;
  private muted = false;

  // Warm C-major / F-lydian pentatonic notes
  private readonly harpScale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  private readonly bassRoots = [130.81, 146.83, 174.61, 196.0];

  ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.92;
      this.masterGain.connect(this.ctx.destination);

      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);

      // Separate music bus so narration remains crisp and clear over harp accompaniment
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);

      // Voice bus + real-time AnalyserNode for lip-sync
      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 1.05;
      this.voiceAnalyser = this.ctx.createAnalyser();
      this.voiceAnalyser.fftSize = 256;
      this.voiceAnalyser.smoothingTimeConstant = 0.45;
      this.analyserData = new Uint8Array(new ArrayBuffer(this.voiceAnalyser.frequencyBinCount));

      this.voiceGain.connect(this.voiceAnalyser);
      this.voiceAnalyser.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  getRecordingStream(): MediaStream | null {
    this.ensureContext();
    return this.streamDest?.stream ?? null;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.92, this.ctx.currentTime, 0.05);
    }
  }

  /**
   * Returns 0..1 instantaneous vocal amplitude for character mouth lip-sync.
   */
  getVoiceAmplitude(): number {
    if (this.muted) return 0;
    if (this.voiceAnalyser && this.analyserData && this.activeVoiceSource) {
      this.voiceAnalyser.getByteTimeDomainData(this.analyserData);
      let sumSq = 0;
      for (let i = 0; i < this.analyserData.length; i++) {
        const centered = (this.analyserData[i] - 128) / 128;
        sumSq += centered * centered;
      }
      const rms = Math.sqrt(sumSq / this.analyserData.length);
      return Math.min(1, Math.max(0, rms * 4.2));
    }
    if (this.fallbackSpeechActive) {
      const elapsed = (performance.now() - this.fallbackSpeechStartedAt) / 1000;
      const syllable = Math.abs(Math.sin(elapsed * 13.5)) * 0.65 + Math.abs(Math.sin(elapsed * 5.2)) * 0.35;
      return Math.min(1, syllable);
    }
    return 0;
  }

  stopActiveVoice(): void {
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.onended = null;
        this.activeVoiceSource.stop();
        this.activeVoiceSource.disconnect();
      } catch {
        // already stopped
      }
      this.activeVoiceSource = null;
    }
    if (this.activeSpeechControl) {
      this.activeSpeechControl.cancel();
      this.activeSpeechControl = null;
    }
    this.fallbackSpeechActive = false;
    stopAllSpeech();
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.15);
    }
  }

  /**
   * Plays Edge-TTS neural audio (with Web Speech fallback) and fires callbacks
   * synchronized strictly to actual narration start, measured duration, and finish.
   */
  playSyncedNarration(
    text: string,
    language: LanguageCode,
    preset: VoicePreset,
    options?: {
      expression?: TtsExpressionOptions;
      onStart?: (
        measuredDurationSeconds: number,
        voiceUsed: string,
        engine: TtsEngineKind
      ) => void;
      onEnd?: () => void;
    }
  ): { cancel: () => void } {
    let cancelled = false;
    let safetyTimer: number | null = null;
    this.stopActiveVoice();

    const ctx = this.ensureContext();

    void prefetchTtsClip(text, language, preset, ctx, options?.expression).then((clip) => {
      if (cancelled) return;

      if (clip.audioBuffer && ctx && this.voiceGain) {
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        const source = ctx.createBufferSource();
        source.buffer = clip.audioBuffer;
        source.connect(this.voiceGain);
        this.activeVoiceSource = source;

        // Duck music slightly so kids hear every word warmly & clearly
        if (this.musicGain) {
          this.musicGain.gain.setTargetAtTime(0.14, ctx.currentTime, 0.08);
        }

        const finish = () => {
          if (safetyTimer !== null) {
            clearTimeout(safetyTimer);
            safetyTimer = null;
          }
          if (this.activeVoiceSource === source) {
            this.activeVoiceSource = null;
          }
          if (this.musicGain && this.ctx) {
            this.musicGain.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.15);
          }
          if (!cancelled) {
            options?.onEnd?.();
          }
        };

        source.onended = finish;
        source.start(0);
        options?.onStart?.(clip.durationSeconds, clip.voiceUsed, clip.engine);

        // Safety net in case background tab suspends onended
        safetyTimer = window.setTimeout(
          finish,
          Math.ceil((clip.durationSeconds + 0.35) * 1000)
        );
      } else {
        // Offline / Web Speech fallback
        this.fallbackSpeechActive = true;
        this.fallbackSpeechStartedAt = performance.now();
        options?.onStart?.(clip.durationSeconds, clip.voiceUsed, 'web-speech');

        const speech = speakNarration(text, language, preset, {
          onStart: () => {
            this.fallbackSpeechActive = true;
            this.fallbackSpeechStartedAt = performance.now();
          },
          onEnd: () => {
            this.fallbackSpeechActive = false;
            if (!cancelled) options?.onEnd?.();
          },
        });
        this.activeSpeechControl = speech;
      }
    });

    return {
      cancel: () => {
        cancelled = true;
        if (safetyTimer !== null) {
          clearTimeout(safetyTimer);
          safetyTimer = null;
        }
        this.stopActiveVoice();
      },
    };
  }

  startBackgroundMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.loopTimer !== null) return;

    const tick = () => {
      if (!this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const noteFreq = this.harpScale[(this.step * 2 + (this.step % 3)) % this.harpScale.length];
      this.playHarpPluck(noteFreq, now, 0.48, this.musicGain);

      if (this.step % 4 === 0) {
        const bassFreq = this.bassRoots[Math.floor(this.step / 4) % this.bassRoots.length];
        this.playWarmPad(bassFreq, now, 1.5, this.musicGain);
      }
      this.step += 1;
    };

    tick();
    this.loopTimer = window.setInterval(tick, 440);
  }

  stopBackgroundMusic(): void {
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  playSfx(type: 'sparkle' | 'chime' | 'waves' | 'joy'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;

    if (type === 'sparkle' || type === 'joy') {
      const notes = type === 'joy' ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 880, 1174.66];
      notes.forEach((freq, i) => this.playHarpPluck(freq, now + i * 0.07, 0.3, this.musicGain!));
    } else if (type === 'chime') {
      this.playHarpPluck(783.99, now, 0.45, this.musicGain);
      this.playHarpPluck(1046.5, now + 0.1, 0.55, this.musicGain);
    } else {
      this.playWarmPad(196.0, now, 0.85, this.musicGain);
    }
  }

  playVoicePreviewCue(preset: VoicePreset): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    const now = ctx.currentTime;
    const base = preset === 'boy' ? 392 : preset === 'girl' ? 523.25 : 329.63;
    this.playHarpPluck(base, now, 0.22, this.musicGain);
    this.playHarpPluck(base * 1.25, now + 0.12, 0.28, this.musicGain);
  }

  private playHarpPluck(
    freq: number,
    startTime: number,
    duration: number,
    target: AudioNode
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.16, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(target);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playWarmPad(
    freq: number,
    startTime: number,
    duration: number,
    target: AudioNode
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.1, startTime + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(target);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  dispose(): void {
    this.stopActiveVoice();
    this.stopBackgroundMusic();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.voiceGain = null;
      this.voiceAnalyser = null;
      this.analyserData = null;
      this.streamDest = null;
    }
  }
}
