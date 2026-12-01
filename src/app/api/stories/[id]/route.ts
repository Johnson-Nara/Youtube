import { NextRequest, NextResponse } from 'next/server';
import { deleteStoryFromLocalDb, updateStoryInLocalDb } from '@/lib/local-db';
import type { BibleStory } from '@/types/story';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id || !/^[a-zA-Z0-9_-]{3,128}$/.test(id)) {
      return NextResponse.json({ error: 'Invalid story ID' }, { status: 400 });
    }

    const raw = await req.text();
    if (!raw.trim()) {
      return NextResponse.json({ error: 'Request body is empty' }, { status: 400 });
    }
    const patch = JSON.parse(raw) as Partial<BibleStory>;
    const updated = await updateStoryInLocalDb(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }
    return NextResponse.json({ story: updated });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
    }
    console.error('PATCH /api/stories/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update story' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id || !/^[a-zA-Z0-9_-]{3,128}$/.test(id)) {
      return NextResponse.json({ error: 'Invalid story ID' }, { status: 400 });
    }

    const deleted = await deleteStoryFromLocalDb(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Story not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/stories/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete story' }, { status: 500 });
  }
}
