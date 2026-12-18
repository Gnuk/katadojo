import { Kata } from './Kata';

export type Templates = Record<string, string>;

export interface SlugGroup {
  readonly slug: string;
  readonly aliases: readonly string[];
}

export interface Provider {
  readonly name: string;
  readonly description: string;
  slugs(): Promise<string[]>;
  slugGroups(): Promise<SlugGroup[]>;
  kata(slug: string): Promise<Kata>;
}

export abstract class TemplatesProvider implements Provider {
  protected constructor(readonly name: string, readonly description: string) {}

  protected abstract templates(): Promise<ReadonlyMap<string, string>>;

  async slugs(): Promise<string[]> {
    return [...(await this.templates()).keys()];
  }

  async slugGroups(): Promise<SlugGroup[]> {
    const entries = [...(await this.templates())];
    const slugsOf = (template: string): string[] => entries.filter(([, candidate]) => candidate === template).map(([slug]) => slug);
    return [...new Set(entries.map(([, template]) => template))].map((template) => {
      const [slug, ...aliases] = slugsOf(template);
      return { slug, aliases };
    });
  }

  async kata(slug: string): Promise<Kata> {
    const trimSlug = slug.trim();
    const templates = await this.templates();
    const template = templates.get(trimSlug);
    if (template === undefined) {
      throw new Error(`The slug "${trimSlug}" is not in the ${this.name} slugs: ${[...templates.keys()].join(', ')}`);
    }
    return Kata.of(trimSlug, template);
  }
}

export class FixedProvider extends TemplatesProvider {
  private readonly fixedTemplates: ReadonlyMap<string, string>;

  constructor(name: string, description: string, templates: Templates) {
    super(name, description);
    this.fixedTemplates = new Map(Object.entries(templates));
  }

  protected async templates(): Promise<ReadonlyMap<string, string>> {
    return this.fixedTemplates;
  }
}
