import * as path from 'path';

import * as fse from 'fs-extra';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { command } from './Command';
import { expectToBeAFile } from './Path.fixture';

const GENERATED = path.resolve(__dirname, 'generated-command');

const spyConsole =
  (fake: string[] = []) =>
  (...messages: string[]): unknown =>
    fake.push(...messages);

describe('Command', () => {
  beforeEach(() => {
    fse.removeSync(GENERATED);
  });
  afterAll(() => fse.removeSync(GENERATED));

  it('Should generates a template', async () => {
    await command(spyConsole()).parseAsync(['', '', 'generate', 'ts', 'example', GENERATED]);

    expectToBeAFile(path.resolve(GENERATED, 'example/package.json'));
  });

  it('Should generates a template using default path', async () => {
    fse.removeSync('./example');

    await command(spyConsole()).parseAsync(['', '', 'generate', 'ts', 'example']);

    expectToBeAFile(path.resolve('./', 'example/package.json'));

    fse.removeSync('./example');
  });

  it('Should generates a template from another provider', async () => {
    await command(spyConsole()).parseAsync(['', '', 'generate', '--provider', 'rradczewski', 'python', 'example', GENERATED]);

    expectToBeAFile(path.resolve(GENERATED, 'example/Pipfile'));
  });

  it('Should not generate a template from an unknown provider', async () => {
    await expect(command(spyConsole()).parseAsync(['', '', 'generate', '-p', 'unknown', 'ts', 'example', GENERATED])).rejects.toThrowError(
      /^The provider "unknown" is not in the providers: /
    );
  });

  it('Should list kata slugs, one template per line with its aliases', async () => {
    const fakeConsole: string[] = [];
    await command(spyConsole(fakeConsole)).parseAsync(['', '', 'slugs']);

    expect(fakeConsole).toEqual(['ts-jest    (ts, typescript)', 'ts-vitest  (ts-vite)', 'py         (python)', 'php', 'java']);
  });

  it('Should list kata slugs of a provider', async () => {
    const fakeConsole: string[] = [];
    await command(spyConsole(fakeConsole)).parseAsync(['', '', 'slugs', '-p', 'swkberlin']);

    expect(fakeConsole).toContain('java-junit5');
    fakeConsole.forEach((line) => expect(line).toMatch(/^[a-z0-9-]+( +\([a-z0-9-, ]+\))?$/));
  });

  it('Should list providers', async () => {
    const fakeConsole: string[] = [];
    await command(spyConsole(fakeConsole)).parseAsync(['', '', 'providers']);

    expect(fakeConsole).toHaveLength(3);
    expect(fakeConsole[0]).toMatch(/^builtin \(default\): /);
    expect(fakeConsole[1]).toMatch(/^rradczewski: /);
    expect(fakeConsole[2]).toMatch(/^swkberlin: /);
  });

  it('Should print a completion script', async () => {
    const fakeConsole: string[] = [];
    await command(spyConsole(fakeConsole)).parseAsync(['', '', 'completion', 'bash']);

    expect(fakeConsole[0]).toContain('_katadojo_completion');
  });

  it('Should describe the completion command in help', () => {
    expect(command(spyConsole()).helpInformation()).toMatch(/completion <shell> +set up Tab completion \(bash, zsh\)/);
  });

  it('Should explain how to install completion in its help', async () => {
    const output: string[] = [];
    const program = command(spyConsole()).exitOverride();
    program.commands.forEach((subcommand) => subcommand.exitOverride().configureOutput({ writeOut: (text) => output.push(text) }));

    await expect(program.parseAsync(['', '', 'completion', '--help'])).rejects.toThrowError('(outputHelp)');

    const help = output.join('');
    expect(help).toContain('eval "$(katadojo completion bash)"');
    expect(help).toContain('# ~/.zshrc, after compinit');
    expect(help).toContain('eval "$(katadojo completion zsh)"');
  });

  it('Should complete options as words', async () => {
    const fakeConsole: string[] = [];
    await command(spyConsole(fakeConsole)).parseAsync(['', '', '__complete', 'generate', '--provider', 'sw']);

    expect(fakeConsole).toEqual(['swkberlin']);
  });

  it('Should complete help options as words', async () => {
    const fakeConsole: string[] = [];
    await command(spyConsole(fakeConsole)).parseAsync(['', '', '__complete', 'slugs', '--h']);

    expect(fakeConsole).toEqual(['--help']);
  });

  it('Should complete an empty word', async () => {
    const fakeConsole: string[] = [];
    await command(spyConsole(fakeConsole)).parseAsync(['', '', '__complete', 'completion', '']);

    expect(fakeConsole).toEqual(['bash', 'zsh']);
  });

  it('Should hide the complete command from help', () => {
    expect(command(spyConsole()).helpInformation()).not.toContain('__complete');
  });
});
