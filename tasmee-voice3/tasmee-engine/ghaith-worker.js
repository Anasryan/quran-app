/* المحرك في worker: الصفحة ما بتتجمّدش حتى لو الجهاز أبطأ من الزمن الحقيقي.
   الرسائل: load / open / feed / end. الرد: loaded / state(flat) / failed. */
import { Tasmee } from './src/tasmee.js';

let t = null, c = null;

function flat() {
  const out = [];
  if (!c) return out;
  for (const a of c.ayahs) for (let i = 0; i < a.words.length; i++) out.push(a.number, i, a.words[i].status);
  return out;
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      t = await Tasmee.load({ wasm: data.files.wasm, wasmNoSimd: data.files.wasmNoSimd, model: data.files.model, spans: data.files.spans });
      self.postMessage({ type: 'loaded', version: t.version, kernels: t.kernels });
    } else if (data.type === 'open') {
      c = t.checker(data.sura, data.first, data.last);
      self.postMessage({ type: 'state', flat: flat(), seq: data.seq || 0 });
    } else if (data.type === 'feed') {
      c.feed(data.samples);
      self.postMessage({ type: 'state', flat: flat(), seq: data.seq || 0 });
    } else if (data.type === 'end') {
      c.end();
      self.postMessage({ type: 'state', flat: flat(), seq: data.seq || 0, ended: true });
    }
  } catch (e) {
    self.postMessage({ type: 'failed', message: String((e && e.message) || e) });
  }
};
