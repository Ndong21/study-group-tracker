import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getVisibleGroups } from '@/lib/groups';
import SessionList from '@/components/SessionList';

export const metadata = { title: 'Study sessions · Study Group Tracker' };

export default async function GroupsPage() {
  const user = await requireUser();
  const groups = await getVisibleGroups(user);
  const organizing = groups.filter((g) => g.createdBy === user.id);
  const invited = groups.filter((g) => g.createdBy !== user.id);

  return (
    <div>
      <div className="page-head">
        <h1>Study sessions</h1>
        <Link className="btn btn-primary" href="/groups/new">Create a study group</Link>
      </div>

      <section className="stack" aria-labelledby="organizing">
        <h2 id="organizing">You’re organizing</h2>
        <SessionList groups={organizing} userId={user.id} empty="You haven’t created any study sessions yet." />
      </section>

      <section className="stack" aria-labelledby="invited">
        <h2 id="invited">You’re invited to</h2>
        <SessionList groups={invited} userId={user.id} empty="No invitations yet." />
      </section>
    </div>
  );
}
