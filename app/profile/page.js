import { requireUser } from '@/lib/auth';
import ProfileForm from '@/components/ProfileForm';

export const metadata = { title: 'Profile · Study Group Tracker' };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="narrow">
      <h1>Your profile</h1>
      <ProfileForm user={user} />
    </div>
  );
}
