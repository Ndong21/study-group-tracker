import { NextResponse } from 'next/server';
import { readJson } from '@/lib/db';
import { FILES } from '@/lib/constants';
import { verifyPassword, getDummyHash } from '@/lib/password';
import { createSession, setSessionCookie } from '@/lib/auth';
import { jsonError, readBody } from '@/lib/http';

export async function POST(request) {
  const body = await readBody(request);
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');

  const users = await readJson(FILES.users);
  const user = users.find((u) => u.email === email);

  // Always run a hash comparison so response time doesn't reveal which emails exist.
  const ok = await verifyPassword(password, user ? user.passwordHash : await getDummyHash());
  if (!user || !ok) return jsonError('Email or password is incorrect.', 401);

  const token = await createSession(user.id);
  const response = NextResponse.json({ ok: true });
  setSessionCookie(response, token);
  return response;
}
