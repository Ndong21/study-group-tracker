import { requireUser } from '@/lib/auth';
import { getVisibleGroups } from '@/lib/groups';
import CalendarView from '@/components/CalendarView';

export const metadata = { title: 'Calendar · Study Group Tracker' };

export default async function CalendarPage() {
  const user = await requireUser();
  const groups = await getVisibleGroups(user);
  const now = new Date();
  return (
    <div>
      <h1>Calendar</h1>
      <CalendarView groups={groups} userId={user.id} initialMonth={{ y: now.getFullYear(), m: now.getMonth() }} />
    </div>
  );
}
