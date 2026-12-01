import { NextRequest, NextResponse } from 'next/server';
import { readLocalDb, saveStoryToLocalDb } from '@/lib/local-db';
import type { BibleStory } from '@/types/story';

export async function GET() {
  try {
    const db = await readLocalDb();
    return NextResponse.json(db);
  } catch (error) {
    console.error('GET /api/stories error:', error);
    return NextResponse.json({ error: 'Failed to load story history' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    if (!raw.trim()) {
      return NextResponse.json({ error: 'Request body is empty' }, { status: 400 });
    }
    const body = JSON.parse(raw) as Partial<BibleStory>;
    if (
      !body ||
      typeof body.id !== 'string' ||
      typeof body.title !== 'string' ||
      typeof body.storyHash !== 'string' ||
      !Array.isArray(body.scenes)
    ) {
      return NextResponse.json({ error: 'Invalid story payload' }, { status: 400 });
    }

    const saved = await saveStoryToLocalDb(body as BibleStory);
    return NextResponse.json({ story: saved }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
    }
    console.error('POST /api/stories error:', error);
    return NextResponse.json({ error: 'Failed to save story' }, { status: 500 });
  }
}
