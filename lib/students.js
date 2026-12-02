import { readJson } from './db';
import { FILES } from './constants';

/**
 * Everyone the current user can invite: the sample student list plus
 * registered users, de-duplicated by email, excluding the user themself.
 */
export async function getInviteDirectory(currentUser) {
  const [students, users] = await Promise.all([
    readJson(FILES.students),
    readJson(FILES.users),
  ]);

  const byEmail = new Map();
  for (const s of students) {
    byEmail.set(s.email.toLowerCase(), { name: s.name, email: s.email.toLowerCase(), registered: false });
  }
  for (const u of users) {
    byEmail.set(u.email, { name: u.name, email: u.email, registered: true });
  }
  if (currentUser) byEmail.delete(currentUser.email);

  return [...byEmail.values()].sort((a, b) => a.name.localeCompare(b.name));
}
