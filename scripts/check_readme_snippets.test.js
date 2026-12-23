/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { describe, expect, it } from 'vitest';

import { extractSnippets } from './check_readme_snippets.js';

describe('extractSnippets', () => {
  it('takes ts and tsx blocks with the line each starts on', () => {
    const markdown = [
      '# Title', //               1
      '', //                      2
      '```ts', //                 3
      'const a = 1;', //          4
      '```', //                   5
      '', //                      6
      '```tsx', //                7
      'const b = <p />;', //      8
      '```', //                   9
    ].join('\n');
    expect(extractSnippets(markdown)).toEqual([
      { lang: 'ts', line: 4, code: 'const a = 1;' },
      { lang: 'tsx', line: 8, code: 'const b = <p />;' },
    ]);
  });

  it('leaves out other languages and blocks marked no-check', () => {
    const markdown = [
      '```sh',
      'pnpm add @elastic/isomer-sdk',
      '```',
      '```ts no-check',
      'runtime.validate(composition);',
      '```',
      '```js',
      'const c = 3;',
      '```',
    ].join('\n');
    expect(extractSnippets(markdown)).toEqual([]);
  });

  it('reads a longer or tilde fence to its own close, and unindents a listed block', () => {
    const markdown = [
      '````ts',
      'const md = "```";',
      '```',
      '````',
      '1. Step',
      '   ~~~ts',
      '   const d = 4;',
      '   ~~~',
    ].join('\n');
    expect(extractSnippets(markdown)).toEqual([
      { lang: 'ts', line: 2, code: 'const md = "```";\n```' },
      { lang: 'ts', line: 7, code: 'const d = 4;' },
    ]);
  });
});
