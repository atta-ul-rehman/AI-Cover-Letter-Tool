import { createHmac, timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export const maxDuration = 30;

/** Verify the X-Signature-256 header from Lemon Squeezy */
function verifySignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;

  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');

  try {
    return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'));
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-signature-256');

  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const eventName = payload['meta'] && typeof payload['meta'] === 'object'
    ? (payload['meta'] as Record<string, unknown>)['event_name']
    : null;

  const data = payload['data'] && typeof payload['data'] === 'object'
    ? (payload['data'] as Record<string, unknown>)
    : null;

  const attributes = data?.['attributes'] && typeof data['attributes'] === 'object'
    ? (data['attributes'] as Record<string, unknown>)
    : null;

  if (!eventName || !attributes) {
    return NextResponse.json({ received: true });
  }

  const customerEmail =
    typeof attributes['user_email'] === 'string' ? attributes['user_email'] : null;
  const customerId =
    typeof attributes['customer_id'] === 'number'
      ? String(attributes['customer_id'])
      : null;
  const subscriptionId =
    typeof data?.['id'] === 'string' ? data['id'] : null;

  if (!customerEmail) {
    return NextResponse.json({ received: true });
  }

  const supabase = createAdminClient();

  switch (eventName) {
    case 'order_created':
    case 'subscription_created': {
      await supabase
        .from('profiles')
        .update({
          tier: 'pro',
          lemon_squeezy_customer_id: customerId,
          lemon_squeezy_subscription_id: subscriptionId,
          subscription_status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('email', customerEmail);
      break;
    }

    case 'subscription_updated': {
      const status = attributes['status'];
      if (status === 'active') {
        await supabase
          .from('profiles')
          .update({
            tier: 'pro',
            subscription_status: 'active',
            lemon_squeezy_subscription_id: subscriptionId,
            updated_at: new Date().toISOString(),
          })
          .eq('email', customerEmail);
      }
      break;
    }

    case 'subscription_cancelled':
    case 'subscription_expired': {
      await supabase
        .from('profiles')
        .update({
          tier: 'free',
          subscription_status: eventName === 'subscription_cancelled' ? 'cancelled' : 'expired',
          updated_at: new Date().toISOString(),
        })
        .eq('email', customerEmail);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
