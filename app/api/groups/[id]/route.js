import { NextResponse } from 'next/server';
import { updateJson } from '@/lib/db';
import { FILES } from '@/lib/constants';
import { getSessionUser } from '@/lib/auth';
import { getInviteDirectory } from '@/lib/students';
import { canEdit, canView, getGroupById, validateGroup } from '@/lib/groups';
import { jsonError, readBody } from '@/lib/http';

export async function GET(_request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);
  const { id } = await params;
  const group = await getGroupById(id);
  if (!group || !canView(group, user)) return jsonError('Study session not found.', 404);
  return NextResponse.json({ group });
}

export async function PUT(request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);
  const { id } = await params;

  const directory = await getInviteDirectory(user);
  const { value, errors } = validateGroup(await readBody(request), new Set(directory.map((s) => s.email)));
  if (Object.keys(errors).length) return jsonError('Check the highlighted fields.', 400, { fieldErrors: errors });

  const result = await updateJson(FILES.groups, (groups) => {
    const group = groups.find((g) => g.id === id);
    if (!group || !canView(group, user)) return { error: 'Study session not found.', status: 404 };
    if (!canEdit(group, user)) return { error: 'Only the organizer can edit this session.', status: 403 };
    Object.assign(group, value, { updatedAt: new Date().toISOString() });
    return { group };
  });

  if (result.error) return jsonError(result.error, result.status);
  return NextResponse.json({ group: result.group });
}

export async function DELETE(_request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);
  const { id } = await params;

  const result = await updateJson(FILES.groups, (groups) => {
    const idx = groups.findIndex((g) => g.id === id);
    if (idx === -1 || !canView(groups[idx], user)) return { error: 'Study session not found.', status: 404 };
    if (!canEdit(groups[idx], user)) return { error: 'Only the organizer can delete this session.', status: 403 };
    groups.splice(idx, 1);
    return {};
  });

  if (result.error) return jsonError(result.error, result.status);
  return NextResponse.json({ ok: true });
}
