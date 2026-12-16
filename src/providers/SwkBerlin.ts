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

const fetchTemplates = async (): Promise<Templates> => {
  const response = await fetch(`https://api.github.com/repos/${REPOSITORY}/git/trees/${REF}?recursive=1`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status} ${response.statusText}`);
  }
  const { tree } = (await response.json()) as { tree: TreeEntry[] };
  return swkberlinTemplates(tree);
};

export const swkberlin = new CachedProvider('swkberlin', `https://github.com/${REPOSITORY}, several test frameworks per language`, {
  fetchTemplates,
});
