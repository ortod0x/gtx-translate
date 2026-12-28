#!/usr/bin/env node
"use strict";

/**
 * gtx-translate CLI
 *
 *   gtx-translate "hello world"                 # auto -> en
 *   gtx-translate -t ja "good morning"          # -> Japanese
 *   gtx-translate -s en -t es -d "bank"         # dictionary mode
 *   gtx-translate -r "今日はいい天気です"        # transliteration
 *   gtx-translate -f notes.txt -t fr            # translate a file
 *   gtx-translate --detect "bonjour le monde"   # language detection
 *   gtx-translate --langs                       # list supported languages
 *   gtx-translate --tts -t ja "こんにちは" -o out.mp3
 */

const fs = require("node:fs");
const gt = require("../src/index.js");

const HELP = `gtx-translate — Google Translate free endpoint

Usage:
  gtx-translate [options] [text...]

Options:
  -s, --source <code>   source language (default: auto)
  -t, --target <code>   target language (default: en)
  -f, --file <path>     read text from a UTF-8 file
  -o, --out <path>      write output to a file
  -d, --dict            include dictionary entries
  -r, --translit        include transliteration
  -a, --alt             include alternative translations
  -y, --syn             include synonyms
      --detect          detect language instead of translating
      --langs           list supported languages
      --tts             synthesize speech to MP3
      --slow            slow TTS
      --json            emit JSON
      --timeout <ms>    request timeout (default: 20000)
  -h, --help            show this help
      --version         show version

Examples:
  gtx-translate "good morning" -t ja
  gtx-translate -s en -t es -d bank
  echo "bonjour" | gtx-translate -t en
  gtx-translate -f README.md -t de -o README.de.md
`;

function parseArgs(argv) {
  const args = {
    text: [],
    source: "auto",
    target: "en",
    file: null,
    out: null,
    dict: false,
    translit: false,
    alt: false,
    syn: false,
    detect: false,
    langs: false,
    tts: false,
    slow: false,
    json: false,
    timeout: 20000,
  };
  const takesValue = new Set(["-s", "--source", "-t", "--target", "-f", "--file", "-o", "--out", "--timeout"]);
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    if (a === "-h" || a === "--help") return { help: true };
    if (a === "--version") return { version: true };
    if (takesValue.has(a)) {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} requires a value`);
      if (a === "-s" || a === "--source") args.source = v;
      else if (a === "-t" || a === "--target") args.target = v;
      else if (a === "-f" || a === "--file") args.file = v;
      else if (a === "-o" || a === "--out") args.out = v;
      else if (a === "--timeout") args.timeout = Number(v);
      continue;
    }
    if (a === "-d" || a === "--dict") { args.dict = true; continue; }
    if (a === "-r" || a === "--translit") { args.translit = true; continue; }
    if (a === "-a" || a === "--alt") { args.alt = true; continue; }
    if (a === "-y" || a === "--syn") { args.syn = true; continue; }
    if (a === "--detect") { args.detect = true; continue; }
    if (a === "--langs") { args.langs = true; continue; }
    if (a === "--tts") { args.tts = true; continue; }
    if (a === "--slow") { args.slow = true; continue; }
    if (a === "--json") { args.json = true; continue; }
    if (a.startsWith("-") && a !== "-") throw new Error(`unknown option: ${a}`);
    args.text.push(a);
  }
  return args;
}

async function readStdin() {
  if (process.stdin.isTTY) return "";
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function formatResult(r) {
  const lines = [r.text];
  if (r.translit) lines.push(`\n[translit] ${r.translit}`);
  if (r.dict && r.dict.length) {
    lines.push("");
    for (const d of r.dict) {
      lines.push(`[${d.pos}] ${d.terms.join(", ")}`);
      for (const e of d.entries.slice(0, 8)) {
        const freq = e.frequency != null ? `  (${Number(e.frequency).toPrecision(3)})` : "";
        lines.push(`    ${e.term} -> ${(e.reverse || []).join(", ")}${freq}`);
      }
    }
  }
  if (r.alternatives && r.alternatives.length) lines.push(`\n[alternatives] ${r.alternatives.join(" | ")}`);
  if (r.synonyms && r.synonyms.length) {
    lines.push("");
    for (const s of r.synonyms) lines.push(`[syn:${s.pos}] ${s.terms.join(", ")}`);
  }
  return lines.join("\n");
}

async function main(argv) {
  let args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    console.error(`error: ${e.message}\n`);
    process.stderr.write(HELP);
    return 2;
  }
  if (args.help) { process.stdout.write(HELP); return 0; }
  if (args.version) {
    console.log(require("../package.json").version);
    return 0;
  }

  const client = new gt.Client({ timeout: args.timeout });

  try {
    if (args.langs) {
      for (const l of await client.languages()) console.log(`${l.code}\t${l.name}`);
      return 0;
    }

    let text = args.text.join(" ");
    if (args.file) text = fs.readFileSync(args.file, "utf8");
    if (!text) text = await readStdin();
    if (!text) {
      console.error("error: no input (pass text, -f FILE, or pipe stdin)");
      return 2;
    }

    if (args.detect) {
      const d = await client.detect(text);
      if (args.json) {
        console.log(JSON.stringify(d, null, 2));
      } else {
        console.log(`${d.language}\t${Number(d.confidence).toFixed(3)}`);
      }
      return 0;
    }

    if (args.tts) {
      const audio = await client.tts(text, { lang: args.target, slow: args.slow });
      const dest = args.out || "speech.mp3";
      fs.writeFileSync(dest, audio);
      console.error(dest);
      return 0;
    }

    const r = await client.translate(text, {
      to: args.target,
      from: args.source,
      dictionary: args.dict,
      transliterate: args.translit,
      alternatives: args.alt,
      synonyms: args.syn,
    });

    if (args.json) {
      const payload = {
        text: r.text,
        src: r.src,
        dest: r.dest,
        confidence: r.confidence,
        sentences: r.sentences,
        dict: r.dict,
        translit: r.translit,
        alternatives: r.alternatives,
        synonyms: r.synonyms,
      };
      const out = JSON.stringify(payload, null, 2);
      if (args.out) fs.writeFileSync(args.out, out);
      else console.log(out);
      return 0;
    }

    const out = formatResult(r);
    if (args.out) fs.writeFileSync(args.out, out);
    else console.log(out);
    return 0;
  } catch (e) {
    console.error(`error: ${e.message}`);
    if (e.body) console.error(String(e.body).slice(0, 300));
    return 1;
  }
}

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}

module.exports = { main, parseArgs };
