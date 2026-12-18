import { describe, expect, it } from 'vitest';

import { slugLines } from './SlugLines';

describe('SlugLines', () => {
  it('Should show one slug per line', () => {
    expect(
      slugLines([
        { slug: 'php', aliases: [] },
        { slug: 'java', aliases: [] },
      ])
    ).toEqual(['php', 'java']);
  });

  it('Should show aliases next to their slug, aligned', () => {
    expect(
      slugLines([
        { slug: 'ts-jest', aliases: ['ts', 'typescript'] },
        { slug: 'py', aliases: ['python'] },
        { slug: 'php', aliases: [] },
      ])
    ).toEqual(['ts-jest  (ts, typescript)', 'py       (python)', 'php']);
  });

  it('Should show nothing without slugs', () => {
    expect(slugLines([])).toEqual([]);
  });
});
