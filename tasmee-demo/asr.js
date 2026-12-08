/* التسميع بالصوت — صفحة مستقلة صغيرة.
   مفيش أي حاجة من داتا التطبيق هنا: النص جوّاها في ayat.js، والموديل من Hugging Face،
   والـwasm من نفس المجلد (vendor/sherpaw). مفيش service worker خالص. */

const HF = 'https://huggingface.co/Abdou/quran-asr-small/resolve/main/';
const MODEL_URL = HF + 'model.int8.onnx';
const TOKENS_URL = HF + 'tokens.txt';
const MCACHE = 'tasmee-model-v1';
const SIZE_MB = 36.1;

let enginePromise = null;
let recorder = null;

const mb = (n) => (n / 1048576).toFixed(1);

async function modelReady() {
  try {
    const c = await caches.open(MCACHE);
    return !!(await c.match(MODEL_URL)) && !!(await c.match(TOKENS_URL));
  } catch (_) { return false; }
}

async function modelSize() {
  try {
    const c = await caches.open(MCACHE);
    const r = await c.match(MODEL_URL);
    if (!r) return 0;
    return (await r.blob()).size;
  } catch (_) { return 0; }
}

async function downloadModel(onProgress) {
  const c = await caches.open(MCACHE);
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error('تحميل الموديل رجع ' + res.status);
  const total = Number(res.headers.get('content-length') || 0);
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    if (onProgress) onProgress(got, total);
  }
  const blob = new Blob(chunks, { type: 'application/octet-stream' });
  await c.put(MODEL_URL, new Response(blob, { headers: { 'content-type': 'application/octet-stream' } }));
  const t = await fetch(TOKENS_URL);
  if (!t.ok) throw new Error('تحميل التوكنز رجع ' + t.status);
  await c.put(TOKENS_URL, new Response(await t.text(), { headers: { 'content-type': 'text/plain' } }));
  return blob.size;
}

async function engine() {
  if (enginePromise) return enginePromise;
  enginePromise = (async () => {
    const VENDOR = 'https://cdn.jsdelivr.net/gh/Anasryan/quran-app@preview/tasmee-demo/vendor/sherpaw/';
    const { initASRModule, OfflineRecognizer } = await import(VENDOR + 'index.js');
    const { loadVirtualData } = await import(VENDOR + 'preloader.js');
    const c = await caches.open(MCACHE);
    const mres = await c.match(MODEL_URL);
    const tres = await c.match(TOKENS_URL);
    if (!mres || !tres) throw new Error('الموديل مش منزّل');
    const buf = await mres.arrayBuffer();
    const tokens = await tres.text();
    const asr = await initASRModule();
    loadVirtualData({ module: asr, virtualData: { 'model.int8.onnx': buf, 'tokens.txt': tokens } });
    return new OfflineRecognizer({
      featConfig: { sampleRate: 16000, featureDim: 80 },
      modelConfig: { zipformerCtc: { model: 'model.int8.onnx' }, tokens: 'tokens.txt', numThreads: 1, provider: 'cpu', debug: 0 },
      decodingMethod: 'greedy_search'
    }, asr);
  })();
  try { return await enginePromise; } catch (e) { enginePromise = null; throw e; }
}

async function transcribe(samples, sr) {
  const r = await engine();
  const st = r.createStream();
  st.acceptWaveform(sr, samples);
  r.decode(st);
  const res = r.getResult(st);
  return String((res && res.text) || '');
}

async function startRecording(onTick) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false }
  });
  const ctx = new AudioContext({ sampleRate: 16000 });
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const chunks = [];
  let frames = 0;
  proc.onaudioprocess = (e) => {
    const d = e.inputBuffer.getChannelData(0);
    chunks.push(new Float32Array(d));
    frames += d.length;
    if (onTick) onTick(frames / ctx.sampleRate);
  };
  src.connect(proc);
  proc.connect(ctx.destination);
  return {
    sampleRate: ctx.sampleRate,
    stop: async () => {
      try { proc.disconnect(); src.disconnect(); } catch (_) {}
      stream.getTracks().forEach((t) => t.stop());
      const sr = ctx.sampleRate;
      try { await ctx.close(); } catch (_) {}
      let n = 0;
      chunks.forEach((c) => { n += c.length; });
      const all = new Float32Array(n);
      let o = 0;
      chunks.forEach((c) => { all.set(c, o); o += c.length; });
      return { samples: all, sampleRate: sr };
    }
  };
}

function resample(samples, from, to) {
  if (from === to) return samples;
  if (from % to === 0) {
    const k = from / to;
    const n = Math.floor(samples.length / k);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < k; j++) s += samples[i * k + j];
      out[i] = s / k;
    }
    return out;
  }
  const ratio = to / from;
  const n = Math.floor(samples.length * ratio);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i / ratio;
    const i0 = Math.floor(x);
    const i1 = Math.min(i0 + 1, samples.length - 1);
    const f = x - i0;
    out[i] = samples[i0] * (1 - f) + samples[i1] * f;
  }
  return out;
}

/* ---------- المقارنة ---------- */
const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6\u08F0-\u08FF]/g;
function normWord(w) {
  return w.replace(MARKS, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0626/g, '\u064A')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0629/g, '\u0647')
    .replace(/[^\u0621-\u064A]/g, '');
}

function lcsMatch(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const matched = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { matched.push(i); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return matched;
}

/* بيقارن اللي اتسمع بكلمات الآية، وبيرجّع خريطة الكلمات الغلط */
function compare(expectedWords, heardText) {
  const expected = expectedWords.map(normWord);
  const got = String(heardText || '').split(/\s+/).map(normWord).filter(Boolean);
  const matched = new Set(lcsMatch(expected, got));
  const lastMatched = matched.size ? Math.max(...matched) : -1;
  const wrong = [];      // اتسمعت غلط
  const remaining = [];  // لسه ما اتقرأتش (بعد آخر كلمة اتطابقت)
  expectedWords.forEach((w, i) => {
    if (matched.has(i)) return;
    if (i > lastMatched) remaining.push(i);
    else wrong.push(i);
  });
  return { matched: matched.size, total: expectedWords.length, wrong, remaining, heard: got.length };
}

window.Tasmee = {
  modelReady, modelSize, downloadModel, engine, transcribe,
  startRecording, resample, compare, normWord, SIZE_MB,
  get recording() { return !!recorder; },
  setRecorder(r) { recorder = r; }
};
