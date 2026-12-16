import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';

import { Templates, TemplatesProvider } from './Provider';

const ONE_DAY = 24 * 60 * 60 * 1000;

export interface CachedProviderOptions {
  fetchTemplates: () => Promise<Templates>;
  cacheDirectory?: () => string;
  now?: () => number;
  maxAge?: number;
}

interface CacheContent {
  fetchedAt: number;
  templates: Templates;
}

export const defaultCacheDirectory = (): string =>
  path.resolve(process.env.XDG_CACHE_HOME || path.resolve(os.homedir(), '.cache'), 'katadojo', 'providers');

const isCacheContent = (content: unknown): content is CacheContent => {
  if (typeof content !== 'object' || content === null) return false;
  const { fetchedAt, templates } = content as Partial<CacheContent>;
  return (
    typeof fetchedAt === 'number' &&
    typeof templates === 'object' &&
    templates !== null &&
    Object.values(templates).every((template) => typeof template === 'string')
  );
};

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export class CachedProvider extends TemplatesProvider {
  private readonly fetchTemplates: () => Promise<Templates>;
  private readonly cacheDirectory: () => string;
  private readonly now: () => number;
  private readonly maxAge: number;
  private loaded?: Promise<ReadonlyMap<string, string>>;

  constructor(
    name: string,
    description: string,
    { fetchTemplates, cacheDirectory = defaultCacheDirectory, now = Date.now, maxAge = ONE_DAY }: CachedProviderOptions
  ) {
    super(name, description);
    this.fetchTemplates = fetchTemplates;
    this.cacheDirectory = cacheDirectory;
    this.now = now;
    this.maxAge = maxAge;
  }

  protected templates(): Promise<ReadonlyMap<string, string>> {
    this.loaded ??= this.load().then((templates) => new Map(Object.entries(templates)));
    return this.loaded;
  }

  private async load(): Promise<Templates> {
    const cached = await this.readCache();
    if (cached !== undefined && this.now() - cached.fetchedAt < this.maxAge) {
      return cached.templates;
    }
    try {
      const templates = await this.fetchTemplates();
      await this.writeCache({ fetchedAt: this.now(), templates });
      return templates;
    } catch (error) {
      if (cached !== undefined) return cached.templates;
      throw new Error(`Cannot list the ${this.name} templates: ${errorMessage(error)}`);
    }
  }

  private cacheFile(): string {
    return path.resolve(this.cacheDirectory(), `${this.name}.json`);
  }

  private async readCache(): Promise<CacheContent | undefined> {
    try {
      const content: unknown = JSON.parse(await fs.readFile(this.cacheFile(), 'utf8'));
      return isCacheContent(content) ? content : undefined;
    } catch {
      return undefined;
    }
  }

  private async writeCache(content: CacheContent): Promise<void> {
    try {
      await fs.mkdir(this.cacheDirectory(), { recursive: true });
      await fs.writeFile(this.cacheFile(), JSON.stringify(content));
    } catch {
      // The templates are still usable, they will only be fetched again next time.
    }
  }
}
