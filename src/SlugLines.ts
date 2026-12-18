import { SlugGroup } from './Provider';

const GAP = 2;

const hasAliases = ({ aliases }: SlugGroup): boolean => aliases.length > 0;

const aliasColumn = (groups: readonly SlugGroup[]): number =>
  Math.max(0, ...groups.filter(hasAliases).map(({ slug }) => slug.length)) + GAP;

const slugLine =
  (column: number) =>
  (group: SlugGroup): string => {
    if (!hasAliases(group)) {
      return group.slug;
    }
    return `${group.slug.padEnd(column)}(${group.aliases.join(', ')})`;
  };

export const slugLines = (groups: readonly SlugGroup[]): string[] => groups.map(slugLine(aliasColumn(groups)));
