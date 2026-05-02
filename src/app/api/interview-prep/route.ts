import { NextRequest, NextResponse } from 'next/server';
import { callClaude } from '@/lib/anthropic';
import { FREE_INTERVIEW_QUESTION_MAX, FREE_LIMITS } from '@/lib/constants';
import { buildInterviewPrepPrompt } from '@/lib/prompts';
import { checkRateLimit } from '@/lib/rate-limit';
import { createClient } from '@/lib/supabase/server';
import { interviewPrepSchema } from '@/lib/validation';
import type { InterviewPrepResponse, UserTier } from '@/types';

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
    const rateLimitKey = `interview-prep:${getClientIp(request)}`;
    const rateLimit = await checkRateLimit(rateLimitKey);

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a minute and try again.' },
        { status: 429 },
      );
    }

    const json = await request.json();
    const parsed = interviewPrepSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? 'Invalid request payload.',
        },
        { status: 400 },
      );
    }

    const { jobTitle, companyName, jobDescription, questionCount, interviewType } =
      parsed.data;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let tier: UserTier = 'free';
    // Enforce max questions cap — free anon or free signed-in users cannot request > 5
    let effectiveCount = questionCount;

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
        // Cap questions for free users
        if (effectiveCount > FREE_INTERVIEW_QUESTION_MAX) {
          effectiveCount = FREE_INTERVIEW_QUESTION_MAX;
        }

        const { count, error: usageCountError } = await supabase
          .from('usage')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('tool', 'interview-prep')
          .gte('created_at', monthStartIso());

        if (usageCountError) {
          return NextResponse.json(
            { error: 'Could not verify monthly usage. Please try again.' },
            { status: 500 },
          );
        }

        if ((count ?? 0) >= FREE_LIMITS['interview-prep']) {
          return NextResponse.json(
            {
              error:
                'You have reached your monthly free interview prep limit. Upgrade to Pro for unlimited sessions.',
            },
            { status: 403 },
          );
        }
      }

      const { error: usageInsertError } = await supabase.from('usage').insert({
        user_id: user.id,
        tool: 'interview-prep',
      });

      if (usageInsertError) {
        return NextResponse.json(
          { error: 'Could not record usage. Please try again.' },
          { status: 500 },
        );
      }
    } else {
      // Anonymous users capped at FREE_INTERVIEW_QUESTION_MAX
      if (effectiveCount > FREE_INTERVIEW_QUESTION_MAX) {
        effectiveCount = FREE_INTERVIEW_QUESTION_MAX;
      }
    }

    const { system, user: promptUser } = buildInterviewPrepPrompt(
      jobTitle,
      effectiveCount,
      interviewType,
      companyName,
      jobDescription,
    );

    const raw = await callClaude(system, promptUser, tier);

    let result: InterviewPrepResponse;
    try {
      result = JSON.parse(raw) as InterviewPrepResponse;
    } catch {
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 502 },
      );
    }

    if (!Array.isArray(result.questions) || result.questions.length === 0) {
      return NextResponse.json(
        { error: 'Unexpected AI response format. Please try again.' },
        { status: 502 },
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unexpected server error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
