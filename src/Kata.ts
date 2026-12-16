export class Kata {
  private constructor(readonly slug: string, readonly template: string) {}

  static of(slug: string, template: string): Kata {
    return new Kata(slug, template);
  }
}
