# gtx-translate

A **free** and **unlimited** API for Google Translate :dollar::no_entry_sign:

## Features

- Auto language detection
- Spelling correction
- Language correction
- Dictionary entries, transliteration, alternative translations and synonyms
- Text-to-speech
- Fast and reliable – it uses the same servers that [translate.google.com](https://translate.google.com) uses
- No API key, no billing, no token

## Install

```
npm install --save gtx-translate
```

## Usage

From automatic language detection to English:

```js
const gt = require('gtx-translate');

gt.translate('Aku orang indonesia', {to: 'en'}).then(res => {
    console.log(res.text);
    //=> I am Indonesian
    console.log(res.from.language.iso);
    //=> id
}).catch(err => {
    console.error(err);
});
```

From English to Dutch with a typo:

```js
gt.translate('I spea Dutch!', {from: 'en', to: 'nl'}).then(res => {
    console.log(res.text);
    //=> Ik spreek Nederlands!
    console.log(res.from.text.autoCorrected);
    //=> true
    console.log(res.from.text.value);
    //=> I [speak] Dutch!
    console.log(res.from.text.didYouMean);
    //=> false
}).catch(err => {
    console.error(err);
});
```

With no correction needed, the `from.text` block comes back empty:

```js
gt.translate('I speak Dutch!', {from: 'en', to: 'nl'}).then(res => {
    console.log(res.text);
    //=> Ik spreek Nederlands!
    console.log(res.from.text.autoCorrected);
    //=> false
    console.log(res.from.text.value);
    //=> ''
    console.log(res.from.text.didYouMean);
    //=> false
}).catch(err => {
    console.error(err);
});
```

## API

### translate(text, options)

#### text

Type: `string`

The text to be translated

#### options

Type: `object`

##### from

Type: `string` Default: `auto`

The `text` language. Must be `auto` or one of the codes/names (not case sensitive) contained in [languages.js](src/languages.js)

##### to

Type: `string` Default: `en`

The language in which the text should be translated. Must be one of the codes/names (not case sensitive) contained in [languages.js](src/languages.js).

##### raw

Type: `boolean` Default: `false`

If `true`, the returned object will have a `raw` property with the raw response (`object`) from Google Translate.

##### dictionary

Type: `boolean` Default: `false`

Include dictionary entries for the translated word.

##### transliterate

Type: `boolean` Default: `false`

Include the romanization of the source text.

##### alternatives

Type: `boolean` Default: `false`

Include alternative translations.

##### synonyms

Type: `boolean` Default: `false`

Include synonym sets.

##### spell

Type: `boolean` Default: `true`

Include the spelling-correction block. Set to `false` to skip it.

##### detect

Type: `boolean` Default: `true`

Include the language-detection block. Set to `false` to skip it.

#### Returns a `Promise` that resolves to an `object`:

- `text` *(string)* – The translated text.
- `from` *(object)*
  - `language` *(object)*
    - `didYouMean` *(boolean)* - `true` if the API suggest a correction in the source language
    - `iso` *(string)* - The [code of the language](src/languages.js) that the API has recognized in the `text`
  - `text` *(object)*
    - `autoCorrected` *(boolean)* – `true` if the API has auto corrected the `text`
    - `value` *(string)* – The auto corrected `text` or the `text` with suggested corrections
    - `didYouMean` *(boolean)* – `true` if the API has suggested corrections to the `text`
- `to` *(string)* – The language the text was translated into.
- `src` *(string)* – The detected (or given) source language code.
- `dest` *(string)* – Same as `to`.
- `confidence` *(number)* – Detection confidence, `0`–`1`.
- `sentences` *(array)* – The response split per sentence: `{ orig, trans, translit, backend, model }`.
- `translit` *(string)* – Romanization of the source text, when available.
- `dict` *(array)* – Dictionary entries: `{ pos, terms, entries: [{ term, reverse, frequency, gender }] }`.
- `alternatives` *(array)* – Alternative translations.
- `synonyms` *(array)* – Synonym sets: `{ pos, terms }`.
- `spell` *(object)* – Spelling block: `{ autoCorrected, value, didYouMean, confident, corrected }`.
- `detected` *(object)* – Detection block: `{ language, didYouMean, suggested, confidence, languages, confidences }`.
- `raw` *(object)* - If `options.raw` is true, the raw response from Google Translate servers. Otherwise, `null`.

Note that `res.from.text` will only be returned if `from.text.autoCorrected` or `from.text.didYouMean` equals to `true`. In this case, it will have the corrections delimited with brackets (`[ ]`):

```js
gt.translate('I spea Dutch').then(res => {
    console.log(res.from.text.value);
    //=> I [speak] Dutch
}).catch(err => {
    console.error(err);
});
```
Otherwise, it will be an empty `string` (`''`).

Inputs longer than ~16,000 characters are split on paragraph boundaries, translated in chunks and stitched back together.

### detect(text)

```js
gt.detect('bonjour le monde').then(res => {
    console.log(res.language);
    //=> fr
    console.log(res.confidence);
    //=> 1
});
```

### listLanguages(options)

```js
gt.listLanguages().then(langs => {
    console.log(langs.length);
    //=> 251
    console.log(langs.find(l => l.code === 'ja'));
    //=> { code: 'ja', name: 'Japanese' }
});
```

Pass `{live: true}` to fetch the current listing from Google instead of the bundled table.

### tts(text, options)

Returns MP3 bytes as a `Uint8Array`.

```js
const fs = require('node:fs');

gt.tts('hello world', {lang: 'en'}).then(audio => {
    fs.writeFileSync('hello.mp3', audio);
});
```

### new gt.Client(options)

```js
const client = new gt.Client({timeout: 30000, userAgent: 'my-app/1.0'});

client.translate('hola', {to: 'en'}).then(res => {
    console.log(res.text);
    //=> hello
});
```

Also on the client: `translateBatch(texts, options)`, which resolves to an array of translated strings.

## Languages

The table in [languages.js](src/languages.js) is generated from the live listing at `translate.googleapis.com/translate_a/l` (249 codes).

```js
const {languages} = require('gtx-translate');

languages.getCode('Japanese');
//=> ja
languages.getCode('zh-tw');
//=> zh-TW
languages.isSupported('klingon');
//=> false
languages.getName('zh-TW');
//=> Chinese (Traditional)
languages.list();
//=> [{code: 'auto', name: 'Automatic'}, ...]
```

`gt.translate.languages` is the same table.

Two differences from the 2016 table: `zh-TW` now has its own traditional model (`software license agreement` → `軟體授權協議` vs `软件许可协议` for `zh-CN`), and there are 145 more codes (`yue`, `bho`, `doi`, `sat`, `mni-Mtei`, `ndc-ZW`, `ber-Latn`, ...). Legacy spellings such as `zh-tw`, `pt-br` and `tagalog` are accepted and normalized.

## CLI

Installing globally gives you a `gtx-translate` command:

```
npm install -g gtx-translate

gtx-translate "hello world"                    # auto -> en
gtx-translate -t ja "good morning"             # -> Japanese
gtx-translate -s en -t es -d bank              # dictionary mode
gtx-translate -r "今日はいい天気です"           # transliteration
gtx-translate -f notes.txt -t fr -o notes.fr.txt
echo "bonjour" | gtx-translate -t en
gtx-translate --detect "bonjour le monde"
gtx-translate --langs
gtx-translate --tts -t ja "こんにちは" -o out.mp3
gtx-translate --json -d bank
```

Or without installing:

```
npx gtx-translate "hello world"
```

## Errors

Failed requests reject with a `TranslationError` carrying `.status`, `.body` and `.code` (`BAD_REQUEST`, `BAD_NETWORK`, or `400` for an unsupported language).

```js
gt.translate('x', {to: 'klingon'}).catch(err => {
    console.error(err.message);
    //=> The language 'klingon' is not supported
    console.error(err.code);
    //=> 400
});
```

Unknown language codes are rejected up front – the endpoint otherwise echoes the input back unchanged, which looks like success.

## Requirements

- Node 18+ (global `fetch`), or Bun / Deno
- Zero dependencies

## Notes

- The endpoint is unofficial and unauthenticated; Google may change or throttle it at any time.
- `zh-CN` is simplified Chinese, `zh-TW` is traditional.
- `iw` and `he` are both accepted for Hebrew; detection reports `iw`.

## Related

- [`google-translate-api`](https://github.com/matheuss/google-translate-api) – the original module this API shape follows. It uses `client=t` with a computed `tk` token, which now returns `403`; `gtx-translate` uses `client=gtx`, which needs no token.

## License

MIT © [`ortod0x`](https://github.com/ortod0x)
