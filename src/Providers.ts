import { Provider } from './Provider';
import { builtin } from './providers/Builtin';
import { rradczewski } from './providers/Rradczewski';
import { swkberlin } from './providers/SwkBerlin';

const PROVIDERS: readonly Provider[] = [builtin, rradczewski, swkberlin];

export const DEFAULT_PROVIDER = builtin.name;

const names = (): string => PROVIDERS.map(({ name }) => name).join(', ');

export const Providers = {
  all(): readonly Provider[] {
    return PROVIDERS;
  },

  of(name: string): Provider {
    const normalizedName = name.trim().toLowerCase();
    const provider = PROVIDERS.find((candidate) => candidate.name === normalizedName);
    if (provider === undefined) {
      throw new Error(`The provider "${normalizedName}" is not in the providers: ${names()}`);
    }
    return provider;
  },
};
