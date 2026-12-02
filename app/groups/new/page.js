import { requireUser } from '@/lib/auth';
import { getInviteDirectory } from '@/lib/students';
import GroupForm from '@/components/GroupForm';

export const metadata = { title: 'Create a study group · Study Group Tracker' };

export default async function NewGroupPage() {
  const user = await requireUser();
  const directory = await getInviteDirectory(user);
  return (
    <div className="narrow">
      <h1>Create a study group</h1>
      <GroupForm mode="create" directory={directory} />
    </div>
  );
}
