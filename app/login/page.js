import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import AuthForm from '@/components/AuthForm';

export const metadata = { title: 'Log in · Study Group Tracker' };

export default async function LoginPage() {
  if (await getSessionUser()) redirect('/');
  return <AuthForm mode="login" />;
}
