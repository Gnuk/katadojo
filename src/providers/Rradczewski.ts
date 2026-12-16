import { FixedProvider } from '../Provider';

const REPOSITORY = 'github:rradczewski/kata-bootstraps';
const REF = 'main';

const LANGUAGES = [
  'clojure',
  'crystal',
  'csharp',
  'denojs',
  'elixir',
  'elm',
  'fsharp',
  'gleam',
  'golang',
  'haskell',
  'java',
  'kotlin',
  'nodejs',
  'php',
  'purescript',
  'python',
  'rescript',
  'ruby',
  'rust',
  'scala2',
  'scala3',
  'typescript',
];

export const rradczewski = new FixedProvider(
  'rradczewski',
  'https://github.com/rradczewski/kata-bootstraps, one template per language',
  Object.fromEntries(LANGUAGES.map((language) => [language, `${REPOSITORY}/${language}#${REF}`]))
);
