import crypto from 'node:crypto';
import WebSocket from 'ws';

const BASE_URL = 'speech.platform.bing.com/consumer/speech/synthesize/readaloud';
const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const WSS_URL = `wss://${BASE_URL}/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}`;
const VOICE_LIST_URL = `https://${BASE_URL}/voices/list?trustedclienttoken=${TRUSTED_CLIENT_TOKEN}`;
const CHROMIUM_FULL_VERSION = '143.0.3650.75';
const CHROMIUM_MAJOR_VERSION = '143';
const SEC_MS_GEC_VERSION = `2-${CHROMIUM_FULL_VERSION}`;
const WIN_EPOCH = 11644473600;
const S_TO_NS = 1e9;

const SHA256_INITIAL = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];

const SHA256_STATE = [
  0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a,
  0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2,
];

const SHA256_SCHEDULE = [
  0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba,
  0xa622ee8c, 0xd1dd9491, 0xc0dd25a0, 0xf9e70ab6,
  0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33,
  0xd258b060, 0x72766564,
];

const SHA256_ROUND_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

const SHA256_ADJUSTMENT = 0xc9dc06a7;
const SHA256_BLOCK_CONSTANTS = [
  ...SHA256_ROUND_CONSTANTS.slice(0, 14),
  SHA256_ADJUSTMENT,
  ...SHA256_ROUND_CONSTANTS.slice(15),
];
const SHA256_SIGMA0_ADJUSTMENT = 0x059c0b80;
const SHA256_SIGMA1_ADJUSTMENT = 0x000b92c0;

const CS64_COEFFICIENTS: ReadonlyArray<readonly [number, number]> = [
  [0xe82e91b1, 0xb32700d0],
  [0x44de24c6, 0x88dff51d],
  [0x3beb65bc, 0x29514038],
  [0xc89c5933, 0xb328cbdf],
  [0x8d1ec211, 0xd405b4d5],
  [0x314ef5d5, 0x26e55f3c],
  [0xe92491b1, 0x607801c6],
  [0xf0a5b9d5, 0x82b2c1fb],
  [0x06064cf3, 0xfa51a3da],
  [0xda79fa60, 0x207cc464],
  [0xbed20560, 0x3c3c74f3],
  [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1],
  [0xcb49e3c6, 0xc5626167],
];

const CS64_FACTOR = 0x82893933;
const CS64_ADJUSTMENT0 = 0xf2f90b1a;
const CS64_ADJUSTMENT1 = 0x0b1a0000;

function rotr32(v: number, n: number): number {
  return ((v >>> n) | (v << (32 - n))) >>> 0;
}

function rol16(v: number): number {
  return (((v << 16) | (v >>> 16)) >>> 0);
}

function sigma0(v: number): number {
  return (rotr32(v, 7) ^ rotr32(v, 18) ^ (v >>> 3)) >>> 0;
}

function sigma1(v: number): number {
  return (rotr32(v, 17) ^ rotr32(v, 19) ^ (v >>> 10)) >>> 0;
}

function expandSha256Schedule(words: number[], firstWord = 16): void {
  for (let i = firstWord; i < 64; i++) {
    const s1 = sigma1(words[i - 2]);
    const s0 = sigma0(words[i - 15]);
    words[i] = (s1 + words[i - 7] + s0 + words[i - 16]) >>> 0;
  }
}

function sha256Rounds(state: number[], words: number[], firstRound = 0): number[] {
  let [a, b, c, d, e, f, g, h] = state;
  const constants = firstRound === 14 ? SHA256_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  for (let i = firstRound; i < 64; i++) {
    const S1 = (rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25)) >>> 0;
    const ch = ((e & f) ^ ((~e) & g)) >>> 0;
    const temp1 = (h + S1 + ch + constants[i] + words[i]) >>> 0;
    const S0 = (rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22)) >>> 0;
    const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
    const temp2 = (S0 + maj) >>> 0;
    h = g;
    g = f;
    f = e;
    e = (d + temp1) >>> 0;
    d = c;
    c = b;
    b = a;
    a = (temp1 + temp2) >>> 0;
  }
  return [a, b, c, d, e, f, g, h];
}

function sha256Init(prefix7: Buffer): number[] {
  const words = new Array<number>(64).fill(0);
  words[14] = (prefix7[0] << 16) | (prefix7[1] << 8) | prefix7[2];
  words[15] = prefix7.readUInt32BE(3);
  for (let i = 16; i < 30; i++) {
    let value = SHA256_SCHEDULE[i - 16];
    if (i - 2 >= 14) {
      const s1 = sigma1(words[i - 2]);
      value = (value + (i === 16 ? (s1 ^ SHA256_SIGMA1_ADJUSTMENT) >>> 0 : s1)) >>> 0;
    }
    if (i - 7 >= 14) {
      value = (value + words[i - 7]) >>> 0;
    }
    if (i - 15 >= 14) {
      const s0 = sigma0(words[i - 15]);
      value = (value + (i === 29 ? (s0 ^ SHA256_SIGMA0_ADJUSTMENT) >>> 0 : s0)) >>> 0;
    }
    words[i] = value >>> 0;
  }
  words[30] =
    (sigma1(words[28]) +
      words[23] +
      sigma0(words[15]) +
      words[14] +
      SHA256_ADJUSTMENT -
      SHA256_ROUND_CONSTANTS[14]) >>>
    0;
  expandSha256Schedule(words, 31);
  const working = sha256Rounds(SHA256_STATE, words, 14);
  return SHA256_INITIAL.map((x, idx) => (x + working[idx]) >>> 0);
}

function tokenSha256Digest(data: Buffer): Buffer {
  if (data.length < 7) throw new Error('Token salt must contain at least 7 bytes');
  const totalLen = 57 + data.length;
  const rem = data.subarray(7);
  const zeroPadLen = ((55 - totalLen) % 64 + 64) % 64;
  const padded = Buffer.alloc(rem.length + 1 + zeroPadLen + 8);
  rem.copy(padded, 0);
  padded[rem.length] = 0x80;
  padded.writeBigUInt64BE(BigInt(totalLen) * 8n, padded.length - 8);

  let state = sha256Init(data.subarray(0, 7));
  for (let off = 0; off < padded.length; off += 64) {
    const words = new Array<number>(64).fill(0);
    for (let j = 0; j < 16; j++) {
      words[j] = padded.readUInt32BE(off + j * 4);
    }
    expandSha256Schedule(words);
    const working = sha256Rounds(state, words);
    state = state.map((x, idx) => (x + working[idx]) >>> 0);
  }
  const out = Buffer.alloc(32);
  for (let i = 0; i < 8; i++) out.writeUInt32BE(state[i], i * 4);
  return out;
}

function wordsLe4Even(data: Buffer): number[] {
  const padLen = (4 - (data.length % 4)) % 4;
  const padded = padLen ? Buffer.concat([data, Buffer.alloc(padLen)]) : data;
  const words: number[] = [];
  for (let i = 0; i < padded.length; i += 4) {
    words.push(padded.readUInt32LE(i));
  }
  if (words.length % 2 === 1) words.push(0);
  return words;
}

function cs64Digest(data: Buffer, digest: Buffer): [number, number] {
  const keyA = (digest.readUInt32LE(0) | 1) >>> 0;
  const keyB = (digest.readUInt32LE(4) | 1) >>> 0;
  const factorA = Math.imul(keyA, CS64_FACTOR) >>> 0;
  const factorB = Math.imul(keyB, CS64_FACTOR) >>> 0;

  const terms: number[] = CS64_COEFFICIENTS.map(([coeff], idx) =>
    Math.imul(coeff, idx % 2 === 0 ? factorA : factorB) >>> 0
  );
  const offsets: number[] = CS64_COEFFICIENTS.map(([, offset]) => offset >>> 0);

  const prefixed = Buffer.concat([Buffer.from([0]), data]);
  const words = wordsLe4Even(prefixed);
  for (let idx = 0; idx < words.length; idx++) {
    const word = words[idx];
    let term = Math.imul(word, idx % 2 === 0 ? keyA : keyB) >>> 0;
    let offset = Math.imul(rol16(word), idx % 2 === 0 ? 0xef0569fb : 0xc31713db) >>> 0;
    if (idx === 0) {
      term = (term + Math.imul(CS64_ADJUSTMENT0, factorA)) >>> 0;
      offset = (offset + CS64_ADJUSTMENT1) >>> 0;
    }
    terms.push(term);
    offsets.push(offset);
  }

  let swapAcc = 0;
  let swapLast = 0;
  let state = 0;
  let acc = 0;

  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i];
    const y = terms[i + 1];

    let t = rol16((offsets[i] + x) >>> 0);
    let q = Math.imul(t, 0x76f50f34) >>> 0;
    swapAcc = (swapAcc + ((Math.imul(rol16(q), 0xc3efea97) + q) >>> 0)) >>> 0;

    t = rol16((offsets[i + 1] + y) >>> 0);
    q = Math.imul(t, 0x1881ce3c) >>> 0;
    swapLast = (Math.imul(rol16(q), 0x35bd1ec9) + q) >>> 0;
    swapAcc = (swapAcc + swapLast) >>> 0;

    state = (Math.imul(state, keyA) + x) >>> 0;
    state = Math.imul(rol16(state), 0xcf98b111) >>> 0;
    state = Math.imul(rol16(state), 0x87085b9f) >>> 0;
    state = Math.imul(rol16(state), 0x12ceb96d) >>> 0;
    state = Math.imul(rol16(state), 0x257e1d83) >>> 0;
    acc = (acc + state) >>> 0;

    t = (Math.imul(state, keyB) + y) >>> 0;
    t = Math.imul(rol16(t), 0xa27416f5) >>> 0;
    t = Math.imul(rol16(t), 0xd38396ff) >>> 0;
    state = Math.imul(rol16(Math.imul(rol16(t), 0x7c932b89) >>> 0), 0xbfa49f69) >>> 0;
    acc = (acc + state) >>> 0;
  }

  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}

let clockSkewSeconds = 0;

export function generateSecMsGecV2(unixSeconds?: number): string {
  let ticks = unixSeconds ?? Date.now() / 1000 + clockSkewSeconds;
  ticks += WIN_EPOCH;
  ticks -= ticks % 300;
  ticks *= S_TO_NS / 100;
  const data = Buffer.from(`${Math.round(ticks)}${TRUSTED_CLIENT_TOKEN}`, 'ascii');
  const sha = tokenSha256Digest(data);
  const [w0, w1] = cs64Digest(data, sha);
  const cs64Buf = Buffer.alloc(8);
  cs64Buf.writeUInt32LE(w0, 0);
  cs64Buf.writeUInt32LE(w1, 4);
  return `${cs64Buf.toString('hex').toUpperCase()}-${sha.toString('hex').toUpperCase()}`;
}

function escapeXml(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toFullVoiceName(shortName: string): string {
  const m = /^([a-z]{2,})-([A-Z]{2,})-(.+Neural)$/.exec(shortName);
  if (!m) return shortName;
  const [, lang] = m;
  let [, , region, name] = m;
  if (name.includes('-')) {
    const parts = name.split('-');
    region += `-${parts[0]}`;
    name = parts[1];
  }
  return `Microsoft Server Speech Text to Speech Voice (${lang}-${region}, ${name})`;
}

export interface EdgeSynthesizeOptions {
  text: string;
  voice: string;
  rate: string;
  pitch: string;
  volume?: string;
  lang?: string;
  innerSsml?: string;
  timeoutMs?: number;
}

export interface EdgeSynthesizeResult {
  audioBuffer: Buffer;
  durationSeconds: number;
  voiceUsed: string;
}

async function syncServerClock(): Promise<void> {
  try {
    const res = await fetch(VOICE_LIST_URL, {
      method: 'HEAD',
      signal: AbortSignal.timeout(1500),
    });
    const dateStr = res.headers.get('date');
    if (dateStr) {
      const serverSec = new Date(dateStr).getTime() / 1000;
      if (Number.isFinite(serverSec)) {
        clockSkewSeconds = serverSec - Date.now() / 1000;
      }
    }
  } catch {
    // ignore clock sync failures cleanly
  }
}

function runEdgeWebSocket(opts: EdgeSynthesizeOptions): Promise<EdgeSynthesizeResult> {
  const timeoutMs = opts.timeoutMs ?? 4500;
  const connId = crypto.randomUUID().replace(/-/g, '');
  const muid = crypto.randomBytes(16).toString('hex').toUpperCase();
  const secMsGec = generateSecMsGecV2();
  const url = `${WSS_URL}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}&ConnectionId=${connId}`;

  return new Promise<EdgeSynthesizeResult>((resolve, reject) => {
    let settled = false;
    const audioChunks: Buffer[] = [];
    let lastEndTicks = 0;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          ws.terminate();
        } catch {
          // ignore
        }
        reject(new Error('Edge-TTS timeout'));
      }
    }, timeoutMs);

    const finishError = (err: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    };

    const ws = new WebSocket(url, {
      headers: {
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'User-Agent': `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0`,
        'Accept-Encoding': 'gzip, deflate, br, zstd',
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: `muid=${muid};`,
      },
    });

    ws.on('unexpected-response', (_req: unknown, res: { headers: Record<string, string | string[] | undefined>; statusCode?: number }) => {
      const dateStr = res.headers['date'];
      if (typeof dateStr === 'string') {
        const serverSec = new Date(dateStr).getTime() / 1000;
        if (Number.isFinite(serverSec)) {
          clockSkewSeconds = serverSec - Date.now() / 1000;
        }
      }
      finishError(new Error(`Edge-TTS HTTP ${res.statusCode ?? 403}`));
    });

    ws.on('error', (err: unknown) => {
      finishError(err instanceof Error ? err : new Error(String(err)));
    });

    ws.on('open', () => {
      const nowUtc = new Date((Date.now() / 1000 + clockSkewSeconds) * 1000)
        .toUTCString()
        .replace('GMT', 'GMT+0000 (Coordinated Universal Time)');

      ws.send(
        `X-Timestamp:${nowUtc}\r\n` +
          `Content-Type:application/json; charset=utf-8\r\n` +
          `Path:speech.config\r\n\r\n` +
          `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"true"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`
      );

      const xmlLang = opts.lang === 'ta' ? 'ta-IN' : 'en-US';
      const fullVoice = toFullVoiceName(opts.voice);
      const bodySsml =
        opts.innerSsml ??
        `<prosody pitch='${opts.pitch}' rate='${opts.rate}' volume='${opts.volume ?? '+0%'}'>${escapeXml(opts.text)}</prosody>`;
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'><voice name='${fullVoice}'>${bodySsml}</voice></speak>`;

      ws.send(
        `X-RequestId:${connId}\r\n` +
          `Content-Type:application/ssml+xml\r\n` +
          `X-Timestamp:${nowUtc}Z\r\n` +
          `Path:ssml\r\n\r\n` +
          ssml
      );
    });

    ws.on('message', (raw: Buffer | string, isBinary: boolean) => {
      if (!isBinary) {
        const textMsg = raw.toString('utf8');
        const splitIdx = textMsg.indexOf('\r\n\r\n');
        const headerPart = splitIdx >= 0 ? textMsg.slice(0, splitIdx) : textMsg;
        const bodyPart = splitIdx >= 0 ? textMsg.slice(splitIdx + 4) : '';

        if (headerPart.includes('Path:audio.metadata')) {
          try {
            const parsed = JSON.parse(bodyPart) as {
              Metadata?: Array<{ Type?: string; Data?: { Offset?: number; Duration?: number } }>;
            };
            const item = parsed.Metadata?.find((m) => m.Type === 'WordBoundary');
            if (item?.Data) {
              const end = (item.Data.Offset ?? 0) + (item.Data.Duration ?? 0);
              if (end > lastEndTicks) lastEndTicks = end;
            }
          } catch {
            // ignore metadata parse error
          }
        } else if (headerPart.includes('Path:turn.end')) {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            try {
              ws.close();
            } catch {
              // ignore
            }
            const audioBuffer = Buffer.concat(audioChunks);
            if (!audioBuffer.length) {
              reject(new Error('No audio data received from Edge-TTS'));
              return;
            }
            // Fallback duration estimate from 48kbps CBR MP3 byte size if WordBoundary absent
            const durationFromWords = lastEndTicks > 0 ? lastEndTicks / 10_000_000 : 0;
            const durationFromBytes = audioBuffer.length / 6000;
            const durationSeconds = Number(
              Math.max(1.5, durationFromWords || durationFromBytes).toFixed(2)
            );
            resolve({
              audioBuffer,
              durationSeconds,
              voiceUsed: opts.voice,
            });
          }
        }
      } else if (Buffer.isBuffer(raw) && raw.length >= 2) {
        const headerLen = raw.readUInt16BE(0);
        if (headerLen + 2 <= raw.length) {
          const headerStr = raw.subarray(2, headerLen + 2).toString('utf8');
          const payload = raw.subarray(headerLen + 2);
          if (headerStr.includes('Path:audio') && headerStr.includes('Content-Type:audio/mpeg') && payload.length > 0) {
            audioChunks.push(payload);
          }
        }
      }
    });

    ws.on('close', () => {
      if (!settled) {
        if (audioChunks.length > 0) {
          settled = true;
          clearTimeout(timer);
          const audioBuffer = Buffer.concat(audioChunks);
          const durationFromWords = lastEndTicks > 0 ? lastEndTicks / 10_000_000 : 0;
          const durationFromBytes = audioBuffer.length / 6000;
          resolve({
            audioBuffer,
            durationSeconds: Number(Math.max(1.5, durationFromWords || durationFromBytes).toFixed(2)),
            voiceUsed: opts.voice,
          });
        } else {
          finishError(new Error('Edge-TTS closed without audio'));
        }
      }
    });
  });
}

export async function synthesizeEdgeTts(opts: EdgeSynthesizeOptions): Promise<EdgeSynthesizeResult> {
  try {
    return await runEdgeWebSocket(opts);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('403')) {
      await syncServerClock();
      return await runEdgeWebSocket(opts);
    }
    throw err;
  }
}
