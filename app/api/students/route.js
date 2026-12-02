import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getInviteDirectory } from '@/lib/students';
import { jsonError } from '@/lib/http';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);
  return NextResponse.json({ students: await getInviteDirectory(user) });
}
