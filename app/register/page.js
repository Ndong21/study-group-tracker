import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import AuthForm from '@/components/AuthForm';

export const metadata = { title: 'Create account · Study Group Tracker' };

export default async function RegisterPage() {
  if (await getSessionUser()) redirect('/');
  return <AuthForm mode="register" />;
}
