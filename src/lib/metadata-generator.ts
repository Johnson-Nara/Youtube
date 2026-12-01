import type { BibleStory, YouTubeMetadata } from '@/types/story';

/**
 * Generates YouTube SEO metadata following the youtube-agent-skill strategy:
 * - High-CTR kid-safe title (< 70 chars)
 * - Structured description (Story Summary + Bible Lesson + Call To Action)
 * - Long-tail tags, search keywords, hashtags, and thumbnail prompt
 */
export function generateYouTubeMetadata(story: BibleStory): YouTubeMetadata {
  const isShorts = story.format === 'shorts';
  const isTamil = story.language === 'ta';

  const baseTitle = isTamil ? story.titleTa : story.title;
  const formatSuffix = isShorts ? ' | Bible Stories for Kids #Shorts' : ' | Animated Bible Story for Kids';
  const maxBaseLen = Math.max(24, 95 - formatSuffix.length);
  const trimmedBase = baseTitle.length > maxBaseLen ? `${baseTitle.slice(0, maxBaseLen - 1)}…` : baseTitle;
  const seoTitle = `${trimmedBase}${formatSuffix}`;

  const storySummary = isTamil
    ? `${story.characterName} (${story.settingName}) பற்றிய அழகான சிறுவர் வேதாகமக் கதை (${story.bibleReference}). குழந்தைகள் எளிதாகப் புரிந்து மகிழும் வகையில் அனிமேஷன் மற்றும் இசையுடன் உருவாக்கப்பட்டுள்ளது.`
    : `Join ${story.characterName} in ${story.settingName} for an uplifting animated kids Bible adventure based on ${story.bibleReference}.`;

  const bibleLesson = isTamil
    ? `${story.moralLessonTa} (${story.bibleReference})`
    : `${story.moralLesson} (Scripture: ${story.bibleReference})`;

  const callToAction = isTamil
    ? 'இந்த வேதாகமக் கதை பிடித்திருந்தால் Like செய்யுங்கள், உங்கள் குடும்பத்துடன் Share செய்யுங்கள், மேலும் புதிய கதைகளுக்கு Subscribe செய்யுங்கள்!'
    : 'If your family enjoyed this Bible story, tap Like, Share with Sunday School friends, and Subscribe for a brand-new Bible kids story every week!';

  const description = [
    `📖 STORY SUMMARY`,
    storySummary,
    '',
    `✨ BIBLE LESSON (${story.category})`,
    bibleLesson,
    '',
    `💛 CALL TO ACTION`,
    callToAction,
    '',
    `🎬 Format: ${isShorts ? 'YouTube Shorts (1080x1920)' : 'Full HD Video (1920x1080)'}`,
    `🗣️ Language: ${isTamil ? 'Tamil (தமிழ்)' : 'English'}`,
  ].join('\n');

  const categorySlug = story.category.toLowerCase().replace(/\s+/g, ' ');
  const tags = Array.from(
    new Set([
      'bible stories for kids',
      'kids bible story',
      'christian kids animation',
      'bedtime bible stories',
      'sunday school stories',
      `${categorySlug} bible story`,
      story.characterName.toLowerCase(),
      story.bibleReference.toLowerCase(),
      isTamil ? 'tamil bible stories for kids' : 'english bible stories for kids',
      isTamil ? 'தமிழ் வேதாகம கதைகள்' : 'animated bible stories',
      isShorts ? 'bible shorts' : 'bible story video',
      'faith stories for children',
      'christian family friendly',
    ])
  ).slice(0, 15);

  const keywords = [
    `${story.characterName} kids story`,
    `${story.category} Bible lesson for children`,
    `${story.bibleReference} animated story`,
    isTamil ? 'Tamil Christian kids video' : 'Christian bedtime story for kids',
    isShorts ? 'YouTube Shorts Bible story' : 'Sunday school video lesson',
  ];

  const hashtags = [
    '#BibleStoriesForKids',
    '#KidsBible',
    `#${story.category.replace(/\s+/g, '')}`,
    isShorts ? '#Shorts' : '#ChristianKids',
    isTamil ? '#TamilBibleStories' : '#SundaySchool',
  ];

  const thumbnailPrompt = `Bright 3D Pixar-style kids animation thumbnail for "${story.title}", featuring ${story.characterName} smiling warmly in ${story.settingName}, glowing golden sunbeams, cute lamb companion, clean expressive eyes, vibrant purple and gold accents, space on right side for bold title text, ultra crisp 16:9`;

  return {
    seoTitle,
    description,
    storySummary,
    bibleLesson,
    callToAction,
    tags,
    keywords,
    hashtags,
    thumbnailPrompt,
  };
}
