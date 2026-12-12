import rawDb from './clinicalDatabase.json';
import type { ClinicalDatabase } from '../types/clinical';
import { mergeClinicalDatabases } from '../utils/clinicalLogic';

type ViteImportMeta = ImportMeta & {
  glob?: (
    pattern: string,
    opts: { eager: boolean }
  ) => Record<string, { default?: Partial<ClinicalDatabase> } | Partial<ClinicalDatabase>>;
};

function loadBundledExpansions(): ClinicalDatabase {
  const empty: ClinicalDatabase = { medications: [], protocols: [], evolutions: [] };
  const meta = import.meta as ViteImportMeta;
  if (typeof meta.glob !== 'function') {
    return empty;
  }

  const modules = meta.glob('./expansions/*.json', { eager: true });
  let combined = empty;

  Object.keys(modules)
    .sort()
    .forEach((filePath) => {
      const mod = modules[filePath];
      const data = (
        typeof mod === 'object' && mod !== null && 'default' in mod && mod.default
          ? mod.default
          : mod
      ) as Partial<ClinicalDatabase> | undefined;
      if (!data) return;
      const normalizedPack: ClinicalDatabase = {
        medications: Array.isArray(data.medications) ? data.medications : [],
        protocols: Array.isArray(data.protocols) ? data.protocols : [],
        evolutions: Array.isArray(data.evolutions) ? data.evolutions : [],
      };
      combined = mergeClinicalDatabases(combined, normalizedPack, 'merge').nextDb;
    });

  return combined;
}

export const BUNDLED_EXPANSIONS: ClinicalDatabase = loadBundledExpansions();

export const INITIAL_CLINICAL_DATABASE: ClinicalDatabase = mergeClinicalDatabases(
  rawDb as ClinicalDatabase,
  BUNDLED_EXPANSIONS,
  'merge'
).nextDb;
