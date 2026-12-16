import { simpleGit } from 'simple-git';

import { CachedProvider } from '../CachedProvider';
import { Templates } from '../Provider';

const REPOSITORY = 'rradczewski/kata-bootstraps';
const EXCLUDED_BRANCHES = [/^main$/, /^gh-pages$/, /^renovate\//, /^stage\//];

const HEAD_PREFIX = 'refs/heads/';

export const rradczewskiTemplates = (lsRemoteHeads: string): Templates =>
  Object.fromEntries(
    lsRemoteHeads
      .split('\n')
      .map((line) => line.trim().split(/\s+/)[1])
      .filter((ref): ref is string => ref !== undefined && ref.startsWith(HEAD_PREFIX))
      .map((ref) => ref.slice(HEAD_PREFIX.length))
      .filter((branch) => !EXCLUDED_BRANCHES.some((excluded) => excluded.test(branch)))
      .sort()
      .map((branch) => [branch, `github:${REPOSITORY}#${branch}`])
  );

const fetchTemplates = async (): Promise<Templates> =>
  rradczewskiTemplates(await simpleGit().listRemote(['--heads', `https://github.com/${REPOSITORY}.git`]));

export const rradczewski = new CachedProvider('rradczewski', `https://github.com/${REPOSITORY}, one template per language`, {
  fetchTemplates,
});
