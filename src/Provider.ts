import { Kata } from './Kata';

export interface Provider {
  readonly name: string;
  readonly description: string;
  slugs(): Promise<string[]>;
  kata(slug: string): Promise<Kata>;
}

export class FixedProvider implements Provider {
  private readonly templates: ReadonlyMap<string, string>;

  constructor(readonly name: string, readonly description: string, templates: Record<string, string>) {
    this.templates = new Map(Object.entries(templates));
  }

  async slugs(): Promise<string[]> {
    return [...this.templates.keys()];
  }

  async kata(slug: string): Promise<Kata> {
    const trimSlug = slug.trim();
    const template = this.templates.get(trimSlug);
    if (template === undefined) {
      throw new Error(`The slug "${trimSlug}" is not in the ${this.name} slugs: ${(await this.slugs()).join(', ')}`);
    }
    return Kata.of(trimSlug, template);
  }
}
