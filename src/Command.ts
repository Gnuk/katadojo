import { Command } from 'commander';

import { COMPLETE_COMMAND, complete, completionScript, SHELLS } from './Completion';
import { Generator } from './Generator';
import { Name } from './Name';
import { DEFAULT_PROVIDER, Providers } from './Providers';
import { slugLines } from './SlugLines';

interface ProviderOptions {
  provider: string;
}

const PROVIDER_FLAGS = '-p, --provider <provider>';
const PROVIDER_DESCRIPTION = 'template provider, see the providers command';

const COMPLETION_INSTALLATION = `
Enable it by adding the matching line to your shell configuration:
  # ~/.bashrc
  eval "$(katadojo completion bash)"

  # ~/.zshrc, after compinit
  eval "$(katadojo completion zsh)"`;

export const command = (show: (...messages: string[]) => unknown): Command => {
  const program = new Command().enablePositionalOptions();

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
      slugLines(await Providers.of(provider).slugGroups()).forEach((line) => show(line));
    });

  program
    .command('providers')
    .description('list template providers')
    .action(() => {
      Providers.all().forEach(({ name, description }) => {
        show(`${name}${name === DEFAULT_PROVIDER ? ' (default)' : ''}: ${description}`);
      });
    });

  program
    .command('completion')
    .description(`set up Tab completion (${SHELLS.join(', ')})`)
    .argument('<shell>', `shell to complete: ${SHELLS.join(', ')}`)
    .addHelpText('after', COMPLETION_INSTALLATION)
    .action((shell: string) => {
      show(completionScript(shell).trimEnd());
    });

  program
    .command(COMPLETE_COMMAND, { hidden: true })
    .argument('[words...]', 'words typed after katadojo, the last one being completed')
    .helpOption(false)
    .passThroughOptions()
    .action(async (words: string[]) => {
      (await complete(words)).forEach((candidate) => show(candidate));
    });

  return program;
};
