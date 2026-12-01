export type VideoFormat = 'shorts' | 'video' | 'image-video';

export type StoryCategory =
  | 'Old Testament'
  | 'New Testament'
  | 'Miracles'
  | 'Parables'
  | 'Friendship'
  | 'Faith'
  | 'Courage'
  | 'Kindness'
  | 'Forgiveness'
  | 'Prayer'
  | 'Family'
  | 'Animals';

export type VoicePreset = 'narrator' | 'boy' | 'girl';
export type TtsEngineKind = 'edge-tts' | 'web-speech';

export type LanguageCode = 'en' | 'ta';
export type StoryStatus = 'draft' | 'rendered' | 'approved' | 'scheduled' | 'uploaded';

export type CharacterAction =
  | 'walk'
  | 'run'
  | 'wave'
  | 'pray'
  | 'jump'
  | 'speak'
  | 'shepherd';

export type SceneEnvironment =
  | 'meadow'
  | 'sea'
  | 'desert'
  | 'garden'
  | 'village'
  | 'palace'
  | 'starry_night';

export type CameraShot =
  | 'establishing'
  | 'medium_follow'
  | 'close_up'
  | 'low_angle_hero'
  | 'orbit';

export type ParticleEffect =
  | 'sunbeams'
  | 'fireflies'
  | 'sparkles'
  | 'water_spray'
  | 'manna_glow'
  | 'rainbow_mist';

export type KenBurnsEffect = 'zoom_in' | 'zoom_out' | 'pan_left' | 'pan_right';

export type PropType =
  | 'staff'
  | 'harp'
  | 'scroll'
  | 'basket'
  | 'lantern'
  | 'sheep'
  | 'boat'
  | 'rainbow'
  | 'lion';

export interface StoryScene {
  id: string;
  index: number;
  heading: string;
  headingTa: string;
  narrationEn: string;
  narrationTa: string;
  durationSeconds: number;
  characterAction: CharacterAction;
  emotion: 'joyful' | 'curious' | 'brave' | 'peaceful' | 'amazed';
  environment: SceneEnvironment;
  cameraShot: CameraShot;
  particleEffect: ParticleEffect;
  kenBurns: KenBurnsEffect;
  propType: PropType;
  tunicColor: string;
  sashColor: string;
  imagePrompt: string;
  customImageDataUrl?: string;
}

export interface YouTubeMetadata {
  seoTitle: string;
  description: string;
  storySummary: string;
  bibleLesson: string;
  callToAction: string;
  tags: string[];
  keywords: string[];
  hashtags: string[];
  thumbnailPrompt: string;
}

export interface BibleStory {
  id: string;
  storyHash: string;
  title: string;
  titleTa: string;
  category: StoryCategory;
  format: VideoFormat;
  language: LanguageCode;
  voice: VoicePreset;
  durationSeconds: number;
  resolution: string;
  status: StoryStatus;
  bibleReference: string;
  moralLesson: string;
  moralLessonTa: string;
  characterName: string;
  settingName: string;
  scenes: StoryScene[];
  metadata?: YouTubeMetadata;
  scheduledAt?: string;
  youtubeVideoId?: string;
  youtubeUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface YouTubeChannelInfo {
  id: string;
  title: string;
  handle?: string;
  thumbnailUrl?: string;
  subscriberCount?: string;
  videoCount?: string;
}
