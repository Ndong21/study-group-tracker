import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { updateJson } from '@/lib/db';
import { FILES, EMAIL_RE } from '@/lib/constants';
import { hashPassword } from '@/lib/password';
import { createSession, setSessionCookie } from '@/lib/auth';
import { jsonError, readBody } from '@/lib/http';

export async function POST(request) {
  const body = await readBody(request);
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');

  if (!name) return jsonError('Enter your name.');
  if (!EMAIL_RE.test(email)) return jsonError('Enter a valid email address.');
  if (password.length < 8) return jsonError('Use a password with at least 8 characters.');

  const passwordHash = await hashPassword(password);
  const id = crypto.randomUUID();

  const created = await updateJson(FILES.users, (users) => {
    if (users.some((u) => u.email === email)) return false;
    users.push({ id, name, email, passwordHash, createdAt: new Date().toISOString() });
    return true;
  });
  if (!created) return jsonError('An account with that email already exists. Log in instead.', 409);

  const token = await createSession(id);
  const response = NextResponse.json({ ok: true }, { status: 201 });
  setSessionCookie(response, token);
  return response;
}
