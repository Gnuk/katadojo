import { describe, expect, it } from 'vitest';

import { rradczewskiTemplates } from './Rradczewski';

const HEADS = [
  'a1\trefs/heads/gh-pages',
  'b2\trefs/heads/gleam',
  'c3\trefs/heads/main',
  'd4\trefs/heads/renovate/gleam-gleeunit-1.x',
  'e5\trefs/heads/rust',
  'f6\trefs/heads/stage/roc',
  '',
].join('\n');

describe('rradczewski templates', () => {
  it('Should have one template per language branch', () => {
    expect(rradczewskiTemplates(HEADS)).toEqual({
      gleam: 'github:rradczewski/kata-bootstraps#gleam',
      rust: 'github:rradczewski/kata-bootstraps#rust',
    });
  });

  it('Should have no template without branches', () => {
    expect(rradczewskiTemplates('')).toEqual({});
  });
});
