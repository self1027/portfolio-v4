/** Client for the public VLibras services (github.com/spbgovbr-vlibras/vlibras-web-browsers). No backend of our own. */
export const PLAYER_ORIGIN = 'https://vlibras.gov.br';
export const PLAYER_URL = PLAYER_ORIGIN + '/app/unity/index.html';
const TRANSLATE_URL = 'https://traducao2.vlibras.gov.br/translate';
const DICTIONARY_URL = 'https://dicionario2.vlibras.gov.br/2018.3.1/WEBGL/';

/** One sentence per item, always closed: without final punctuation the translator damages the last words. */
export const sentences = (text: string) => text.trim().split(/(?<=[.!?…])\s+/)
  .filter(part => /[\p{L}\p{N}]/u.test(part))
  .map(part => /[.!?…]$/.test(part) ? part : part.replace(/[,;:\s-]+$/, '') + '.');

export const readTranslation = (body: string) => {
  try { return String(JSON.parse(body).traducao ?? body).trim(); } catch { return body.trim(); }
};

/** Glosses to show: punctuation marks still go to the player, but are not signs to read. */
export const readGlosses = (gloss: string) => gloss.split(/\s+/).map((word, index) => ({ word: word.replace(/&.*$/, '').replaceAll('_', ' '), index })).filter(({ word }) => word && !/^\[.*\]$/.test(word));

export async function translate(text: string, signal: AbortSignal) {
  const response = await fetch(TRANSLATE_URL, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  });
  const gloss = response.ok ? readTranslation(await response.text()) : '';
  if (!gloss) throw new Error('VLibras translation failed: ' + response.status);
  return gloss;
}

const send = (frame: HTMLIFrameElement, method: string, params?: string | number) =>
  frame.contentWindow?.postMessage({ type: 'unity', object: 'PlayerManager', method, params }, PLAYER_ORIGIN);

/** Calls back for each message this player posts, and returns the way to stop listening. */
export function listen(frame: HTMLIFrameElement, onEvent: (name: string, data: unknown) => void) {
  const handle = (event: MessageEvent) => {
    if (event.source === frame.contentWindow && event.origin === PLAYER_ORIGIN && event.data?.type === 'unity_event') onEvent(event.data.event, event.data.data);
  };
  addEventListener('message', handle);
  return () => removeEventListener('message', handle);
}

export function prepare(frame: HTMLIFrameElement) {
  send(frame, 'setBaseUrl', DICTIONARY_URL);
  send(frame, 'setSubtitlesState', 0);
}

export const stop = (frame: HTMLIFrameElement) => send(frame, 'stopAll');

/** Plays the glosses and resolves when the avatar finishes. `onCount` receives how many signs are done. */
export function play(frame: HTMLIFrameElement, gloss: string, onCount: (done: number) => void, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    let started = false, timer = 0;
    const end = (error?: Error) => { clearTimeout(timer); mute(); signal.removeEventListener('abort', cancel); if (error) reject(error); else resolve(); };
    const cancel = () => end(new Error('cancelled'));
    const wait = () => { clearTimeout(timer); timer = window.setTimeout(() => end(new Error('VLibras player stopped answering')), 30000); };
    const mute = listen(frame, (name, data) => {
      wait();
      if (name === 'counter_gloss') onCount(Number((data as [number])[0]));
      if (name === 'on_playing_state_change') {
        if ((data as string[])[0] === 'True') started = true;
        else if (started) end();
      }
    });
    signal.addEventListener('abort', cancel);
    wait();
    send(frame, 'playNow', gloss);
  });
}
