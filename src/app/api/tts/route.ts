import { NextRequest, NextResponse } from 'next/server';
import { synthesizeEdgeTts } from '@/lib/edge-tts-client';
import type {
  CharacterAction,
  StoryScene,
  TtsEngineKind,
  VideoFormat,
  VoicePreset,
} from '@/types/story';

interface CachedTtsEntry {
  audioBase64: string;
  mimeType: string;
  durationSeconds: number;
  voiceUsed: string;
  engine: TtsEngineKind;
  profileName: string;
}

const ttsCache = new Map<string, CachedTtsEntry>();
const MAX_CACHE = 180;

interface NeuralVoiceConfig {
  label: string;
  primaryVoice: string;
  fallbackVoice: string;
  rate: string;
  pitch: string;
}

const PRESET_LABELS: Record<VoicePreset, string> = {
  narrator: 'Cute Narrator',
  boy: 'Cute Boy',
  girl: 'Cute Girl',
};

/**
 * Clean, calm, human-sounding Neural voices calibrated at natural 0Hz pitch
 * (no artificial pitch-shifting DSP) so narration sounds warm, clear, and natural.
 */
function getNeuralVoiceConfig(
  language: 'en' | 'ta',
  preset: VoicePreset
): NeuralVoiceConfig {
  const label = PRESET_LABELS[preset];

  if (language === 'ta') {
    switch (preset) {
      case 'boy':
        return {
          label,
          primaryVoice: 'ta-IN-ValluvarNeural',
          fallbackVoice: 'ta-MY-SuryaNeural',
          rate: '+0%',
          pitch: '+0Hz',
        };
      case 'girl':
        return {
          label,
          primaryVoice: 'ta-MY-KaniNeural',
          fallbackVoice: 'ta-IN-PallaviNeural',
          rate: '+0%',
          pitch: '+0Hz',
        };
      case 'narrator':
      default:
        return {
          label,
          primaryVoice: 'ta-IN-PallaviNeural',
          fallbackVoice: 'ta-SG-VenbaNeural',
          rate: '-3%',
          pitch: '+0Hz',
        };
    }
  }

  switch (preset) {
    case 'boy':
      return {
        label,
        primaryVoice: 'en-US-BrianNeural',
        fallbackVoice: 'en-US-AndrewNeural',
        rate: '+0%',
        pitch: '+0Hz',
      };
    case 'girl':
      return {
        label,
        primaryVoice: 'en-US-EmmaNeural',
        fallbackVoice: 'en-US-AnaNeural',
        rate: '+0%',
        pitch: '+0Hz',
      };
    case 'narrator':
    default:
      return {
        label,
        primaryVoice: 'en-US-AvaNeural',
        fallbackVoice: 'en-US-JennyNeural',
        rate: '-2%',
        pitch: '+0Hz',
      };
  }
}

function escapeXml(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parsePercentDelta(rateStr: string): number {
  const m = /^([+-]?\d+)%$/.exec(rateStr.trim());
  return m ? Number(m[1]) : 0;
}

function buildCalmNeuralInnerSsml(
  rawText: string,
  opts: {
    baseRate: string;
    emotion?: StoryScene['emotion'];
    characterAction?: CharacterAction;
    format?: VideoFormat;
  }
): string {
  const clean = rawText.replace(/\s+/g, ' ').trim();
  const baseRateNum = parsePercentDelta(opts.baseRate);

  let emotionRateDelta = 0;
  let volume = '+0%';

  if (opts.characterAction === 'pray' || opts.emotion === 'peaceful') {
    emotionRateDelta = -4;
    volume = '-4%';
  } else if (opts.emotion === 'amazed' || opts.characterAction === 'jump') {
    emotionRateDelta = 2;
  }

  const formatRateDelta = opts.format === 'shorts' ? 2 : 0;
  const clampedRate = Math.max(-6, Math.min(4, Math.round(baseRateNum + emotionRateDelta + formatRateDelta)));
  const finalRate = `${clampedRate >= 0 ? '+' : ''}${clampedRate}%`;

  return `<prosody pitch='+0Hz' rate='${finalRate}' volume='${volume}'>${escapeXml(clean)}</prosody>`;
}

function estimateSpeechDuration(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2.4, Number((words / 2.35).toFixed(2)));
}

let edgeTtsCooldownUntil = 0;

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (!raw.trim()) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const body = JSON.parse(raw) as {
      text?: string;
      language?: string;
      voice?: string;
      emotion?: StoryScene['emotion'];
      characterAction?: CharacterAction;
      format?: VideoFormat;
    };

    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 600) : '';
    const lang: 'en' | 'ta' = body.language === 'ta' ? 'ta' : 'en';
    const preset: VoicePreset =
      body.voice === 'boy' || body.voice === 'girl' ? body.voice : 'narrator';
    const emotion: StoryScene['emotion'] = body.emotion ?? 'joyful';
    const characterAction: CharacterAction = body.characterAction ?? 'speak';
    const format: VideoFormat =
      body.format === 'video' || body.format === 'image-video' ? body.format : 'shorts';

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const cfg = getNeuralVoiceConfig(lang, preset);
    const cacheKey = `${lang}::${preset}::${format}::${emotion}::${characterAction}::${text}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    if (Date.now() < edgeTtsCooldownUntil) {
      return NextResponse.json({
        fallback: 'web-speech',
        engine: 'web-speech' as TtsEngineKind,
        voiceUsed: cfg.primaryVoice,
        profileName: cfg.label,
        estimatedDurationSeconds: estimateSpeechDuration(text),
      });
    }

    const innerSsml = buildCalmNeuralInnerSsml(text, {
      baseRate: cfg.rate,
      emotion,
      characterAction,
      format,
    });

    try {
      const result = await synthesizeEdgeTts({
        text,
        voice: cfg.primaryVoice,
        rate: cfg.rate,
        pitch: cfg.pitch,
        lang,
        innerSsml,
        timeoutMs: 7000,
      });

      const entry: CachedTtsEntry = {
        audioBase64: result.audioBuffer.toString('base64'),
        mimeType: 'audio/mpeg',
        durationSeconds: result.durationSeconds,
        voiceUsed: `${cfg.label} · ${result.voiceUsed}`,
        engine: 'edge-tts',
        profileName: cfg.label,
      };

      if (ttsCache.size >= MAX_CACHE) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, entry);

      return NextResponse.json(entry);
    } catch (primaryErr) {
      const msg = primaryErr instanceof Error ? primaryErr.message : '';
      if (msg.includes('timeout') || msg.includes('ENOTFOUND') || msg.includes('ECONNREFUSED')) {
        edgeTtsCooldownUntil = Date.now() + 10_000;
        return NextResponse.json({
          fallback: 'web-speech',
          engine: 'web-speech' as TtsEngineKind,
          voiceUsed: cfg.primaryVoice,
          profileName: cfg.label,
          estimatedDurationSeconds: estimateSpeechDuration(text),
        });
      }

      try {
        const result = await synthesizeEdgeTts({
          text,
          voice: cfg.fallbackVoice,
          rate: cfg.rate,
          pitch: cfg.pitch,
          lang,
          timeoutMs: 7000,
        });

        const entry: CachedTtsEntry = {
          audioBase64: result.audioBuffer.toString('base64'),
          mimeType: 'audio/mpeg',
          durationSeconds: result.durationSeconds,
          voiceUsed: `${cfg.label} · ${result.voiceUsed}`,
          engine: 'edge-tts',
          profileName: cfg.label,
        };
        ttsCache.set(cacheKey, entry);
        return NextResponse.json(entry);
      } catch (fallbackErr) {
        const fbMsg = fallbackErr instanceof Error ? fallbackErr.message : '';
        if (fbMsg.includes('timeout') || fbMsg.includes('ENOTFOUND') || fbMsg.includes('ECONNREFUSED')) {
          edgeTtsCooldownUntil = Date.now() + 10_000;
        }
        return NextResponse.json({
          fallback: 'web-speech',
          engine: 'web-speech' as TtsEngineKind,
          voiceUsed: cfg.primaryVoice,
          profileName: cfg.label,
          estimatedDurationSeconds: estimateSpeechDuration(text),
        });
      }
    }
  } catch {
    return NextResponse.json({
      fallback: 'web-speech',
      engine: 'web-speech' as TtsEngineKind,
      estimatedDurationSeconds: 4.0,
    });
  }
}
