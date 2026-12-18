import { describe, expect, it } from 'vitest';

import { swkberlinFetcher, swkberlinTemplates, TreeEntry } from './SwkBerlin';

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

interface Request {
  url: string;
  headers: Record<string, string>;
}

const RATE_LIMITED = new Response('{"message":"API rate limit exceeded"}', {
  status: 403,
  statusText: 'rate limit exceeded',
  headers: { 'x-ratelimit-remaining': '0' },
});

const fakeFetch = (response: () => Response) => {
  const requests: Request[] = [];
  const fetcher = async (url: string, { headers }: { headers: Record<string, string> }): Promise<Response> => {
    requests.push({ url, headers });
    return response();
  };
  return { requests, fetcher };
};

const treeResponse = (): Response => new Response(JSON.stringify({ tree: TREE }));

describe('swkberlin fetcher', () => {
  it('Should list templates from the repository tree', async () => {
    const { requests, fetcher } = fakeFetch(treeResponse);

    expect(await swkberlinFetcher(fetcher, {})()).toEqual(swkberlinTemplates(TREE));
    expect(requests[0].url).toBe('https://api.github.com/repos/swkBerlin/kata-bootstraps/git/trees/master?recursive=1');
  });

  it('Should call GitHub anonymously without token', async () => {
    const { requests, fetcher } = fakeFetch(treeResponse);

    await swkberlinFetcher(fetcher, { GITHUB_TOKEN: ' ' })();

    expect(requests[0].headers).not.toHaveProperty('Authorization');
  });

  it('Should send the GITHUB_TOKEN', async () => {
    const { requests, fetcher } = fakeFetch(treeResponse);

    await swkberlinFetcher(fetcher, { GITHUB_TOKEN: 'github-token', GIGET_AUTH: 'giget-token' })();

    expect(requests[0].headers.Authorization).toBe('Bearer github-token');
  });

  it('Should send the GIGET_AUTH token', async () => {
    const { requests, fetcher } = fakeFetch(treeResponse);

    await swkberlinFetcher(fetcher, { GIGET_AUTH: 'giget-token' })();

    expect(requests[0].headers.Authorization).toBe('Bearer giget-token');
  });

  it('Should explain how to get around the anonymous rate limit', async () => {
    const { fetcher } = fakeFetch(() => RATE_LIMITED.clone());

    await expect(swkberlinFetcher(fetcher, {})()).rejects.toThrowError(
      'GitHub answered 403 rate limit exceeded, anonymous requests are limited to 60 per hour per IP address: set GITHUB_TOKEN (or GIGET_AUTH) to a GitHub token to raise this limit'
    );
  });

  it('Should tell to wait when the token reached its rate limit', async () => {
    const { fetcher } = fakeFetch(() => RATE_LIMITED.clone());

    await expect(swkberlinFetcher(fetcher, { GITHUB_TOKEN: 'github-token' })()).rejects.toThrowError(
      'GitHub answered 403 rate limit exceeded, the GitHub token has reached its rate limit, try again later'
    );
  });

  it('Should give the GitHub answer for other failures', async () => {
    const { fetcher } = fakeFetch(() => new Response('', { status: 404, statusText: 'Not Found' }));

    await expect(swkberlinFetcher(fetcher, {})()).rejects.toThrowError(/^GitHub answered 404 Not Found$/);
  });
});
