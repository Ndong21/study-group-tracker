import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readJson, updateJson } from './db';
import { FILES } from './constants';

export const SESSION_COOKIE = 'sgt_session';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

export function publicUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  await updateJson(FILES.sessions, (sessions) => {
    const live = sessions.filter((s) => s.expiresAt > now); // prune expired
    sessions.length = 0;
    sessions.push(...live, {
      tokenHash: sha256(token), // only the hash is stored on disk
      userId,
      expiresAt: now + SESSION_TTL_SECONDS * 1000,
    });
  });
  return token;
}

export function setSessionCookie(response, token) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    // Set INSECURE_COOKIES=true only if you run `next start` over plain http.
    secure: process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIES !== 'true',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
}

export async function destroySession(token) {
  if (!token) return;
  const tokenHash = sha256(token);
  await updateJson(FILES.sessions, (sessions) => {
    const idx = sessions.findIndex((s) => s.tokenHash === tokenHash);
    if (idx !== -1) sessions.splice(idx, 1);
  });
}

export async function getSessionUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = sha256(token);
  const sessions = await readJson(FILES.sessions);
  const session = sessions.find((s) => s.tokenHash === tokenHash && s.expiresAt > Date.now());
  if (!session) return null;

  const users = await readJson(FILES.users);
  const user = users.find((u) => u.id === session.userId);
  return user ? publicUser(user) : null;
}

// For server components: send signed-out visitors to the login page.
export async function requireUser() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  return user;
}
