import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { updateJson } from '@/lib/db';
import { FILES } from '@/lib/constants';
import { getSessionUser } from '@/lib/auth';
import { getInviteDirectory } from '@/lib/students';
import { getVisibleGroups, validateGroup } from '@/lib/groups';
import { jsonError, readBody } from '@/lib/http';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);
  return NextResponse.json({ groups: await getVisibleGroups(user) });
}

export async function POST(request) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);

  const directory = await getInviteDirectory(user);
  const { value, errors } = validateGroup(await readBody(request), new Set(directory.map((s) => s.email)));
  if (Object.keys(errors).length) return jsonError('Check the highlighted fields.', 400, { fieldErrors: errors });

  const now = new Date().toISOString();
  const group = { id: crypto.randomUUID(), ...value, createdBy: user.id, createdAt: now, updatedAt: now };
  await updateJson(FILES.groups, (groups) => { groups.push(group); });

  return NextResponse.json({ group }, { status: 201 });
}
