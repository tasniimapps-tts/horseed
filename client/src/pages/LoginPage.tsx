import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@horseed.academy');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'PARENT_LIAISON' ? '/liaison' : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-full">
      <div className="hidden w-1/2 flex-col justify-between bg-primary p-12 text-white lg:flex">
        <div>
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-academy-green font-headline text-2xl font-bold">
            H
          </div>
          <h1 className="mt-8 font-headline text-3xl font-bold">Horseed Academy</h1>
          <p className="mt-2 text-lg text-white/80">For Science and Languages</p>
        </div>
        <p className="text-sm text-white/60">Computer Teacher Management System — Attendance &amp; Examinations</p>
      </div>
      <div className="flex flex-1 items-center justify-center bg-background p-6">
        <form onSubmit={onSubmit} className="w-full max-w-md rounded-xl border border-outline-variant bg-surface p-8 shadow-sm">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary font-headline text-xl font-bold text-white lg:mx-0">
              H
            </div>
            <h2 className="font-headline text-2xl font-bold text-primary">Welcome back</h2>
            <p className="mt-1 text-sm text-on-surface-variant">Sign in with your academy account</p>
          </div>
          {error ? <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <label className="mb-4 block text-sm font-medium text-on-surface">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="mb-6 block text-sm font-medium text-on-surface">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
          <p className="mt-6 text-center text-xs leading-relaxed text-on-surface-variant">
            First time on a new server? Use the seeded admin account after deploy:{' '}
            <span className="font-mono text-primary">admin@horseed.academy</span> /{' '}
            <span className="font-mono text-primary">Admin@2025</span>
            . Other emails must be created under Users by an admin.
          </p>
        </form>
      </div>
    </div>
  );
}