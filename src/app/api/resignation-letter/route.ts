import { NextRequest, NextResponse } from 'next/server';
import { createClaudeStream } from '@/lib/anthropic';
import { FREE_LIMITS } from '@/lib/constants';
import { buildResignationLetterPrompt } from '@/lib/prompts';
import { checkRateLimit } from '@/lib/rate-limit';
import { createClient } from '@/lib/supabase/server';
import { resignationLetterSchema } from '@/lib/validation';
import type { UserTier } from '@/types';

export const maxDuration = 30;

interface ProfileTierRow {
  tier: UserTier;
}

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0];
    if (first) return first.trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown';
}

function monthStartIso(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

export async function POST(request: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: 'AI service is not configured. Please add your Anthropic API key.' },
      { status: 503 },
    );
  }

  try {
    const rateLimitKey = `resignation-letter:${getClientIp(request)}`;
    const rateLimit = await checkRateLimit(rateLimitKey);

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a minute and try again.' },
        { status: 429 },
      );
    }

    const json = await request.json();
    const parsed = resignationLetterSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request payload.' },
        { status: 400 },
      );
    }

    const { yourName, companyName, managerName, jobTitle, lastWorkingDay, tone, reason } =
      parsed.data;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let tier: UserTier = 'free';

    if (user) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('tier')
        .eq('id', user.id)
        .maybeSingle<ProfileTierRow>();

      if (profileData?.tier === 'pro') {
        tier = 'pro';
      }

      if (tier === 'free') {
        const { count, error: usageCountError } = await supabase
          .from('usage')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('tool', 'resignation-letter')
          .gte('created_at', monthStartIso());

        if (usageCountError) {
          return NextResponse.json(
            { error: 'Could not verify monthly usage. Please try again.' },
            { status: 500 },
          );
        }

        if ((count ?? 0) >= FREE_LIMITS['resignation-letter']) {
          return NextResponse.json(
            {
              error:
                'You have reached your monthly free resignation letter limit. Upgrade to Pro for unlimited generations.',
            },
            { status: 403 },
          );
        }
      }

      const { error: usageInsertError } = await supabase.from('usage').insert({
        user_id: user.id,
        tool: 'resignation-letter',
      });

      if (usageInsertError) {
        return NextResponse.json(
          { error: 'Could not record usage. Please try again.' },
          { status: 500 },
        );
      }
    }

    // Format last working day for readability in the prompt
    const formattedDate = new Date(lastWorkingDay + 'T12:00:00').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const { system, user: promptUser } = buildResignationLetterPrompt(
      yourName,
      companyName,
      managerName,
      jobTitle,
      formattedDate,
      tone,
      reason,
    );

    const stream = await createClaudeStream(system, promptUser, tier);

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected server error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
