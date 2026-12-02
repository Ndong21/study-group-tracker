import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { canEdit, canView, getGroupById } from '@/lib/groups';
import { getInviteDirectory } from '@/lib/students';
import GroupForm from '@/components/GroupForm';

export const metadata = { title: 'Edit study session · Study Group Tracker' };

export default async function EditGroupPage({ params }) {
  const { id } = await params;
  const user = await requireUser();
  const group = await getGroupById(id);
  if (!group || !canView(group, user)) notFound();

  if (!canEdit(group, user)) {
    return (
      <div className="narrow">
        <h1>{group.groupName}</h1>
        <p className="alert">Only the organizer can edit this session.</p>
        <Link href="/groups" className="text-link">Back to study sessions</Link>
      </div>
    );
  }

  const directory = await getInviteDirectory(user);
  return (
    <div className="narrow">
      <h1>Edit study session</h1>
      <GroupForm mode="edit" groupId={group.id} initial={group} directory={directory} />
    </div>
  );
}
