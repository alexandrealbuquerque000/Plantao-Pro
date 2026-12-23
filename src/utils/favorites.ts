import { useMemo, useSyncExternalStore } from 'react';

/**
 * Favoritos locais do Plantão Pro.
 *
 * Somente IDs da base clínica oficial são guardados (medicação, protocolo
 * ou modelo de evolução) — nunca conteúdo clínico editado, nunca dado de
 * paciente. A base continua somente leitura: favoritar não
 * altera, importa nem exporta a base.
 *
 * Estado em memória é a fonte da verdade durante a sessão; o
 * localStorage guarda apenas a lista de IDs para sobreviver ao recarregar
 * a página no mesmo navegador/aparelho. Falha de armazenamento (cota,
 * modo privado, computador do hospital com perfil temporário) nunca
 * quebra a tela: o estado em memória segue funcionando.
 */

/** Tipo do item da base oficial ao qual o ID pertence. */
export type FavoriteKind = 'medication' | 'protocol' | 'evolution';

/** Referência leve a um item da base: só tipo + ID, sem conteúdo. */
export interface FavoriteRef {
  kind: FavoriteKind;
  id: string;
}

export const FAVORITES_STORAGE_KEY = 'plantaopro_favorites_v1';

const VALID_KINDS: ReadonlySet<string> = new Set([
  'medication',
  'protocol',
  'evolution',
]);

/** Chave estável de uma referência, útil como `key` no React. */
export function favoriteKey(ref: FavoriteRef): string {
  return `${ref.kind}:${ref.id}`;
}

function isValidRef(value: unknown): value is FavoriteRef {
  if (typeof value !== 'object' || value === null) return false;
  const ref = value as Record<string, unknown>;
  return (
    typeof ref.kind === 'string' &&
    VALID_KINDS.has(ref.kind) &&
    typeof ref.id === 'string' &&
    ref.id.trim().length > 0
  );
}

/**
 * Interpreta o JSON salvo, descartando qualquer entrada inválida ou
 * duplicada. Aceita também o formato enxuto `["medication:abc", ...]`
 * para tolerar versões futuras/antigas sem perder os favoritos.
 */
export function parseFavoriteRefs(raw: string | null): FavoriteRef[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const seen = new Set<string>();
  const refs: FavoriteRef[] = [];
  for (const entry of parsed) {
    let ref: FavoriteRef | null = null;
    if (isValidRef(entry)) {
      ref = { kind: entry.kind, id: entry.id };
    } else if (typeof entry === 'string') {
      const separator = entry.indexOf(':');
      if (separator > 0) {
        const candidate = {
          kind: entry.slice(0, separator),
          id: entry.slice(separator + 1),
        };
        if (isValidRef(candidate)) ref = candidate;
      }
    }
    if (!ref) continue;
    const key = favoriteKey(ref);
    if (seen.has(key)) continue;
    seen.add(key);
    refs.push(ref);
  }
  return refs;
}

function readStorage(key: string): FavoriteRef[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    return parseFavoriteRefs(localStorage.getItem(key));
  } catch {
    return [];
  }
}

function writeStorage(key: string, refs: readonly FavoriteRef[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(refs));
  } catch {
    // Cota/modo privado: mantém só em memória, sem interromper o plantão.
  }
}

type Listener = () => void;

/**
 * Loja mínima de favoritos:
 * lista imutável substituída a cada mudança, assinantes avisados e
 * persistência leve. A referência do snapshot só muda quando o conteúdo
 * muda, como o `useSyncExternalStore` exige.
 */
function createRefStore(storageKey: string) {
  let refs: FavoriteRef[] = readStorage(storageKey);
  const listeners = new Set<Listener>();
  let listeningToStorage = false;

  function notify(): void {
    for (const listener of listeners) listener();
  }

  function replace(next: FavoriteRef[], persist: boolean): void {
    refs = next;
    if (persist) writeStorage(storageKey, refs);
    notify();
  }

  // Outra aba do mesmo navegador alterou a lista: reflete aqui sem
  // regravar (evita eco entre abas).
  function ensureStorageListener(): void {
    if (listeningToStorage || typeof window === 'undefined') return;
    listeningToStorage = true;
    window.addEventListener('storage', (event) => {
      if (event.key !== storageKey) return;
      replace(parseFavoriteRefs(event.newValue), false);
    });
  }

  return {
    getSnapshot(): readonly FavoriteRef[] {
      return refs;
    },
    subscribe(listener: Listener): () => void {
      ensureStorageListener();
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    has(kind: FavoriteKind, id: string): boolean {
      return refs.some((ref) => ref.kind === kind && ref.id === id);
    },
    /** Adiciona no início (mais recente primeiro). Retorna se mudou. */
    add(kind: FavoriteKind, id: string): boolean {
      if (!id || this.has(kind, id)) return false;
      replace([{ kind, id }, ...refs], true);
      return true;
    },
    remove(kind: FavoriteKind, id: string): boolean {
      const next = refs.filter(
        (ref) => !(ref.kind === kind && ref.id === id)
      );
      if (next.length === refs.length) return false;
      replace(next, true);
      return true;
    },
    /** Alterna e retorna o novo estado (true = presente). */
    toggle(kind: FavoriteKind, id: string): boolean {
      if (this.has(kind, id)) {
        this.remove(kind, id);
        return false;
      }
      this.add(kind, id);
      return this.has(kind, id);
    },
    clear(kind?: FavoriteKind): void {
      const next = kind ? refs.filter((ref) => ref.kind !== kind) : [];
      if (next.length === refs.length) return;
      replace(next, true);
    },
    list(kind?: FavoriteKind): FavoriteRef[] {
      const filtered = kind
        ? refs.filter((ref) => ref.kind === kind)
        : refs;
      return filtered.map((ref) => ({ ...ref }));
    },
    ids(kind: FavoriteKind): string[] {
      return refs.filter((ref) => ref.kind === kind).map((ref) => ref.id);
    },
  };
}

const favoritesStore = createRefStore(FAVORITES_STORAGE_KEY);

// ---------------------------------------------------------------------------
// Favoritos
// ---------------------------------------------------------------------------

/** Snapshot atual (não mutar; muda de referência a cada alteração). */
export function getFavoritesSnapshot(): readonly FavoriteRef[] {
  return favoritesStore.getSnapshot();
}

export function subscribeFavorites(listener: Listener): () => void {
  return favoritesStore.subscribe(listener);
}

/** Lista de favoritos (mais recente primeiro), opcionalmente por tipo. */
export function listFavorites(kind?: FavoriteKind): FavoriteRef[] {
  return favoritesStore.list(kind);
}

/** IDs favoritados de um tipo, na ordem de exibição. */
export function favoriteIds(kind: FavoriteKind): string[] {
  return favoritesStore.ids(kind);
}

export function isFavorite(kind: FavoriteKind, id: string): boolean {
  return favoritesStore.has(kind, id);
}

/** Alterna o favorito; retorna true se o item ficou favoritado. */
export function toggleFavorite(kind: FavoriteKind, id: string): boolean {
  return favoritesStore.toggle(kind, id);
}

export function addFavorite(kind: FavoriteKind, id: string): void {
  favoritesStore.add(kind, id);
}

export function removeFavorite(kind: FavoriteKind, id: string): void {
  favoritesStore.remove(kind, id);
}

/** Limpa todos os favoritos, ou só os de um tipo. */
export function clearFavorites(kind?: FavoriteKind): void {
  favoritesStore.clear(kind);
}

export interface UseFavoritesResult {
  favorites: readonly FavoriteRef[];
  medicationIds: string[];
  protocolIds: string[];
  evolutionIds: string[];
  isFavorite: (kind: FavoriteKind, id: string) => boolean;
  toggleFavorite: (kind: FavoriteKind, id: string) => boolean;
  clearFavorites: (kind?: FavoriteKind) => void;
}

/** Hook reativo de favoritos para os cards/listas do coordenador. */
export function useFavorites(): UseFavoritesResult {
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getFavoritesSnapshot
  );
  return useMemo<UseFavoritesResult>(
    () => ({
      favorites,
      medicationIds: favoriteIds('medication'),
      protocolIds: favoriteIds('protocol'),
      evolutionIds: favoriteIds('evolution'),
      isFavorite,
      toggleFavorite,
      clearFavorites,
    }),
    [favorites]
  );
}
