"use strict";

/**
 * gtx-translate — client for Google Translate's free web endpoint.
 *
 * The web app at translate.google.com calls:
 *
 *   https://translate.googleapis.com/translate_a/single?client=gtx
 *     &sl=<src>&tl=<dest>&dt=t&dj=1&q=<text>
 *
 * `client=gtx` requires no API key and no token (`tk`). `dj=1` returns a clean
 * JSON object instead of the nested positional array.
 *
 * `dt` flags used:
 *   t   translated sentences
 *   bd  dictionary entries (part of speech, terms, frequencies)
 *   rm  romanization of the source
 *   at  alternative translations
 *   ss  synonym sets
 *   md  spelling-correction metadata
 *   qca quality-control annotations (this is what actually populates `spell`)
 *   ld  detected-language block
 *
 * Verified limits:
 *   - GET works up to ~16,300 chars (URL ceiling)
 *   - POST (form body) works past 30,000 chars
 */

const languages = require("./languages.js");

const BASE = "https://translate.googleapis.com";
const TTS = "https://translate.google.com/translate_tts";

const DEFAULT_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
  "AppleWebKit/537.36 (KHTML, like Gecko) " +
  "Chrome/122.0.0.0 Safari/537.36";

// GET ceiling observed live; longer inputs go over POST.
const GET_MAX_CHARS = 16000;
// The web UI caps a request at 5000. Chunk there so a failure costs one chunk.
const CHUNK_CHARS = 4800;

class TranslationError extends Error {
  constructor(message, { status = null, body = "", code = null } = {}) {
    super(message);
    this.name = "TranslationError";
    this.status = status;
    this.body = body;
    if (code !== null) this.code = code;
  }
}

class Client {
  /**
   * @param {object} [opts]
   * @param {number} [opts.timeout=20000]  request timeout, ms
   * @param {string} [opts.userAgent]      override the default UA
   * @param {string} [opts.host]           override the API host
   * @param {typeof fetch} [opts.fetch]    inject a fetch implementation
   */
  constructor(opts = {}) {
    this.timeout = opts.timeout ?? 20000;
    this.host = (opts.host ?? BASE).replace(/\/+$/, "");
    this.single = this.host + "/translate_a/single";
    this.langList = this.host + "/translate_a/l";
    this.fetch = opts.fetch ?? globalThis.fetch;
    if (typeof this.fetch !== "function") {
      throw new Error("gtx-translate needs fetch (Node 18+, Bun, Deno, or pass opts.fetch)");
    }
    this.headers = {
      "User-Agent": opts.userAgent ?? DEFAULT_UA,
      Accept: "application/json,text/plain,*/*",
      "Accept-Language": "en-US,en;q=0.9",
      Referer: "https://translate.google.com/",
    };
  }

  // -- core ------------------------------------------------------------

  async _request(url, init) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);
    try {
      const res = await this.fetch(url, { ...init, signal: controller.signal });
      const body = await res.text();
      if (!res.ok) {
        throw new TranslationError(`HTTP ${res.status} from ${url.split("?")[0]}`, {
          status: res.status,
          body,
          code: "BAD_REQUEST",
        });
      }
      return body;
    } catch (err) {
      if (err instanceof TranslationError) throw err;
      if (err.name === "AbortError") {
        throw new TranslationError(`request timed out after ${this.timeout}ms`, {
          code: "BAD_NETWORK",
        });
      }
      throw new TranslationError(`network error: ${err.message}`, { code: "BAD_NETWORK" });
    } finally {
      clearTimeout(timer);
    }
  }

  async _query(text, src, dest, dts) {
    const params = new URLSearchParams();
    params.set("client", "gtx");
    params.set("sl", src);
    params.set("tl", dest);
    params.set("dj", "1");
    for (const dt of dts) params.append("dt", dt);
    params.set("q", text);

    const encoded = params.toString();
    let body;
    if (encoded.length <= GET_MAX_CHARS) {
      body = await this._request(`${this.single}?${encoded}`, { headers: this.headers });
    } else {
      body = await this._request(this.single, {
        method: "POST",
        headers: {
          ...this.headers,
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: encoded,
      });
    }
    try {
      return JSON.parse(body);
    } catch {
      throw new TranslationError("response was not JSON", { body: body.slice(0, 500) });
    }
  }

  /**
   * Translate text.
   *
   * @param {string} text
   * @param {object} [opts]
   * @param {string} [opts.from="auto"]          source language (code or name)
   * @param {string} [opts.to="en"]              target language (code or name)
   * @param {boolean} [opts.dictionary=false]    include `dt=bd` entries
   * @param {boolean} [opts.transliterate=false] include `dt=rm` romanization
   * @param {boolean} [opts.alternatives=false]  include `dt=at` alternatives
   * @param {boolean} [opts.synonyms=false]      include `dt=ss` synsets
   * @param {boolean} [opts.spell=true]          include `dt=md` spelling block
   * @param {boolean} [opts.detect=true]         include `dt=ld` detection block
   * @param {boolean} [opts.raw=false]           attach the raw response
   * @returns {Promise<TranslateResult>}
   */
  async translate(text, opts = {}) {
    const to = languages.getCode(opts.to ?? opts.dest ?? "en");
    const from = languages.getCode(opts.from ?? opts.src ?? "auto");
    if (!languages.isSupported(to)) {
      throw new TranslationError(`The language '${to}' is not supported`, { code: 400 });
    }
    if (!languages.isSupported(from)) {
      throw new TranslationError(`The language '${from}' is not supported`, { code: 400 });
    }
    if (!text) return new TranslateResult({ text: "", src: from, dest: to, to });

    if (text.length <= GET_MAX_CHARS) {
      return this._translateOnce(text, to, from, opts);
    }

    const parts = [];
    let detected = from;
    for (const chunk of chunkText(text, CHUNK_CHARS)) {
      const r = await this._translateOnce(chunk, to, detected === "auto" ? "auto" : detected, {});
      if (detected === "auto") detected = r.src;
      parts.push(r);
    }
    return new TranslateResult({
      text: parts.map((p) => p.text).join(""),
      src: detected === "auto" ? parts[0]?.src ?? from : detected,
      dest: to,
      to,
      sentences: parts.flatMap((p) => p.sentences),
    });
  }

  async _translateOnce(text, dest, src, opts) {
    const dts = ["t"];
    if (opts.dictionary) dts.push("bd");
    if (opts.transliterate) dts.push("rm");
    if (opts.alternatives) dts.push("at");
    if (opts.synonyms) dts.push("ss");
    if (opts.spell !== false) dts.push("md", "qca");
    if (opts.detect !== false) dts.push("ld");

    const raw = await this._query(text, src, dest, dts);
    const sentences = raw.sentences ?? [];
    const spell = raw.spell ?? {};
    const ld = raw.ld_result ?? {};
    const detected = raw.src ?? src;

    return new TranslateResult({
      text: sentences.map((s) => s.trans ?? "").join(""),
      src: detected,
      dest,
      to: dest,
      confidence: raw.confidence ?? 0,
      sentences: sentences.map((s) => ({
        orig: s.orig ?? "",
        trans: s.trans ?? "",
        translit: s.src_translit ?? "",
        backend: s.backend ?? null,
        model: pickModel(s),
      })),
      translit: sentences.map((s) => s.src_translit ?? "").join(""),
      dict: (raw.dict ?? []).map(normalizeDict),
      alternatives: normalizeAlternatives(raw.alternative_translations),
      synonyms: normalizeSynsets(raw.synsets),
      spell: normalizeSpell(spell),
      detected: {
        language: detected,
        didYouMean: Boolean(ld.srclangs && ld.srclangs[0] && ld.srclangs[0] !== detected),
        suggested: ld.srclangs?.[0] ?? "",
        confidence: ld.srclangs_confidences?.[0] ?? raw.confidence ?? 0,
        languages: ld.srclangs ?? [],
        confidences: ld.srclangs_confidences ?? [],
      },
      raw: opts.raw ? raw : null,
    });
  }

  /**
   * Detect the source language.
   *
   * @param {string} text
   * @returns {Promise<DetectResult>}
   */
  async detect(text) {
    const raw = await this._query(text, "auto", "en", ["t", "ld", "md", "qca"]);
    const ld = raw.ld_result ?? {};
    const langs = ld.srclangs ?? [];
    const confs = ld.srclangs_confidences ?? [];
    return new DetectResult({
      language: raw.src ?? langs[0] ?? "",
      confidence: confs[0] ?? raw.confidence ?? 0,
      languages: langs,
      confidences: confs,
      spell: normalizeSpell(raw.spell ?? {}),
    });
  }

  /**
   * Supported languages, either the embedded table or the live listing.
   *
   * @param {object} [opts]
   * @param {boolean} [opts.live=false]  fetch from /translate_a/l
   * @param {string} [opts.hl="en"]      locale for live names
   * @returns {Promise<Array<{ code: string, name: string }>>}
   */
  async languages(opts = {}) {
    if (!opts.live) return languages.list();
    const params = new URLSearchParams({
      client: "gtx",
      hl: opts.hl ?? "en",
      alpha: "true",
    });
    const body = await this._request(`${this.langList}?${params}`, { headers: this.headers });
    const raw = JSON.parse(body);
    return Object.entries(raw.sl ?? {}).map(([code, name]) => ({ code, name }));
  }

  /**
   * Synthesize speech. Returns MP3 bytes.
   *
   * @param {string} text
   * @param {object} [opts]
   * @param {string} [opts.lang="en"]  language code or name
   * @param {boolean} [opts.slow=false]
   * @returns {Promise<Uint8Array>}
   */
  async tts(text, opts = {}) {
    const lang = languages.getCode(opts.lang ?? "en");
    if (!languages.isSupported(lang)) {
      throw new TranslationError(`The language '${lang}' is not supported`, { code: 400 });
    }
    const params = new URLSearchParams({
      ie: "UTF-8",
      client: "gtx",
      tl: lang,
      q: text,
    });
    if (opts.slow) params.set("ttsspeed", "0.24");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);
    try {
      const res = await this.fetch(`${TTS}?${params}`, {
        headers: { ...this.headers, Accept: "audio/mpeg" },
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new TranslationError(`tts HTTP ${res.status}`, {
          status: res.status,
          code: "BAD_REQUEST",
        });
      }
      return new Uint8Array(await res.arrayBuffer());
    } catch (err) {
      if (err instanceof TranslationError) throw err;
      if (err.name === "AbortError") {
        throw new TranslationError(`request timed out after ${this.timeout}ms`, {
          code: "BAD_NETWORK",
        });
      }
      throw new TranslationError(`network error: ${err.message}`, { code: "BAD_NETWORK" });
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Translate several independent strings.
   *
   * @param {string[]} texts
   * @param {object} [opts]
   * @returns {Promise<string[]>}
   */
  async translateBatch(texts, opts = {}) {
    const out = [];
    for (const t of texts) out.push((await this.translate(t, opts)).text);
    return out;
  }
}

class TranslateResult {
  constructor({
    text,
    src,
    dest,
    to,
    confidence = 0,
    sentences = [],
    translit = "",
    dict = [],
    alternatives = [],
    synonyms = [],
    spell = null,
    detected = null,
    raw = null,
  }) {
    this.text = text;
    this.src = src;
    this.dest = dest;
    this.confidence = confidence;
    this.sentences = sentences;
    this.translit = translit;
    this.dict = dict;
    this.alternatives = alternatives;
    this.synonyms = synonyms;
    this.spell = spell;
    this.detected = detected;
    this.raw = raw;

    // matheuss/google-translate-api compatible shape.
    this.from = {
      language: {
        didYouMean: Boolean(detected?.didYouMean),
        iso: detected?.didYouMean ? detected.suggested : src,
      },
      text: {
        autoCorrected: Boolean(spell?.autoCorrected),
        value: spell?.value ?? "",
        didYouMean: Boolean(spell?.didYouMean),
      },
    };
    this.to = to;
  }

  toString() {
    return this.text;
  }
}

class DetectResult {
  constructor({ language, confidence, languages = [], confidences = [], spell = null }) {
    this.language = language;
    this.confidence = confidence;
    this.languages = languages;
    this.confidences = confidences;
    this.spell = spell;
  }
  toString() {
    return this.language;
  }
}

function pickModel(sentence) {
  const dbg = sentence.translation_engine_debug_info;
  if (!Array.isArray(dbg)) return "";
  for (const d of dbg) {
    const m = d?.model_tracking?.launch_doc;
    if (m) return m;
  }
  return "";
}

/**
 * Normalize the `spell` block from `dt=md`.
 *
 * Live shape:
 *   { spell_html_res: "I <b><i>have</i></b> a ...", spell_res: "I have a ...",
 *     correction_type: [1], confident: true }
 *
 * `correction_type` values seen: 1 = corrected in place, 2 = suggestion only.
 * Missing/empty object means no correction.
 */
function normalizeSpell(spell) {
  const html = spell?.spell_html_res;
  const corrected = spell?.spell_res;
  if (!html && !corrected) {
    return { autoCorrected: false, value: "", didYouMean: false, confident: false, corrected: "" };
  }
  const types = spell?.correction_type ?? [];
  const applied = types.includes(1);
  const suggested = types.includes(2) && !applied;

  let value = html ?? corrected ?? "";
  if (html) {
    value = html.replace(/<b><i>/g, "[").replace(/<\/i><\/b>/g, "]");
  }

  return {
    autoCorrected: applied,
    value,
    didYouMean: suggested,
    confident: Boolean(spell?.confident),
    corrected: corrected ?? "",
  };
}

function normalizeDict(block) {
  // dj=1 returns {pos, terms, entry[]}
  if (block && !Array.isArray(block)) {
    return {
      pos: block.pos ?? "",
      terms: block.terms ?? [],
      entries: (block.entry ?? []).map((e) => ({
        term: e.word ?? "",
        reverse: e.reverse_translation ?? [],
        frequency: e.score ?? null,
        gender: e.previous_word ?? null,
      })),
    };
  }
  // positional: [pos, [terms], [[term,[rev],null,freq,gender], ...]]
  const pos = block?.[0] ?? "";
  const terms = block?.[1] ?? [];
  const entries = (block?.[2] ?? []).map((row) => ({
    term: row?.[0] ?? "",
    reverse: row?.[1] ?? [],
    frequency: row?.[3] ?? null,
    gender: row?.[4] ?? null,
  }));
  return { pos, terms, entries };
}

function normalizeAlternatives(blocks) {
  const out = [];
  if (!Array.isArray(blocks)) return out;
  for (const block of blocks) {
    for (const alt of block?.alternative ?? []) {
      const w = typeof alt === "string" ? alt : alt?.word_postproc;
      if (w) out.push(w);
    }
  }
  return out;
}

function normalizeSynsets(blocks) {
  const out = [];
  if (!Array.isArray(blocks)) return out;
  for (const block of blocks) {
    const entries = block?.entry ?? [];
    const terms = [];
    for (const e of entries) {
      for (const s of e?.synonym ?? []) terms.push(s);
    }
    out.push({ pos: block?.pos ?? "", terms });
  }
  return out;
}

function chunkText(text, limit) {
  if (text.length <= limit) return [text];
  const chunks = [];
  let buf = "";
  for (const para of text.split(/\n{2,}/)) {
    if (para.length > limit) {
      for (let i = 0; i < para.length; i += limit) chunks.push(para.slice(i, i + limit));
      continue;
    }
    if (buf.length + para.length + 2 > limit) {
      if (buf) chunks.push(buf);
      buf = para;
    } else {
      buf = buf ? `${buf}\n\n${para}` : para;
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

// -- module-level convenience ------------------------------------------

let _default = null;
function _client() {
  if (!_default) _default = new Client();
  return _default;
}

function translate(text, opts) {
  return _client().translate(text, opts);
}
function detect(text) {
  return _client().detect(text);
}
function listLanguages(opts) {
  return _client().languages(opts);
}
function tts(text, opts) {
  return _client().tts(text, opts);
}

module.exports = {
  Client,
  TranslateResult,
  DetectResult,
  TranslationError,
  translate,
  detect,
  listLanguages,
  tts,
  // Language table, matching matheuss/google-translate-api:
  //   translate.languages.getCode("Japanese") // "ja"
  // The async endpoint listing lives on `listLanguages({ live: true })`.
  languages,
};

module.exports.translate.languages = languages;
