/**
 * Registro do service worker (PWA offline) do Plantão Pro.
 *
 * Só registra em produção e em contexto seguro (HTTPS ou localhost):
 * em desenvolvimento (`vite dev`/AI Studio) não faz nada, para o cache
 * nunca esconder código novo de quem está programando. Qualquer falha
 * é silenciosa para o usuário — o site continua funcionando online.
 *
 * Atualização: quando uma versão nova termina de baixar e fica
 * esperando, `onUpdate` é chamado (e o evento
 * `plantaopro:pwa-update` é disparado no window). O coordenador mostra
 * o aviso e, se o usuário aceitar, chama `applyPwaUpdate()`, que ativa
 * a versão nova e recarrega uma única vez. Nada troca sozinho no meio
 * de uma prescrição.
 */

export interface RegisterPwaOptions {
  /** Versão nova baixada e esperando para ativar. */
  onUpdate?: () => void;
  /** Primeira instalação concluída: o app já abre offline. */
  onOfflineReady?: () => void;
}

export const PWA_UPDATE_EVENT = 'plantaopro:pwa-update';

let registrationPromise: Promise<ServiceWorkerRegistration | null> | null =
  null;
let reloading = false;

function isLocalhost(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]'
  );
}

function canRegister(): boolean {
  if (typeof window === 'undefined') return false;
  if (!('serviceWorker' in navigator)) return false;
  // Produção apenas: em dev o service worker só atrapalharia o HMR.
  if (!import.meta.env.PROD) return false;
  const { protocol, hostname } = window.location;
  return protocol === 'https:' || isLocalhost(hostname);
}

function watchForUpdates(
  registration: ServiceWorkerRegistration,
  options: RegisterPwaOptions
): void {
  const notifyUpdate = () => {
    options.onUpdate?.();
    window.dispatchEvent(new CustomEvent(PWA_UPDATE_EVENT));
  };

  // Já havia versão esperando ao abrir (baixada numa visita anterior).
  if (registration.waiting && navigator.serviceWorker.controller) {
    notifyUpdate();
  }

  registration.addEventListener('updatefound', () => {
    const installing = registration.installing;
    if (!installing) return;
    installing.addEventListener('statechange', () => {
      if (installing.state !== 'installed') return;
      if (navigator.serviceWorker.controller) {
        // Havia uma versão controlando: esta é uma atualização.
        notifyUpdate();
      } else {
        options.onOfflineReady?.();
      }
    });
  });
}

/**
 * Registra o service worker. Chamar uma vez na abertura do app
 * (main.tsx). Retorna a registration ou null quando não se aplica.
 */
export function registerPwa(
  options: RegisterPwaOptions = {}
): Promise<ServiceWorkerRegistration | null> {
  if (registrationPromise) return registrationPromise;
  if (!canRegister()) {
    registrationPromise = Promise.resolve(null);
    return registrationPromise;
  }

  registrationPromise = new Promise((resolve) => {
    const start = () => {
      // BASE_URL acompanha o subcaminho do GitHub Pages (/Plantao-Pro/).
      const base = import.meta.env.BASE_URL || '/';
      navigator.serviceWorker
        .register(`${base}sw.js`, { scope: base })
        .then((registration) => {
          watchForUpdates(registration, options);
          resolve(registration);
        })
        .catch((error: unknown) => {
          // Offline é melhoria, não requisito: segue sem ele.
          console.warn('Plantão Pro: PWA offline não registrado.', error);
          resolve(null);
        });
    };

    // Espera a página carregar para não competir com o primeiro render.
    if (document.readyState === 'complete') {
      start();
    } else {
      window.addEventListener('load', start, { once: true });
    }
  });

  return registrationPromise;
}

/**
 * Ativa a versão nova que está esperando e recarrega a página uma vez.
 * Retorna false se não houver atualização pendente.
 */
export async function applyPwaUpdate(): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }
  const registration = await registrationPromise?.catch(() => null);
  const waiting = registration?.waiting;
  if (!waiting) return false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
  waiting.postMessage({ type: 'SKIP_WAITING' });
  return true;
}
