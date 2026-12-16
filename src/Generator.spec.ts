import * as path from 'path';

import * as fse from 'fs-extra';
import { CheckRepoActions, simpleGit } from 'simple-git';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { Generator } from './Generator';
import { Name } from './Name';
import { expectToBeADir, expectToBeAFile } from './Path.fixture';
import { Providers } from './Providers';

const GENERATED = path.resolve(__dirname, 'generated-generator');
const CACHE = path.resolve(__dirname, 'generated-generator-cache');
const UNREACHABLE_GITHUB = 'http://127.0.0.1:9';

const generatedPath =
  (name: string) =>
  (...paths: string[]): string =>
    path.resolve(GENERATED, `${name}-example`, ...paths);

const generation = async (slug: string, provider = 'builtin'): Promise<Generator> =>
  Generator.of({ kata: await Providers.of(provider).kata(slug), name: Name.of(`${slug}-example`), pathname: GENERATED });

const expectProviderGeneration = async (provider: string, slug: string, ...files: string[]): Promise<void> => {
  await (await generation(slug, provider)).generate();

  const generationPath = generatedPath(slug);
  expectToBeADir(generationPath());
  files.map((pathname) => generationPath(pathname)).forEach(expectToBeAFile);
};

const expectGeneration = async (slug: string, ...files: string[]): Promise<void> => expectProviderGeneration('builtin', slug, ...files);

describe('Generator', () => {
  const xdgCacheHome = process.env.XDG_CACHE_HOME;

  beforeAll(() => {
    fse.removeSync(CACHE);
    process.env.XDG_CACHE_HOME = CACHE;
  });
  beforeEach(() => fse.removeSync(GENERATED));
  afterEach(() => delete process.env.GIGET_GITHUB_URL);
  afterAll(() => {
    process.env.XDG_CACHE_HOME = xdgCacheHome;
    if (xdgCacheHome === undefined) delete process.env.XDG_CACHE_HOME;
    fse.removeSync(GENERATED);
    fse.removeSync(CACHE);
  });

  it('Should clone ts template', async () => await expectGeneration('ts', 'package.json', 'jest.config.js'));
  it('Should clone python template', async () => await expectGeneration('python', 'Pipfile'));
  it('Should clone ts-vite template', async () => await expectGeneration('ts-vite', 'package.json'));
  it('Should clone php template', async () => await expectGeneration('php', 'composer.json', 'phpunit.xml'));
  it('Should download a rradczewski template', async () => await expectProviderGeneration('rradczewski', 'python', 'Pipfile'));
  it('Should download a swkberlin template', async () => await expectProviderGeneration('swkberlin', 'python-pytest', 'requirements.txt'));

  it('Should generate a git repository without the template history', async () => {
    await (await generation('ts')).generate();

    const git = simpleGit(generatedPath('ts')());
    expect(await git.checkIsRepo(CheckRepoActions.IS_REPO_ROOT)).toBe(true);
    await expect(git.revparse(['HEAD'])).rejects.toThrow();
  });

  it('Should generate again offline from an already downloaded template', async () => {
    await (await generation('ts')).generate();
    fse.removeSync(GENERATED);
    process.env.GIGET_GITHUB_URL = UNREACHABLE_GITHUB;

    await expectGeneration('ts', 'package.json', 'jest.config.js');
  });

  it('Should not generate offline a template never downloaded', async () => {
    fse.removeSync(CACHE);
    process.env.GIGET_GITHUB_URL = UNREACHABLE_GITHUB;

    await expect((await generation('php')).generate()).rejects.toThrow();
  });
});
