'use client';

import { useState, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SITE_NAME } from '@/lib/constants';
import { Mail, Sparkles } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

/**
 * Magic-link login page.
 * Users enter their email — Supabase sends a one-click sign-in link.
 * No password required.
 */
function LoginForm() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') ?? '/';
  const authError = searchParams.get('error');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: supabaseError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      },
    });

    if (supabaseError) {
      setError(supabaseError.message);
    } else {
      setSent(true);
    }

    setIsLoading(false);
  };

  if (sent) {
    return (
      <div className="text-center space-y-3">
        <div className="mx-auto w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
          <Mail className="h-6 w-6 text-green-600" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Check your email</h2>
        <p className="text-sm text-gray-600">
          We sent a magic link to <strong>{email}</strong>.
          Click it to sign in — no password needed.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {authError && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3" role="alert">
          Sign-in failed. Please try again.
        </p>
      )}
      <Input
        type="email"
        label="Email address"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
        error={error ?? undefined}
        aria-label="Email address"
      />
      <Button
        type="submit"
        isLoading={isLoading}
        className="w-full"
        size="lg"
        icon={<Mail className="h-4 w-4" aria-hidden="true" />}
        aria-label="Send magic link"
      >
        Send magic link
      </Button>
      <p className="text-xs text-center text-gray-500">
        No password needed. We&apos;ll email you a sign-in link.
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-7rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <span className="font-bold text-lg text-gray-900">{SITE_NAME}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Sign in</h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to track your usage and access Pro features.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <Suspense fallback={<div className="h-32 animate-pulse bg-gray-100 rounded-lg" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
