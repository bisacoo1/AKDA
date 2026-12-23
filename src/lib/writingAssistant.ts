import { ensureSupabaseSession } from './sync';

export type WritingAction = 'essay-maker' | 'enhance' | 'grammar' | 'translate';

type WritingRequest = {
  action: WritingAction;
  text: string;
  targetLanguage?: string;
};

type WritingResponse = {
  result: string;
};

export async function requestWritingHelp(request: WritingRequest): Promise<string> {
  const client = await ensureSupabaseSession();
  const { data, error } = await client.functions.invoke<WritingResponse>('akda-writing', {
    body: request,
  });

  if (error) {
    if (error.context instanceof Response) {
      let payload: unknown;
      try {
        payload = await error.context.clone().json();
      } catch {
        payload = null;
      }
      if (
        typeof payload === 'object'
        && payload !== null
        && 'error' in payload
        && typeof payload.error === 'string'
      ) {
        throw new Error(payload.error);
      }
    }
    throw new Error(error.message);
  }
  if (!data || typeof data.result !== 'string') {
    throw new Error('Gemini returned an empty response. Please try again.');
  }

  const result = data.result
    .replace(/\*/g, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .join('\n')
    .trim();

  if (!result) {
    throw new Error('Gemini returned an empty response. Please try again.');
  }

  return result;
}
