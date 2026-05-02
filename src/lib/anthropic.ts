import Anthropic from '@anthropic-ai/sdk';
import { MODEL_FREE, MODEL_PRO, MAX_TOKENS, API_TIMEOUT_MS } from '@/lib/constants';
import type { UserTier } from '@/types';

/**
 * Singleton Anthropic client — initialised once per server process.
 * The API key is read from the environment at module load time.
 */
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  timeout: API_TIMEOUT_MS,
});

/**
 * Returns the appropriate Claude model string based on the user's tier.
 * @param tier - 'free' uses haiku, 'pro' uses sonnet
 */
export function getModel(tier: UserTier): string {
  return tier === 'pro' ? MODEL_PRO : MODEL_FREE;
}

/**
 * Creates a streaming Claude message and returns the raw stream.
 * Caller is responsible for piping the stream to the HTTP response.
 *
 * @param systemPrompt - The system instructions for Claude
 * @param userContent  - The user message content
 * @param tier         - User tier to select the model
 * @returns Anthropic streaming message object
 */
export async function streamClaude(
  systemPrompt: string,
  userContent: string,
  tier: UserTier = 'free',
) {
  const stream = await anthropic.messages.stream({
    model: getModel(tier),
    max_tokens: MAX_TOKENS,
    system: systemPrompt,
    messages: [{ role: 'user', content: userContent }],
  });

  return stream;
}

/**
 * Creates a non-streaming Claude message and returns the full text.
 * Used for structured outputs (e.g. JSON from interview prep).
 *
 * @param systemPrompt - The system instructions for Claude
 * @param userContent  - The user message content
 * @param tier         - User tier to select the model
 * @returns The text content of Claude's first response block
 */
export async function callClaude(
  systemPrompt: string,
  userContent: string,
  tier: UserTier = 'free',
): Promise<string> {
  const message = await anthropic.messages.create({
    model: getModel(tier),
    max_tokens: MAX_TOKENS,
    system: systemPrompt,
    messages: [{ role: 'user', content: userContent }],
  });

  const block = message.content[0];
  if (!block || block.type !== 'text') {
    throw new Error('Unexpected response format from Claude API');
  }

  return block.text;
}

/**
 * Converts an Anthropic message stream into a Web API ReadableStream<Uint8Array>
 * suitable for returning from a Next.js Route Handler.
 *
 * @param systemPrompt - System instructions
 * @param userContent  - User message
 * @param tier         - User tier
 * @returns Web ReadableStream of UTF-8 encoded text chunks
 */
export async function createClaudeStream(
  systemPrompt: string,
  userContent: string,
  tier: UserTier = 'free',
): Promise<ReadableStream<Uint8Array>> {
  const stream = await streamClaude(systemPrompt, userContent, tier);
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(chunk.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}
