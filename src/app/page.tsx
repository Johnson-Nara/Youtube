import React from 'react';
import { readLocalDb, saveStoryToLocalDb } from '@/lib/local-db';
import { generateUniqueBibleStory } from '@/lib/story-engine';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { BibleCreatorStudio } from '@/components/BibleCreatorStudio';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let db = await readLocalDb();

  if (db.stories.length === 0) {
    const starter = generateUniqueBibleStory({
      format: 'shorts',
      category: 'Any',
      language: 'en',
      voice: 'narrator',
      existingHashes: new Set(db.usedHashes),
    });
    await saveStoryToLocalDb(starter);
    db = await readLocalDb();
  }

  return (
    <ErrorBoundary fallbackTitle="Bible Kids Video Creator encountered an error">
      <BibleCreatorStudio
        initialStories={db.stories}
        initialHashes={db.usedHashes}
      />
    </ErrorBoundary>
  );
}
