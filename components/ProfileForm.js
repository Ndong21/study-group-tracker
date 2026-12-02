'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfileForm({ user }) {
  const router = useRouter();
  const [status, setStatus] = useState({ type: '', message: '' });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.newPassword && data.newPassword !== data.confirmPassword) {
      setStatus({ type: 'error', message: 'The new passwords don’t match.' });
      return;
    }
    if (data.newPassword && !data.currentPassword) {
      setStatus({ type: 'error', message: 'Enter your current password to set a new one.' });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ type: 'error', message: json.error || 'Couldn’t save your profile. Try again.' });
        return;
      }
      form.currentPassword.value = '';
      form.newPassword.value = '';
      form.confirmPassword.value = '';
      setStatus({ type: 'ok', message: 'Profile saved.' });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="form">
      {status.message && (
        <p className={status.type === 'ok' ? 'notice' : 'alert'} role={status.type === 'ok' ? 'status' : 'alert'}>
          {status.message}
        </p>
      )}
      <div className="field">
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" defaultValue={user.name} autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" defaultValue={user.email} autoComplete="email" required />
        <p className="hint">Invitations follow you if you change this.</p>
      </div>

      <fieldset className="field group">
        <legend>Change password</legend>
        <p className="hint">Leave these blank to keep your current password.</p>
        <div className="field">
          <label htmlFor="currentPassword">Current password</label>
          <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" />
        </div>
        <div className="field">
          <label htmlFor="newPassword">New password</label>
          <input id="newPassword" name="newPassword" type="password" minLength={8} autoComplete="new-password" />
        </div>
        <div className="field">
          <label htmlFor="confirmPassword">Confirm new password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" />
        </div>
      </fieldset>

      <div className="actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      </div>
    </form>
  );
}
