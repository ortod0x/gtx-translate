export interface SpellInfo {
  /** the API replaced typos in the translation input */
  autoCorrected: boolean;
  /** corrected text with corrections bracketed: "I [have] a [great] day" */
  value: string;
  /** the API suggests a correction but did not apply it */
  didYouMean: boolean;
  confident: boolean;
  /** plain corrected text without brackets */
  corrected: string;
}

export interface FromLanguage {
  didYouMean: boolean;
  iso: string;
}

export interface FromText {
  autoCorrected: boolean;
  value: string;
  didYouMean: boolean;
}

export interface Sentence {
  orig: string;
  trans: string;
  translit: string;
  backend: number | null;
  model: string;
}

export interface DictEntry {
  term: string;
  reverse: string[];
  frequency: number | null;
  gender: string | null;
}

export interface Dictionary {
  pos: string;
  terms: string[];
  entries: DictEntry[];
}

export interface SynonymSet {
  pos: string;
  terms: string[];
}

export interface DetectedInfo {
  language: string;
  didYouMean: boolean;
  suggested: string;
  confidence: number;
  languages: string[];
  confidences: number[];
}

export interface TranslateResult {
  text: string;
  src: string;
  dest: string;
  to: string;
  confidence: number;
  sentences: Sentence[];
  translit: string;
  dict: Dictionary[];
  alternatives: string[];
  synonyms: SynonymSet[];
  spell: SpellInfo | null;
  detected: DetectedInfo | null;
  raw: unknown;
  /** matheuss/google-translate-api compatible block */
  from: { language: FromLanguage; text: FromText };
  toString(): string;
}

export interface DetectResult {
  language: string;
  confidence: number;
  languages: string[];
  confidences: number[];
  spell: SpellInfo | null;
  toString(): string;
}

export interface LanguageInfo {
  code: string;
  name: string;
}

export interface TranslateOptions {
  /** source language code or name (default "auto") */
  from?: string;
  /** target language code or name (default "en") */
  to?: string;
  /** aliases for from/to */
  src?: string;
  dest?: string;
  dictionary?: boolean;
  transliterate?: boolean;
  alternatives?: boolean;
  synonyms?: boolean;
  /** include the spelling-correction block (default true) */
  spell?: boolean;
  /** include the detection block (default true) */
  detect?: boolean;
  /** attach the raw response object */
  raw?: boolean;
}

export interface ClientOptions {
  timeout?: number;
  userAgent?: string;
  host?: string;
  fetch?: typeof fetch;
}

export interface TtsOptions {
  lang?: string;
  slow?: boolean;
}

export class TranslationError extends Error {
  name: "TranslationError";
  status: number | null;
  body: string;
  code: number | string | null;
}

export class Client {
  constructor(opts?: ClientOptions);
  timeout: number;
  host: string;
  translate(text: string, opts?: TranslateOptions): Promise<TranslateResult>;
  detect(text: string): Promise<DetectResult>;
  languages(opts?: { live?: boolean; hl?: string }): Promise<LanguageInfo[]>;
  tts(text: string, opts?: TtsOptions): Promise<Uint8Array>;
  translateBatch(texts: string[], opts?: TranslateOptions): Promise<string[]>;
}

export interface LanguagesTable {
  LANGUAGES: Record<string, string>;
  ALIASES: Record<string, string>;
  getCode(input: string): string;
  isSupported(input: string): boolean;
  getName(input: string): string;
  list(opts?: { includeAuto?: boolean }): LanguageInfo[];
}

export function translate(text: string, opts?: TranslateOptions): Promise<TranslateResult>;
export function detect(text: string): Promise<DetectResult>;
export function listLanguages(opts?: { live?: boolean; hl?: string }): Promise<LanguageInfo[]>;
export function tts(text: string, opts?: TtsOptions): Promise<Uint8Array>;

export const languages: LanguagesTable;
