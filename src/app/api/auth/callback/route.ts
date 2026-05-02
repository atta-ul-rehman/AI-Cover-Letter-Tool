import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { NextRequest } from 'next/server';

/**
 * Route handler for the Supabase magic-link auth callback.
 * Exchanges the code from the URL for a session cookie, then redirects
 * the user to their intended destination (or home).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Redirect to intended destination after successful sign-in
      return redirect(`${origin}${next}`);
    }
  }

  // On error, redirect to login with an error flag
  return redirect(`${origin}/auth/login?error=auth_callback_failed`);
}
