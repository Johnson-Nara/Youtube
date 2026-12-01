import fs from 'node:fs/promises';
import path from 'node:path';
import type { BibleStory } from '@/types/story';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'stories.json');

interface LocalDbPayload {
  stories: BibleStory[];
  usedHashes: string[];
}

let writeQueue: Promise<unknown> = Promise.resolve();

function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => {});
  return run;
}

function assertSafePath(targetPath: string) {
  if (!targetPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Unsafe database path');
  }
}

async function writeAtomicJson(payload: LocalDbPayload): Promise<void> {
  assertSafePath(DB_PATH);
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = path.resolve(
    DATA_DIR,
    `stories.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp.json`
  );
  assertSafePath(tempPath);
  await fs.writeFile(tempPath, JSON.stringify(payload, null, 2), 'utf-8');
  await fs.rename(tempPath, DB_PATH);
}

async function ensureDbFile(): Promise<void> {
  assertSafePath(DB_PATH);
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await writeAtomicJson({ stories: [], usedHashes: [] });
  }
}

export async function readLocalDb(): Promise<LocalDbPayload> {
  await ensureDbFile();
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    if (!raw.trim()) {
      return { stories: [], usedHashes: [] };
    }
    const parsed = JSON.parse(raw) as Partial<LocalDbPayload>;
    return {
      stories: Array.isArray(parsed.stories) ? parsed.stories : [],
      usedHashes: Array.isArray(parsed.usedHashes) ? parsed.usedHashes : [],
    };
  } catch {
    return { stories: [], usedHashes: [] };
  }
}

export async function writeLocalDb(payload: LocalDbPayload): Promise<void> {
  return withWriteLock(async () => {
    await writeAtomicJson(payload);
  });
}

export async function saveStoryToLocalDb(story: BibleStory): Promise<BibleStory> {
  return withWriteLock(async () => {
    const db = await readLocalDb();
    const filtered = db.stories.filter((s) => s.id !== story.id);
    const updatedStories = [story, ...filtered].slice(0, 250);
    const hashSet = new Set(db.usedHashes);
    hashSet.add(story.storyHash);
    await writeAtomicJson({
      stories: updatedStories,
      usedHashes: Array.from(hashSet).slice(-5000),
    });
    return story;
  });
}

export async function updateStoryInLocalDb(
  id: string,
  patch: Partial<BibleStory>
): Promise<BibleStory | null> {
  return withWriteLock(async () => {
    const db = await readLocalDb();
    const index = db.stories.findIndex((s) => s.id === id);
    if (index === -1) return null;

    const updated: BibleStory = {
      ...db.stories[index],
      ...patch,
      id: db.stories[index].id,
      updatedAt: new Date().toISOString(),
    };
    db.stories[index] = updated;
    await writeAtomicJson(db);
    return updated;
  });
}

export async function deleteStoryFromLocalDb(id: string): Promise<boolean> {
  return withWriteLock(async () => {
    const db = await readLocalDb();
    const nextStories = db.stories.filter((s) => s.id !== id);
    if (nextStories.length === db.stories.length) return false;
    await writeAtomicJson({
      ...db,
      stories: nextStories,
    });
    return true;
  });
}
