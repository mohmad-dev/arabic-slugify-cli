#!/usr/bin/env node
import { slugifyArabic, type SlugifyArabicOptions } from './slugify.js';

export interface CliIo {
  stdout: (line: string) => void;
  stderr: (line: string) => void;
}

const DEFAULT_IO: CliIo = {
  stdout: (line) => console.log(line),
  stderr: (line) => console.error(line),
};

const USAGE = 'Usage: arabic-slugify [--transliterate] [--separator <sep>] [--max-length <n>] <text>';

function usageError(io: CliIo, message: string): number {
  io.stderr(message);
  io.stderr(USAGE);
  return 1;
}

export function runCli(argv: readonly string[], io: CliIo = DEFAULT_IO): number {
  const options: SlugifyArabicOptions = {};
  const textParts: string[] = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === undefined) {
      continue;
    }

    if (arg === '--help' || arg === '-h') {
      io.stdout(USAGE);
      return 0;
    }

    if (arg === '--transliterate' || arg === '-t') {
      options.transliterate = true;
      continue;
    }

    if (arg === '--separator' || arg === '-s') {
      const next = argv[i + 1];
      if (
        next === undefined ||
        next.trim() === '' ||
        next.startsWith('--') ||
        ['-t', '-s', '-m', '-h'].includes(next)
      ) {
        return usageError(io, 'Error: --separator requires a non-empty value');
      }
      options.separator = next;
      i += 1;
      continue;
    }

    if (arg === '--max-length' || arg === '-m') {
      const next = argv[i + 1];
      if (next === undefined || next === '' || /\D/.test(next)) {
        return usageError(io, 'Error: --max-length requires a positive integer');
      }
      const parsed = Number(next);
      if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        return usageError(io, 'Error: --max-length requires a positive integer');
      }
      options.maxLength = parsed;
      i += 1;
      continue;
    }

    if (arg.startsWith('--')) {
      return usageError(io, `Error: Unknown option: ${arg}`);
    }
    textParts.push(arg);
  }

  const text = textParts.join(' ').trim();
  if (text === '') {
    io.stderr(USAGE);
    return 1;
  }

  io.stdout(slugifyArabic(text, options));
  return 0;
}

const isEntryPoint =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith('cli.js') || process.argv[1].endsWith('cli.ts'));

if (isEntryPoint) {
  process.exitCode = runCli(process.argv.slice(2));
}
