import { describe, expect, it } from 'vitest';

import { Name } from './Name';

describe('Name', () => {
  it.each(['', ' ', '\t', '\n', '\r\n '])('Should not build without name: "%s"', (name) =>
    expect(() => Name.of(name)).toThrowError('The name is empty')
  );

  it.each([
    ['example', 'example'],
    ['dashed-example', 'dashed-example'],
    ['trim-example', '\t\ntrim-example '],
    ['a', 'a'],
    ['kata-2', 'kata-2'],
    ['scala3', 'scala3'],
    ['bowling-v2', 'bowling-v2'],
    ['2048', '2048'],
    ['1', '1'],
  ])('Should get %s build with %s', (expected, actual) => expect(Name.of(actual).get()).toBe(expected));

  it.each(['à', 'A', 'Upper-case', '-', '-a', 'a-', 'a--b', 'a b', 'a_b', '-starting-with-dash', 'ending-with-dash-'])(
    'Should not accept "%s"',
    (name) => expect(() => Name.of(name)).toThrowError(`The name "${name}" is not in ASCII kebab-case`)
  );
});
