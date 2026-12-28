"use strict";

/**
 * Language table for gtx-translate.
 *
 * Source of truth: the live listing at
 *
 *   https://translate.googleapis.com/translate_a/l?client=gtx&alpha=true&hl=en
 *
 * (249 codes). The old matheuss/google-translate-api table was generated in
 * 2016 and carries ~104 codes with lowercase `zh-cn` / `zh-tw`; both spellings
 * are accepted here and normalized to the modern codes the backend serves.
 */

const LANGUAGES = {
  auto: "Automatic",
  aa: "Afar",
  ab: "Abkhaz",
  ace: "Acehnese",
  ach: "Acholi",
  af: "Afrikaans",
  ak: "Twi",
  alz: "Alur",
  am: "Amharic",
  ar: "Arabic",
  as: "Assamese",
  av: "Avar",
  awa: "Awadhi",
  ay: "Aymara",
  az: "Azerbaijani",
  ba: "Bashkir",
  bal: "Baluchi",
  ban: "Balinese",
  bbc: "Batak Toba",
  bci: "Baoulé",
  be: "Belarusian",
  bem: "Bemba",
  ber: "Tamazight (Tifinagh)",
  "ber-Latn": "Tamazight",
  bew: "Betawi",
  bg: "Bulgarian",
  bho: "Bhojpuri",
  bik: "Bikol",
  bm: "Bambara",
  "bm-Nkoo": "NKo",
  bn: "Bengali",
  bo: "Tibetan",
  br: "Breton",
  bs: "Bosnian",
  bts: "Batak Simalungun",
  btx: "Batak Karo",
  bua: "Buryat",
  ca: "Catalan",
  ce: "Chechen",
  ceb: "Cebuano",
  cgg: "Kiga",
  ch: "Chamorro",
  chk: "Chuukese",
  chm: "Meadow Mari",
  ckb: "Kurdish (Sorani)",
  cnh: "Hakha Chin",
  co: "Corsican",
  crh: "Crimean Tatar (Cyrillic)",
  "crh-Latn": "Crimean Tatar (Latin)",
  crs: "Seychellois Creole",
  cs: "Czech",
  cv: "Chuvash",
  cy: "Welsh",
  da: "Danish",
  de: "German",
  din: "Dinka",
  doi: "Dogri",
  dov: "Dombe",
  dv: "Dhivehi",
  dyu: "Dyula",
  dz: "Dzongkha",
  ee: "Ewe",
  el: "Greek",
  en: "English",
  eo: "Esperanto",
  es: "Spanish",
  et: "Estonian",
  eu: "Basque",
  fa: "Persian",
  "fa-AF": "Dari",
  ff: "Fulani",
  fi: "Finnish",
  fj: "Fijian",
  fo: "Faroese",
  fon: "Fon",
  fr: "French",
  "fr-CA": "French (Canada)",
  fur: "Friulian",
  fy: "Frisian",
  ga: "Irish",
  gaa: "Ga",
  gd: "Scots Gaelic",
  gl: "Galician",
  gn: "Guarani",
  gom: "Konkani",
  gu: "Gujarati",
  gv: "Manx",
  ha: "Hausa",
  haw: "Hawaiian",
  he: "Hebrew",
  hi: "Hindi",
  hil: "Hiligaynon",
  hmn: "Hmong",
  hr: "Croatian",
  hrx: "Hunsrik",
  ht: "Haitian Creole",
  hu: "Hungarian",
  hy: "Armenian",
  iba: "Iban",
  id: "Indonesian",
  ig: "Igbo",
  ilo: "Ilocano",
  is: "Icelandic",
  it: "Italian",
  iu: "Inuktut (Syllabics)",
  "iu-Latn": "Inuktut (Latin)",
  iw: "Hebrew",
  ja: "Japanese",
  jam: "Jamaican Patois",
  jw: "Javanese",
  ka: "Georgian",
  kac: "Jingpo",
  kek: "Qʼeqchiʼ",
  kg: "Kikongo",
  kha: "Khasi",
  kk: "Kazakh",
  kl: "Kalaallisut",
  km: "Khmer",
  kn: "Kannada",
  ko: "Korean",
  kr: "Kanuri",
  kri: "Krio",
  ktu: "Kituba",
  ku: "Kurdish (Kurmanji)",
  kv: "Komi",
  ky: "Kyrgyz",
  la: "Latin",
  lb: "Luxembourgish",
  lg: "Luganda",
  li: "Limburgish",
  lij: "Ligurian",
  lmo: "Lombard",
  ln: "Lingala",
  lo: "Lao",
  lt: "Lithuanian",
  ltg: "Latgalian",
  lua: "Tshiluba",
  luo: "Luo",
  lus: "Mizo",
  lv: "Latvian",
  mad: "Madurese",
  mai: "Maithili",
  mak: "Makassar",
  mam: "Mam",
  mfe: "Mauritian Creole",
  mg: "Malagasy",
  mh: "Marshallese",
  mi: "Maori",
  min: "Minang",
  mk: "Macedonian",
  ml: "Malayalam",
  mn: "Mongolian",
  "mni-Mtei": "Meiteilon (Manipuri)",
  mr: "Marathi",
  ms: "Malay",
  "ms-Arab": "Malay (Jawi)",
  mt: "Maltese",
  mwr: "Marwadi",
  my: "Myanmar (Burmese)",
  "ndc-ZW": "Ndau",
  ne: "Nepali",
  new: "Nepalbhasa (Newari)",
  nhe: "Nahuatl (Eastern Huasteca)",
  nl: "Dutch",
  no: "Norwegian",
  nr: "Ndebele (South)",
  nso: "Sepedi",
  nus: "Nuer",
  ny: "Chichewa",
  oc: "Occitan",
  om: "Oromo",
  or: "Odia (Oriya)",
  os: "Ossetian",
  pa: "Punjabi (Gurmukhi)",
  "pa-Arab": "Punjabi (Shahmukhi)",
  pag: "Pangasinan",
  pam: "Kapampangan",
  pap: "Papiamento",
  pl: "Polish",
  ps: "Pashto",
  pt: "Portuguese (Brazil)",
  "pt-PT": "Portuguese (Portugal)",
  qu: "Quechua",
  rn: "Rundi",
  ro: "Romanian",
  rom: "Romani",
  ru: "Russian",
  rw: "Kinyarwanda",
  sa: "Sanskrit",
  sah: "Yakut",
  sat: "Santali (Ol Chiki)",
  "sat-Latn": "Santali (Latin)",
  scn: "Sicilian",
  sd: "Sindhi",
  se: "Sami (North)",
  sg: "Sango",
  shn: "Shan",
  si: "Sinhala",
  sk: "Slovak",
  sl: "Slovenian",
  sm: "Samoan",
  sn: "Shona",
  so: "Somali",
  sq: "Albanian",
  sr: "Serbian",
  ss: "Swati",
  st: "Sesotho",
  su: "Sundanese",
  sus: "Susu",
  sv: "Swedish",
  sw: "Swahili",
  szl: "Silesian",
  ta: "Tamil",
  tcy: "Tulu",
  te: "Telugu",
  tet: "Tetum",
  tg: "Tajik",
  th: "Thai",
  ti: "Tigrinya",
  tiv: "Tiv",
  tk: "Turkmen",
  tl: "Filipino",
  tn: "Tswana",
  to: "Tongan",
  tpi: "Tok Pisin",
  tr: "Turkish",
  trp: "Kokborok",
  ts: "Tsonga",
  tt: "Tatar",
  tum: "Tumbuka",
  ty: "Tahitian",
  tyv: "Tuvan",
  udm: "Udmurt",
  ug: "Uyghur",
  uk: "Ukrainian",
  ur: "Urdu",
  uz: "Uzbek",
  ve: "Venda",
  vec: "Venetian",
  vi: "Vietnamese",
  war: "Waray",
  wo: "Wolof",
  xh: "Xhosa",
  yi: "Yiddish",
  yo: "Yoruba",
  yua: "Yucatec Maya",
  yue: "Cantonese",
  zap: "Zapotec",
  "zh-CN": "Chinese (Simplified)",
  "zh-TW": "Chinese (Traditional)",
  zu: "Zulu",
};

// Legacy / alternative spellings accepted on input and normalized to the code
// the endpoint serves. `zh-TW` and `he` are not in the raw /translate_a/l
// listing but the backend accepts them (zh-TW serves a dedicated hant model).
const ALIASES = {
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
  zh: "zh-CN",
  "zh-hans": "zh-CN",
  "zh-hant": "zh-TW",
  "pt-br": "pt",
  "pt-pt": "pt-PT",
  fil: "tl",
  in: "id",
  ji: "yi",
  mo: "ro",
  nb: "no",
  nn: "no",
  jv: "jw",
};

// Case-insensitive lookup by name: "japanese", "Chinese Simplified", "Spanish".
const BY_NAME = new Map();
for (const [code, name] of Object.entries(LANGUAGES)) {
  if (code === "auto") continue;
  BY_NAME.set(name.toLowerCase(), code);
}
// Extras the listing names differently from common usage.
BY_NAME.set("chinese simplified", "zh-CN");
BY_NAME.set("chinese traditional", "zh-TW");
BY_NAME.set("chinese (simplified)", "zh-CN");
BY_NAME.set("chinese (traditional)", "zh-TW");
BY_NAME.set("portuguese", "pt");
BY_NAME.set("hebrew", "he");
BY_NAME.set("javanese", "jw");
BY_NAME.set("filipino", "tl");
BY_NAME.set("tagalog", "tl");
BY_NAME.set("burmese", "my");
BY_NAME.set("myanmar", "my");
BY_NAME.set("serbo-croatian", "sr");

const CODE_SET = new Set(Object.keys(LANGUAGES));

/**
 * Normalize a language input (code or name, any case) to a backend code.
 * Returns the input unchanged if it is not recognized.
 *
 * @param {string} input
 * @returns {string}
 */
function getCode(input) {
  if (typeof input !== "string") return input;
  const trimmed = input.trim();
  if (!trimmed) return trimmed;

  if (CODE_SET.has(trimmed)) return trimmed;

  const lower = trimmed.toLowerCase();
  if (CODE_SET.has(lower)) return lower;
  if (Object.prototype.hasOwnProperty.call(ALIASES, lower)) return ALIASES[lower];

  const byName = BY_NAME.get(lower);
  if (byName) return byName;

  return trimmed;
}

/**
 * Whether the input resolves to a supported code.
 *
 * @param {string} input
 * @returns {boolean}
 */
function isSupported(input) {
  const code = getCode(input);
  return CODE_SET.has(code);
}

/**
 * English display name for a code or name. Falls back to the code itself.
 *
 * @param {string} input
 * @returns {string}
 */
function getName(input) {
  const code = getCode(input);
  return LANGUAGES[code] ?? String(input);
}

/**
 * All supported codes and names, optionally excluding `auto`.
 *
 * @param {object} [opts]
 * @param {boolean} [opts.includeAuto=true]
 * @returns {Array<{ code: string, name: string }>}
 */
function list(opts = {}) {
  const out = [];
  for (const [code, name] of Object.entries(LANGUAGES)) {
    if (opts.includeAuto === false && code === "auto") continue;
    out.push({ code, name });
  }
  return out;
}

module.exports = {
  LANGUAGES,
  ALIASES,
  getCode,
  isSupported,
  getName,
  list,
};
