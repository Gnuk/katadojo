import * as path from 'path';

import * as fse from 'fs-extra';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { CachedProvider, defaultCacheDirectory } from './CachedProvider';
import { Templates } from './Provider';

const CACHE = path.resolve(__dirname, 'generated-provider-cache');
const ONE_HOUR = 60 * 60 * 1000;

const TEMPLATES = { rust: 'github:example/kata#rust' };

interface FakeSource {
  calls: number;
  fetchTemplates: () => Promise<Templates>;
}

const source = (templates: Templates): FakeSource => {
  const fake: FakeSource = {
    calls: 0,
    fetchTemplates: async () => {
      fake.calls++;
      return templates;
    },
  };
  return fake;
};

const offline = (): FakeSource => {
  const fake: FakeSource = {
    calls: 0,
    fetchTemplates: async () => {
      fake.calls++;
      throw new Error('network unreachable');
    },
  };
  return fake;
};

const provider = (fake: FakeSource, now = 0): CachedProvider =>
  new CachedProvider('example', 'example provider', { fetchTemplates: fake.fetchTemplates, cacheDirectory: () => CACHE, now: () => now });

describe('CachedProvider', () => {
  beforeEach(() => fse.removeSync(CACHE));
  afterAll(() => fse.removeSync(CACHE));

  it('Should list fetched templates', async () => {
    expect(await provider(source(TEMPLATES)).slugs()).toEqual(['rust']);
  });

  it('Should get a fetched template', async () => {
    expect((await provider(source(TEMPLATES)).kata(' rust\n')).template).toBe('github:example/kata#rust');
  });

  it('Should not get a template missing from the source', async () => {
    await expect(provider(source(TEMPLATES)).kata('gleam')).rejects.toThrowError('The slug "gleam" is not in the example slugs: rust');
  });

  it('Should fetch only once per run', async () => {
    const fake = source(TEMPLATES);
    const cached = provider(fake);

    await cached.slugs();
    await cached.kata('rust');

    expect(fake.calls).toBe(1);
  });

  it('Should list templates offline once fetched', async () => {
    await provider(source(TEMPLATES)).slugs();

    expect(await provider(offline(), 2 * 24 * ONE_HOUR).slugs()).toEqual(['rust']);
  });

  it('Should use a recent cache without fetching', async () => {
    await provider(source(TEMPLATES)).slugs();
    const fake = source({ gleam: 'github:example/kata#gleam' });

    expect(await provider(fake, ONE_HOUR).slugs()).toEqual(['rust']);
    expect(fake.calls).toBe(0);
  });

  it('Should fetch again a stale cache to get new templates', async () => {
    await provider(source(TEMPLATES)).slugs();

    expect(await provider(source({ ...TEMPLATES, gleam: 'github:example/kata#gleam' }), 25 * ONE_HOUR).slugs()).toEqual(['rust', 'gleam']);
  });

  it('Should not list templates offline never fetched', async () => {
    await expect(provider(offline()).slugs()).rejects.toThrowError('Cannot list the example templates: network unreachable');
  });

  it('Should fetch again from a corrupted cache', async () => {
    fse.outputFileSync(path.resolve(CACHE, 'example.json'), '{not json');

    expect(await provider(source(TEMPLATES)).slugs()).toEqual(['rust']);
  });

  it('Should still list templates when the cache cannot be written', async () => {
    fse.outputFileSync(CACHE, 'a file, not a directory');

    expect(await provider(source(TEMPLATES)).slugs()).toEqual(['rust']);
  });

  describe('default cache directory', () => {
    const xdgCacheHome = process.env.XDG_CACHE_HOME;
    afterAll(() => {
      process.env.XDG_CACHE_HOME = xdgCacheHome;
      if (xdgCacheHome === undefined) delete process.env.XDG_CACHE_HOME;
    });

    it('Should follow XDG_CACHE_HOME', () => {
      process.env.XDG_CACHE_HOME = '/tmp/xdg';

      expect(defaultCacheDirectory()).toBe(path.resolve('/tmp/xdg/katadojo/providers'));
    });

    it('Should default to the home cache', () => {
      delete process.env.XDG_CACHE_HOME;

      expect(defaultCacheDirectory()).toMatch(/\.cache[/\\]katadojo[/\\]providers$/);
    });
  });
});
