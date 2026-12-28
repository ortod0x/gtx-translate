"use strict";

const assert = require("node:assert");
const gt = require("../src/index.js");
const languages = require("../src/languages.js");

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

// -- language table -------------------------------------------------------

test("getCode: code passthrough", () => {
  assert.strictEqual(languages.getCode("ja"), "ja");
  assert.strictEqual(languages.getCode("zh-CN"), "zh-CN");
});

test("getCode: case-insensitive codes", () => {
  assert.strictEqual(languages.getCode("JA"), "ja");
  assert.strictEqual(languages.getCode("zh-cn"), "zh-CN");
  assert.strictEqual(languages.getCode("zh-tw"), "zh-TW");
});

test("getCode: names", () => {
  assert.strictEqual(languages.getCode("Japanese"), "ja");
  assert.strictEqual(languages.getCode("spanish"), "es");
  assert.strictEqual(languages.getCode("Chinese Simplified"), "zh-CN");
  assert.strictEqual(languages.getCode("Chinese Traditional"), "zh-TW");
});

test("getCode: aliases", () => {
  assert.strictEqual(languages.getCode("he"), "he");
  assert.strictEqual(languages.getCode("iw"), "iw");
  assert.strictEqual(languages.getCode("pt-br"), "pt");
  assert.strictEqual(languages.getCode("tagalog"), "tl");
});

test("isSupported", () => {
  assert.strictEqual(languages.isSupported("en"), true);
  assert.strictEqual(languages.isSupported("Japanese"), true);
  assert.strictEqual(languages.isSupported("xx"), false);
  assert.strictEqual(languages.isSupported("klingon"), false);
});

test("list: count and auto", () => {
  assert.strictEqual(languages.list().length, 251);
  assert.strictEqual(languages.list({ includeAuto: false }).length, 250);
  assert.ok(languages.list().some((l) => l.code === "zh-TW"));
});

test("module export: languages table", () => {
  assert.strictEqual(typeof gt.languages.getCode, "function");
  assert.strictEqual(typeof gt.translate.languages.getCode, "function");
});

// -- translate ------------------------------------------------------------

test("translate auto -> en", async () => {
  const r = await gt.translate("你好世界", { to: "en" });
  assert.match(r.text, /Hello World/i);
  assert.strictEqual(r.src, "zh-CN");
});

test("translate by language name", async () => {
  const r = await gt.translate("good morning", { from: "English", to: "Japanese" });
  assert.ok(r.text.length > 0);
  assert.notStrictEqual(r.text, "good morning");
});

test("compat shape: from.language.iso", async () => {
  const r = await gt.translate("Ik spreek Engels", { to: "en" });
  assert.strictEqual(r.text, "I speak English");
  assert.strictEqual(r.from.language.iso, "nl");
  assert.strictEqual(r.from.language.didYouMean, false);
});

test("compat shape: spell correction", async () => {
  const r = await gt.translate("I hav a grate day", { from: "en", to: "es" });
  assert.strictEqual(r.from.text.autoCorrected, true);
  assert.match(r.from.text.value, /\[have\]/);
  assert.match(r.from.text.value, /\[great\]/);
  assert.strictEqual(r.from.text.didYouMean, false);
  assert.strictEqual(r.spell.confident, true);
  assert.strictEqual(r.spell.corrected, "I have a great day");
});

test("spell: no correction baseline", async () => {
  const r = await gt.translate("I have a great day", { from: "en", to: "es" });
  assert.strictEqual(r.from.text.autoCorrected, false);
  assert.strictEqual(r.from.text.value, "");
});

test("dictionary entries", async () => {
  const r = await gt.translate("bank", { from: "en", to: "es", dictionary: true });
  assert.ok(r.dict.length >= 1);
  assert.ok(r.dict[0].terms.includes("banco"));
  assert.ok(r.dict[0].entries[0].reverse.includes("bank"));
});

test("transliteration", async () => {
  const r = await gt.translate("今日はいい天気です", { to: "en", transliterate: true });
  assert.ok(r.translit.length > 0);
});

test("alternatives + synonyms", async () => {
  const r = await gt.translate("bank", { from: "en", to: "es", alternatives: true, synonyms: true });
  assert.ok(r.alternatives.length > 0);
  assert.ok(r.synonyms.length > 0);
});

test("raw option", async () => {
  const r = await gt.translate("hello", { to: "es", raw: true });
  assert.ok(r.raw && Array.isArray(r.raw.sentences));
});

test("zh-TW serves traditional", async () => {
  const r = await gt.translate("software license agreement", { from: "en", to: "zh-TW" });
  assert.match(r.text, /軟體/);
});

test("zh-CN serves simplified", async () => {
  const r = await gt.translate("software license agreement", { from: "en", to: "zh-CN" });
  assert.match(r.text, /软件/);
});

test("detect", async () => {
  const d = await gt.detect("bonjour le monde");
  assert.strictEqual(d.language, "fr");
});

test("languages: embedded table", async () => {
  const langs = await gt.listLanguages();
  assert.strictEqual(langs.length, 251);
  assert.ok(langs.some((l) => l.code === "ja"));
});

test("languages: live listing", async () => {
  const langs = await gt.listLanguages({ live: true });
  assert.ok(langs.length > 200);
  assert.ok(langs.some((l) => l.code === "ja"));
});

test("long text chunking", async () => {
  const long = "The quick brown fox jumps over the lazy dog. ".repeat(400).trim();
  const r = await gt.translate(long, { to: "es" });
  assert.ok(r.text.length > 1000);
});

test("tts returns bytes", async () => {
  const audio = await gt.tts("hello", { lang: "en" });
  assert.ok(audio.length > 1000);
});

test("empty input", async () => {
  const r = await gt.translate("", { to: "en" });
  assert.strictEqual(r.text, "");
});

test("unsupported language rejects", async () => {
  await assert.rejects(
    () => gt.translate("x", { to: "klingon" }),
    (e) => e instanceof gt.TranslationError && e.code === 400
  );
});

test("unsupported tts language rejects", async () => {
  await assert.rejects(() => gt.tts("x", { lang: "klingon" }), gt.TranslationError);
});

(async () => {
  let pass = 0;
  let fail = 0;
  for (const { name, fn } of tests) {
    try {
      await fn();
      pass++;
      console.log(`ok   ${name}`);
    } catch (e) {
      fail++;
      console.log(`FAIL ${name}\n     ${e.message}`);
    }
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
