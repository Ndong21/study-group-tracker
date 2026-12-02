import { NextResponse } from 'next/server';
import { updateJson } from '@/lib/db';
import { FILES, EMAIL_RE } from '@/lib/constants';
import { getSessionUser, publicUser } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/password';
import { jsonError, readBody } from '@/lib/http';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);
  return NextResponse.json({ user });
}

export async function PUT(request) {
  const current = await getSessionUser();
  if (!current) return jsonError('Log in to continue.', 401);

  const body = await readBody(request);
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const currentPassword = String(body.currentPassword ?? '');
  const newPassword = String(body.newPassword ?? '');

  if (!name) return jsonError('Enter your name.');
  if (!EMAIL_RE.test(email)) return jsonError('Enter a valid email address.');
  if (newPassword && newPassword.length < 8) return jsonError('Use a new password with at least 8 characters.');

  const newHash = newPassword ? await hashPassword(newPassword) : null;

  const result = await updateJson(FILES.users, async (users) => {
    const user = users.find((u) => u.id === current.id);
    if (!user) return { error: 'Account not found.', status: 404 };
    if (email !== user.email && users.some((u) => u.email === email)) {
      return { error: 'Another account already uses that email.', status: 409 };
    }
    if (newHash) {
      if (!(await verifyPassword(currentPassword, user.passwordHash))) {
        return { error: 'Your current password is incorrect.', status: 400 };
      }
      user.passwordHash = newHash;
    }
    const oldEmail = user.email;
    user.name = name;
    user.email = email;
    user.updatedAt = new Date().toISOString();
    return { user: publicUser(user), oldEmail };
  });

  if (result.error) return jsonError(result.error, result.status);

  // Keep existing invitations pointing at this person after an email change.
  if (result.oldEmail !== email) {
    await updateJson(FILES.groups, (groups) => {
      for (const g of groups) {
        g.invitees = g.invitees.map((e) => (e === result.oldEmail ? email : e));
      }
    });
  }

  return NextResponse.json({ user: result.user });
}
