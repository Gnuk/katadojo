import { DEFAULT_PROVIDER, Providers } from './Providers';

export const COMPLETE_COMMAND = '__complete';

const SUBCOMMANDS = ['generate', 'slugs', 'providers', 'completion', 'help'];
const PROVIDER_FLAGS = ['-p', '--provider'];
const PROVIDER_SUBCOMMANDS = ['generate', 'slugs'];

const SCRIPTS: Record<string, string> = {
  bash: `_katadojo_completion() {
  local IFS=$'\\n'
  COMPREPLY=($(katadojo ${COMPLETE_COMMAND} "\${COMP_WORDS[@]:1:COMP_CWORD}" 2>/dev/null))
}
complete -o default -F _katadojo_completion katadojo
`,
  zsh: `_katadojo_completion() {
  local -a candidates
  candidates=("\${(@f)$(katadojo ${COMPLETE_COMMAND} "\${(@)words[2,CURRENT]}" 2>/dev/null)}")
  if [[ -n "\${candidates[1]}" ]]; then
    compadd -a candidates
  else
    _files
  fi
}
compdef _katadojo_completion katadojo
`,
};

export const SHELLS = Object.keys(SCRIPTS);

export const completionScript = (shell: string): string => {
  const script = SCRIPTS[shell.trim().toLowerCase()];
  if (script === undefined) {
    throw new Error(`The shell "${shell}" is not in the supported shells: ${SHELLS.join(', ')}`);
  }
  return script;
};

const providerOf = (words: readonly string[]): string => {
  const flagIndex = words.findIndex((word) => PROVIDER_FLAGS.includes(word));
  return words[flagIndex + 1] ?? DEFAULT_PROVIDER;
};

const positionals = (words: readonly string[]): string[] =>
  words.filter((word, index) => !word.startsWith('-') && !PROVIDER_FLAGS.includes(words[index - 1]));

const slugsOf = async (provider: string): Promise<string[]> => {
  try {
    return await Providers.of(provider).slugs();
  } catch {
    return [];
  }
};

const options = (subcommand: string): string[] => (PROVIDER_SUBCOMMANDS.includes(subcommand) ? ['--provider', '--help'] : ['--help']);

const candidates = async (previous: readonly string[], current: string): Promise<string[]> => {
  const [subcommand, ...words] = previous;
  if (subcommand === undefined) return SUBCOMMANDS;
  const providerCommand = PROVIDER_SUBCOMMANDS.includes(subcommand);
  if (providerCommand && PROVIDER_FLAGS.includes(words[words.length - 1])) {
    return Providers.all().map(({ name }) => name);
  }
  if (current.startsWith('-')) return options(subcommand);
  const arguments_ = positionals(words);
  if (subcommand === 'generate' && arguments_.length === 0) return slugsOf(providerOf(words));
  if (subcommand === 'completion' && arguments_.length === 0) return SHELLS;
  if (subcommand === 'help' && arguments_.length === 0) return SUBCOMMANDS;
  return [];
};

/**
 * Suggests what may follow the words typed after `katadojo`, the last one being the word under completion.
 */
export const complete = async (words: readonly string[]): Promise<string[]> => {
  const current = words[words.length - 1] ?? '';
  const found = await candidates(words.slice(0, -1), current);
  return found.filter((candidate) => candidate.startsWith(current));
};
