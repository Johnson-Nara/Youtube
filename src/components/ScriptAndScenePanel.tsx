'use client';

import React, { useState } from 'react';
import {
  Copy,
  Check,
  ImagePlus,
  Volume2,
  Square,
  Play,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
  BibleStory,
  LanguageCode,
  VoicePreset,
} from '@/types/story';

interface ScriptAndScenePanelProps {
  story: BibleStory;
  activeSceneIndex: number;
  language: LanguageCode;
  voice: VoicePreset;
  isPreviewingVoice: boolean;
  onSelectLanguage: (lang: LanguageCode) => void;
  onSelectVoice: (voice: VoicePreset) => void;
  onPreviewVoice: () => void;
  onStopVoicePreview: () => void;
  onSelectScene: (index: number) => void;
  onUploadSceneImage: (sceneId: string, dataUrl: string) => void;
}

const VOICE_OPTIONS: Array<{
  id: VoicePreset;
  label: string;
  desc: string;
}> = [
  {
    id: 'narrator',
    label: 'Cute Narrator',
    desc: 'Calm, warm & gentle human storyteller',
  },
  {
    id: 'boy',
    label: 'Cute Boy',
    desc: 'Natural, friendly & warm storytelling voice',
  },
  {
    id: 'girl',
    label: 'Cute Girl',
    desc: 'Clear, gentle & conversational storytelling voice',
  },
];

export function ScriptAndScenePanel({
  story,
  activeSceneIndex,
  language,
  voice,
  isPreviewingVoice,
  onSelectLanguage,
  onSelectVoice,
  onPreviewVoice,
  onStopVoicePreview,
  onSelectScene,
  onUploadSceneImage,
}: ScriptAndScenePanelProps) {
  const [activeTab, setActiveTab] = useState<'script' | 'voice'>('script');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPrompt = async (sceneId: string, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedId(sceneId);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleFileChange = (sceneId: string, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadSceneImage(sceneId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">
            Script & Voice Studio
          </h3>
          <div
            role="tablist"
            aria-orientation="horizontal"
            className="inline-flex items-center gap-1 rounded-xl bg-violet-50/80 p-1 text-slate-600"
          >
            <button
              type="button"
              role="tab"
              id="studio-tab-script"
              aria-selected={activeTab === 'script'}
              aria-controls="studio-panel-script"
              onClick={() => setActiveTab('script')}
              className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 cursor-pointer ${
                activeTab === 'script'
                  ? 'bg-white text-violet-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Script & Scenes
            </button>
            <button
              type="button"
              role="tab"
              id="studio-tab-voice"
              aria-selected={activeTab === 'voice'}
              aria-controls="studio-panel-voice"
              onClick={() => setActiveTab('voice')}
              className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 cursor-pointer ${
                activeTab === 'voice'
                  ? 'bg-white text-violet-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Voice & Language
            </button>
          </div>
        </div>

        <div
          role="tabpanel"
          id="studio-panel-script"
          aria-labelledby="studio-tab-script"
          hidden={activeTab !== 'script'}
          className="mt-4 focus-visible:outline-none"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{story.category}</span>
            <span aria-hidden="true">·</span>
            <span>{story.bibleReference}</span>
            <span aria-hidden="true">·</span>
            <span>{story.scenes.length} Scenes</span>
          </div>

          <div className="max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
            {story.scenes.map((scene, idx) => {
              const isActive = idx === activeSceneIndex;
              return (
                <div
                  key={scene.id}
                  onClick={() => onSelectScene(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectScene(idx);
                    }
                  }}
                  className={`rounded-xl border p-3.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-violet-400 bg-violet-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-violet-900">
                      {idx + 1}. {language === 'ta' ? scene.headingTa : scene.heading}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {scene.durationSeconds}s · {scene.emotion} · {scene.cameraShot}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {language === 'ta' ? scene.narrationTa : scene.narrationEn}
                  </p>

                  {story.format === 'image-video' && (
                    <div
                      className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleCopyPrompt(scene.id, scene.imagePrompt)}
                      >
                        {copiedId === scene.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Prompt Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Share Image Prompt
                          </>
                        )}
                      </Button>

                      <label className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 text-xs font-semibold text-violet-800 hover:bg-violet-100 cursor-pointer">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {scene.customImageDataUrl ? 'Replace Image' : 'Upload Scene Image'}
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => handleFileChange(scene.id, e.target.files?.[0])}
                        />
                      </label>

                      {scene.customImageDataUrl && (
                        <span className="text-xs font-medium text-emerald-700">
                          Custom image attached ({scene.kenBurns.replace('_', ' ')})
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id="studio-panel-voice"
          aria-labelledby="studio-tab-voice"
          hidden={activeTab !== 'voice'}
          className="mt-4 focus-visible:outline-none"
        >
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">Language</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSelectLanguage('en')}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                    language === 'en'
                      ? 'border-violet-600 bg-violet-50 text-violet-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onSelectLanguage('ta')}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                    language === 'ta'
                      ? 'border-violet-600 bg-violet-50 text-violet-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Tamil (தமிழ்)
                </button>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">
                  Narrator Voice Profiles
                </p>
                <span className="text-[11px] font-medium text-violet-700">
                  Calm Human Neural Voice
                </span>
              </div>

              <div className="space-y-2">
                {VOICE_OPTIONS.map((opt) => {
                  const isSelected = voice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectVoice(opt.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-violet-600 bg-violet-50 text-violet-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{opt.label}</p>
                        <p className="text-xs text-slate-500">{opt.desc}</p>
                      </div>
                      <Volume2 className="h-4 w-4 text-violet-600" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <p className="text-[11px] text-slate-500">
                Free Calm Neural Voices + Procedural Harp Background Music
              </p>
              {isPreviewingVoice ? (
                <Button size="sm" variant="destructive" onClick={onStopVoicePreview}>
                  <Square className="h-3.5 w-3.5" />
                  Stop Preview
                </Button>
              ) : (
                <Button size="sm" onClick={onPreviewVoice}>
                  <Play className="h-3.5 w-3.5" />
                  Preview Voice
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
