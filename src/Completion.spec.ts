import { describe, expect, it } from 'vitest';

import { complete, completionScript } from './Completion';

describe('Completion', () => {
  it('Should suggest subcommands', async () => {
    expect(await complete([''])).toEqual(['generate', 'slugs', 'providers', 'completion', 'help']);
  });

  it('Should suggest subcommands without any word', async () => {
    expect(await complete([])).toContain('generate');
  });

  it('Should suggest subcommands starting with the current word', async () => {
    expect(await complete(['g'])).toEqual(['generate']);
  });

  it('Should suggest providers after the provider option', async () => {
    expect(await complete(['generate', '--provider', ''])).toEqual(['builtin', 'rradczewski', 'swkberlin']);
  });

  it('Should suggest providers starting with the current word after the short provider option', async () => {
    expect(await complete(['slugs', '-p', 'r'])).toEqual(['rradczewski']);
  });

  it('Should suggest slugs of the default provider', async () => {
    expect(await complete(['generate', 'ts'])).toEqual(['ts-jest', 'ts-vitest', 'ts', 'ts-vite']);
  });

  it('Should suggest slugs of the chosen provider', async () => {
    const slugs = await complete(['generate', '-p', 'swkberlin', 'java-']);

    expect(slugs).toContain('java-junit5');
    expect(slugs.every((slug) => slug.startsWith('java-'))).toBe(true);
  });

  it('Should suggest slugs starting with the current word', async () => {
    expect(await complete(['generate', 'py'])).toEqual(['py', 'python']);
  });

  it('Should not suggest slugs of an unknown provider', async () => {
    expect(await complete(['generate', '-p', 'unknown', ''])).toEqual([]);
  });

  it('Should not suggest anything for the kata name', async () => {
    expect(await complete(['generate', 'ts', ''])).toEqual([]);
  });

  it('Should not suggest anything after the provider value for the kata name', async () => {
    expect(await complete(['generate', '-p', 'builtin', 'ts', ''])).toEqual([]);
  });

  it('Should suggest options', async () => {
    expect(await complete(['slugs', '--'])).toEqual(['--provider', '--help']);
  });

  it('Should suggest only help for commands without provider', async () => {
    expect(await complete(['providers', '-'])).toEqual(['--help']);
  });

  it('Should suggest shells', async () => {
    expect(await complete(['completion', ''])).toEqual(['bash', 'zsh']);
  });

  it('Should suggest subcommands for help', async () => {
    expect(await complete(['help', 's'])).toEqual(['slugs']);
  });

  it('Should not suggest anything for providers arguments', async () => {
    expect(await complete(['providers', ''])).toEqual([]);
  });

  it('Should give a bash script', () => {
    expect(completionScript('bash')).toContain('complete -o default -F _katadojo_completion katadojo');
  });

  it('Should give a zsh script', () => {
    expect(completionScript(' ZSH ')).toContain('compdef _katadojo_completion katadojo');
  });

  it('Should not give a script for an unknown shell', () => {
    expect(() => completionScript('fish')).toThrowError('The shell "fish" is not in the supported shells: bash, zsh');
  });
});
