import { describe, expect, it } from 'vitest';

import { DEFAULT_PROVIDER, Providers } from './Providers';

describe('Providers', () => {
  it('Should use builtin as default provider', () => {
    expect(DEFAULT_PROVIDER).toBe('builtin');
  });

  it('Should list providers', () => {
    expect(Providers.all().map(({ name }) => name)).toEqual(['builtin', 'rradczewski', 'swkberlin']);
  });

  it.each([' builtin\n', 'SwkBerlin'])('Should normalize provider name for "%s"', (name) => expect(() => Providers.of(name)).not.toThrow());

  it('Should not get an unknown provider', () =>
    expect(() => Providers.of('unknown')).toThrowError('The provider "unknown" is not in the providers: builtin, rradczewski, swkberlin'));

  describe('builtin', () => {
    const builtin = Providers.of('builtin');

    it.each([
      ['ts', 'github:Gnuk/template-ts-kata#master'],
      ['ts-jest', 'github:Gnuk/template-ts-kata#master'],
      ['typescript', 'github:Gnuk/template-ts-kata#master'],
      ['ts-vitest', 'github:Gnuk/template-ts-vite-kata#main'],
      ['ts-vite', 'github:Gnuk/template-ts-vite-kata#main'],
      ['py', 'github:Gnuk/template-python-kata#main'],
      ['python', 'github:Gnuk/template-python-kata#main'],
      ['php', 'github:Gnuk/template-php-kata#main'],
      ['java', 'github:cvirieux/template-java-kata#main'],
    ])('Should get %s template', async (slug, template) => {
      const kata = await builtin.kata(slug);

      expect(kata.slug).toBe(slug);
      expect(kata.template).toBe(template);
    });

    it.each(['invalid', 'not a language', 'constructor'])('Should not get from invalid slug for %s', async (slug: string) =>
      expect(builtin.kata(slug)).rejects.toThrowError(/^The slug ".+" is not in the builtin slugs: [a-z-, ]+$/)
    );

    it.each([' ts\n', '\tpython'])('Should normalize slug for "%s"', async (slug) => expect(builtin.kata(slug)).resolves.toBeDefined());

    it('Should contains slugs', async () => {
      expect(await builtin.slugs()).toEqual(expect.arrayContaining(['ts', 'typescript', 'py', 'python']));
    });

    it('Should group aliases with the slug of the same template', async () => {
      expect(await builtin.slugGroups()).toEqual([
        { slug: 'ts-jest', aliases: ['ts', 'typescript'] },
        { slug: 'ts-vitest', aliases: ['ts-vite'] },
        { slug: 'py', aliases: ['python'] },
        { slug: 'php', aliases: [] },
        { slug: 'java', aliases: [] },
      ]);
    });
  });

  describe('rradczewski', () => {
    const rradczewski = Providers.of('rradczewski');

    it('Should get a language branch', async () => {
      expect((await rradczewski.kata('rust')).template).toBe('github:rradczewski/kata-bootstraps#rust');
    });

    it('Should contains languages', async () => {
      expect(await rradczewski.slugs()).toEqual(expect.arrayContaining(['typescript', 'python', 'scala3', 'gleam']));
    });
  });

  describe('swkberlin', () => {
    const swkberlin = Providers.of('swkberlin');

    it.each([
      ['java-junit5', 'github:swkBerlin/kata-bootstraps/java/junit5#master'],
      ['ts-typescript-jest-fast-check', 'github:swkBerlin/kata-bootstraps/ts/typescript-jest-fast-check#master'],
      ['dart-dart-test', 'github:swkBerlin/kata-bootstraps/dart/dart_test#master'],
      ['swift-kataquick', 'github:swkBerlin/kata-bootstraps/swift/KataQuick#master'],
      ['rust', 'github:swkBerlin/kata-bootstraps/rust#master'],
    ])('Should get %s template', async (slug, template) => {
      expect((await swkberlin.kata(slug)).template).toBe(template);
    });

    it('Should have kebab-case slugs', async () => {
      (await swkberlin.slugs()).forEach((slug) => expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
    });
  });
});
