import { FixedProvider } from '../Provider';

const REPOSITORY = 'github:swkBerlin/kata-bootstraps';
const REF = 'master';

const FOLDERS = [
  'clojure/deps-cli',
  'clojure/lein',
  'cpp/googlemock',
  'crystal/spectator',
  'csharp/dotnet',
  'csharp/dotnet-core',
  'csharp/dotnet-core3',
  'csharp/dotnet-core5',
  'csharp/dotnet-XUnit',
  'csharp/dotnet6',
  'd/silly',
  'd/unit-threaded',
  'dart/dart_test',
  'elixir',
  'fsharp/dotnet',
  'fsharp/dotnet-core5',
  'go/ginkgo',
  'go/testify',
  'haskell/hspec',
  'haskell/hunit',
  'java/cucumber',
  'java/fitnesse',
  'java/hamcrest',
  'java/hue4j5',
  'java/jqwik',
  'java/junit4',
  'java/junit5',
  'java/spock',
  'java/truth',
  'js/jasmine',
  'js/jasmine-node',
  'js/jest-tests',
  'js/mocha-tests',
  'js/node-test',
  'js/vitest',
  'kotlin/junit',
  'kotlin/kotest',
  'kotlin/spek',
  'kotlin/spock',
  'php',
  'python/codewars',
  'python/pytest',
  'python/unittest',
  'rescript',
  'ruby/minitest',
  'ruby/rspec',
  'rust',
  'scala/scalatest',
  'scala/scalatest-with-cats',
  'swift/KataQuick',
  'swift/KataXCTest',
  'ts/typescript-jest',
  'ts/typescript-jest-fast-check',
];

const toSlug = (folder: string): string => folder.toLowerCase().replace(/[/_]/g, '-');

export const swkberlin = new FixedProvider(
  'swkberlin',
  'https://github.com/swkBerlin/kata-bootstraps, several test frameworks per language',
  Object.fromEntries(FOLDERS.map((folder) => [toSlug(folder), `${REPOSITORY}/${folder}#${REF}`]))
);
