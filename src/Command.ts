import { Command } from 'commander';

import { Generator } from './Generator';
import { Name } from './Name';
import { DEFAULT_PROVIDER, Providers } from './Providers';

interface ProviderOptions {
  provider: string;
}

const PROVIDER_FLAGS = '-p, --provider <provider>';
const PROVIDER_DESCRIPTION = 'template provider, see the providers command';

export const command = (show: (...messages: string[]) => unknown): Command => {
  const program = new Command();

  program
    .command('generate')
    .description('generate a kata template')
    .argument('<slug>', 'kata slug, see the slugs command')
    .argument('<name>', 'name as ASCII kebab-case')
    .argument('[destination]', 'destination directory', './')
    .option(PROVIDER_FLAGS, PROVIDER_DESCRIPTION, DEFAULT_PROVIDER)
    .action(async (slug: string, name: string, destination: string, { provider }: ProviderOptions) => {
      const validName = Name.of(name);
      const kata = await Providers.of(provider).kata(slug);
      await Generator.of({ kata, name: validName, pathname: destination }).generate();
    });

  program
    .command('slugs')
    .description('list kata slugs of a provider')
    .option(PROVIDER_FLAGS, PROVIDER_DESCRIPTION, DEFAULT_PROVIDER)
    .action(async ({ provider }: ProviderOptions) => {
      const slugs = await Providers.of(provider).slugs();
      show(`Available slugs are: ${slugs.join(', ')}`);
    });

  program
    .command('providers')
    .description('list template providers')
    .action(() => {
      Providers.all().forEach(({ name, description }) => {
        show(`${name}${name === DEFAULT_PROVIDER ? ' (default)' : ''}: ${description}`);
      });
    });

  return program;
};
