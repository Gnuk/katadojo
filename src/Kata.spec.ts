import { expect, describe, it } from 'vitest';

import { Kata, Kind, Slug } from './Kata';

describe('Kata', () => {
  it.each<[Kind, Slug, string]>([
    ['ts-jest', 'ts', 'github:Gnuk/template-ts-kata#master'],
    ['ts-jest', 'ts-jest', 'github:Gnuk/template-ts-kata#master'],
    ['ts-vitest', 'ts-vitest', 'github:Gnuk/template-ts-vite-kata#main'],
    ['py', 'py', 'github:Gnuk/template-python-kata#main'],
    ['php', 'php', 'github:Gnuk/template-php-kata#main'],
    ['java', 'java', 'github:cvirieux/template-java-kata#main'],
  ])('Should get %s kind for %s slug', (kind, slug, template) => {
    const kata = Kata.for(slug);

    expect(kata.kind).toBe(kind);
    expect(kata.template).toBe(template);
  });

  it.each(['invalid', 'not a language'])('Should not get from invalid slug for %s', (slug: string) =>
    expect(() => Kata.from(slug)).toThrowError(/^The slug ".+" is not in the slugs: [a-z-, ]+$/)
  );

  it.each([' ts\n', '\tpython'])('Should normalize slug for "%s', (slug) => expect(() => Kata.from(slug)).not.toThrow());

  it('Should contains kind from slugs', () => {
    expect(Kata.slugs()).toEqual(expect.arrayContaining(['ts', 'typescript', 'py', 'python']));
  });
});
