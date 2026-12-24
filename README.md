# @mohmad-dev/arabic-slugify-cli

[![CI](https://img.shields.io/github/actions/workflow/status/mohmad-dev/arabic-slugify-cli/ci.yml?branch=main&label=tests&style=flat-square)](https://github.com/mohmad-dev/arabic-slugify-cli/actions)
[![License](https://img.shields.io/github/license/mohmad-dev/arabic-slugify-cli?style=flat-square)](LICENSE)

Zero-dependency Arabic SEO slug generator and CLI with optional Latin transliteration, custom separators, max-length truncation, and tashkeel/numeral cleanup.

## Installation

```bash
npm install -g @mohmad-dev/arabic-slugify-cli
# or as a library
npm install @mohmad-dev/arabic-slugify-cli
```

## CLI Usage

```bash
arabic-slugify "دليل بناء تطبيقات Next.js ٢٠٢٦!"
# دليل-بناء-تطبيقات-nextjs-2026

arabic-slugify --transliterate "أهلاً بك في القاهرة 2026"
# ahla-bk-fy-alqahrh-2026

arabic-slugify --separator _ --max-length 12 "دليل البرمجة الحديثة"
# دليل_البرمجة
```

## Library Usage

```ts
import { slugifyArabic } from '@mohmad-dev/arabic-slugify-cli';

slugifyArabic('دَلِيلُ بِناءِ تَطْبِيقَاتِ Next.js ٢٠٢٦!');
// "دليل-بناء-تطبيقات-nextjs-2026"
```

## Scripts

```bash
npm run typecheck
npm test
npm run build
```

## License

MIT © [mohmad-dev](https://github.com/mohmad-dev)
