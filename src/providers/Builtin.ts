import { FixedProvider } from '../Provider';

const TS_JEST = 'github:Gnuk/template-ts-kata#master';
const TS_VITEST = 'github:Gnuk/template-ts-vite-kata#main';
const PYTHON = 'github:Gnuk/template-python-kata#main';

export const builtin = new FixedProvider('builtin', "katadojo's own templates", {
  ['ts-jest']: TS_JEST,
  ['ts-vitest']: TS_VITEST,
  ['py']: PYTHON,
  ['php']: 'github:Gnuk/template-php-kata#main',
  ['java']: 'github:cvirieux/template-java-kata#main',
  ['ts']: TS_JEST,
  ['ts-vite']: TS_VITEST,
  ['typescript']: TS_JEST,
  ['python']: PYTHON,
});
