import { describe, expect, it } from 'vitest';

import { swkberlinTemplates, TreeEntry } from './SwkBerlin';

const blob = (path: string): TreeEntry => ({ path, type: 'blob' });
const tree = (path: string): TreeEntry => ({ path, type: 'tree' });

const TREE: TreeEntry[] = [
  blob('README.md'),
  tree('.github'),
  tree('.github/workflows'),
  tree('dart'),
  tree('dart/dart_test'),
  blob('dart/dart_test/pubspec.yaml'),
  tree('java'),
  blob('java/.gitignore'),
  blob('java/README.md'),
  tree('java/.scripts'),
  tree('java/junit5'),
  blob('java/junit5/pom.xml'),
  tree('java/junit5/src'),
  tree('rust'),
  blob('rust/README.md'),
  blob('rust/Cargo.toml'),
  tree('rust/src'),
  tree('swift'),
  tree('swift/KataQuick'),
  tree('csharp'),
  tree('csharp/dotnet-XUnit'),
  tree('csharp/dotnet-core'),
];

describe('swkberlin templates', () => {
  it('Should have language and language/framework folders as templates', () => {
    expect(swkberlinTemplates(TREE)).toEqual({
      'csharp-dotnet-core': 'github:swkBerlin/kata-bootstraps/csharp/dotnet-core#master',
      'csharp-dotnet-xunit': 'github:swkBerlin/kata-bootstraps/csharp/dotnet-XUnit#master',
      'dart-dart-test': 'github:swkBerlin/kata-bootstraps/dart/dart_test#master',
      'java-junit5': 'github:swkBerlin/kata-bootstraps/java/junit5#master',
      rust: 'github:swkBerlin/kata-bootstraps/rust#master',
      'swift-kataquick': 'github:swkBerlin/kata-bootstraps/swift/KataQuick#master',
    });
  });

  it('Should sort templates by slug', () => {
    expect(Object.keys(swkberlinTemplates(TREE))).toEqual([
      'csharp-dotnet-core',
      'csharp-dotnet-xunit',
      'dart-dart-test',
      'java-junit5',
      'rust',
      'swift-kataquick',
    ]);
  });

  it('Should have no template from an empty tree', () => {
    expect(swkberlinTemplates([])).toEqual({});
  });
});
