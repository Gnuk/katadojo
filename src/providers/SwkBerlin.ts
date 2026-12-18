import { CachedProvider } from '../CachedProvider';
import { Templates } from '../Provider';

const REPOSITORY = 'swkBerlin/kata-bootstraps';
const REF = 'master';
const NOT_TEMPLATE_FILES = ['README.md', '.gitignore'];

export interface TreeEntry {
  path: string;
  type: string;
}

const isHidden = (name: string): boolean => name.startsWith('.');

const toSlug = (folder: string): string => folder.toLowerCase().replace(/[/_]/g, '-');

const templateFolders = (tree: readonly TreeEntry[]): string[] => {
  const languages = tree.filter(({ path, type }) => type === 'tree' && !path.includes('/') && !isHidden(path)).map(({ path }) => path);
  const children = (language: string): TreeEntry[] =>
    tree.filter(({ path }) => path.startsWith(`${language}/`) && !path.slice(language.length + 1).includes('/'));
  const name = ({ path }: TreeEntry): string => path.slice(path.lastIndexOf('/') + 1);

  return languages.flatMap((language) => {
    const entries = children(language);
    const isTemplate = entries.some((entry) => entry.type === 'blob' && !NOT_TEMPLATE_FILES.includes(name(entry)));
    if (isTemplate) return [language];
    return entries.filter((entry) => entry.type === 'tree' && !isHidden(name(entry))).map(({ path }) => path);
  });
};

export const swkberlinTemplates = (tree: readonly TreeEntry[]): Templates =>
  Object.fromEntries(
    templateFolders(tree)
      .map((folder): [string, string] => [toSlug(folder), `github:${REPOSITORY}/${folder}#${REF}`])
      .sort(([slug], [other]) => slug.localeCompare(other))
  );

type Fetch = (url: string, init: { headers: Record<string, string> }) => Promise<Response>;
type Environment = Readonly<Record<string, string | undefined>>;

const TOKEN_VARIABLES = ['GITHUB_TOKEN', 'GIGET_AUTH'];

const githubToken = (env: Environment): string | undefined =>
  TOKEN_VARIABLES.map((variable) => env[variable]?.trim()).find((token) => token !== undefined && token !== '');

const isRateLimited = (response: Response): boolean =>
  (response.status === 403 || response.status === 429) &&
  (response.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(response.statusText));

const failure = (response: Response, authenticated: boolean): Error => {
  const answer = `GitHub answered ${response.status} ${response.statusText}`.trim();
  if (!isRateLimited(response)) return new Error(answer);
  if (authenticated) return new Error(`${answer}, the GitHub token has reached its rate limit, try again later`);
  return new Error(
    `${answer}, anonymous requests are limited to 60 per hour per IP address: set GITHUB_TOKEN (or GIGET_AUTH) to a GitHub token to raise this limit`
  );
};

export const swkberlinFetcher =
  (fetcher: Fetch = fetch, env: Environment = process.env) =>
  async (): Promise<Templates> => {
    const token = githubToken(env);
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (token !== undefined) headers.Authorization = `Bearer ${token}`;
    const response = await fetcher(`https://api.github.com/repos/${REPOSITORY}/git/trees/${REF}?recursive=1`, { headers });
    if (!response.ok) {
      throw failure(response, token !== undefined);
    }
    const { tree } = (await response.json()) as { tree: TreeEntry[] };
    return swkberlinTemplates(tree);
  };

export const swkberlin = new CachedProvider('swkberlin', `https://github.com/${REPOSITORY}, several test frameworks per language`, {
  fetchTemplates: swkberlinFetcher(),
});
