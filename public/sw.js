/*
 * Service worker do Plantão Pro — funcionamento offline no plantão.
 *
 * Estratégia:
 * - Navegação (HTML): rede primeiro, cache como reserva. Assim uma
 *   versão nova do site aparece na hora quando há internet, e sem
 *   internet abre a última versão guardada (atualização segura: nunca
 *   fica preso num HTML antigo apontando para arquivos que sumiram).
 * - Arquivos estáticos do próprio site (JS/CSS com hash, ícone,
 *   manifest): cache primeiro, guardando ao baixar — é o app shell.
 * - Fontes do Google: cache com revalidação em segundo plano.
 *
 * Segurança/privacidade:
 * - Só GET. Nada de POST, nada de API.
 * - Só guarda arquivo estático de lista fechada de extensões (ou da
 *   pasta assets/ do build). URL com parâmetro de importação de exame
 *   (#lab_import / ?...) nunca é guardada: dado de paciente não entra
 *   em cache, ponto. Resposta marcada como privada/no-store também não.
 * - A base clínica viaja dentro do JS do build (somente leitura), então
 *   offline ela é exatamente a versão publicada — sem base editável.
 *
 * Ao publicar versão nova, suba o número de CACHE_VERSION: caches
 * antigos do Plantão Pro são apagados na ativação.
 */
'use strict';

var CACHE_VERSION = 'v1.7.0';
var SHELL_CACHE = 'plantaopro-shell-' + CACHE_VERSION;
var RUNTIME_CACHE = 'plantaopro-runtime-' + CACHE_VERSION;
var FONT_CACHE = 'plantaopro-fontes-' + CACHE_VERSION;
var KNOWN_CACHES = [SHELL_CACHE, RUNTIME_CACHE, FONT_CACHE];

// Caminhos relativos ao escopo: funciona na raiz e no subcaminho do
// GitHub Pages (/Plantao-Pro/) sem ajuste.
var PRECACHE_PATHS = ['./', './index.html', './manifest.webmanifest', './favicon.ico'];

var STATIC_EXTENSIONS = [
  '.js',
  '.css',
  '.png',
  '.jpg',
  '.jpeg',
  '.svg',
  '.ico',
  '.webp',
  '.woff',
  '.woff2',
  '.webmanifest',
];

function scopeUrl(path) {
  return new URL(path, self.registration.scope).href;
}

function isCacheableResponse(response) {
  if (!response || response.status !== 200) return false;
  var cacheControl = response.headers.get('Cache-Control') || '';
  if (/no-store|private/i.test(cacheControl)) return false;
  return true;
}

function isStaticAsset(url) {
  if (url.origin !== self.location.origin) return false;
  // Importação de exame e qualquer parâmetro: fora do cache, sempre.
  if (url.search) return false;
  var pathname = url.pathname.toLowerCase();
  if (pathname.indexOf('lab_import') !== -1) return false;
  if (pathname.indexOf('/assets/') !== -1) return true;
  return STATIC_EXTENSIONS.some(function (extension) {
    return pathname.endsWith(extension);
  });
}

function isGoogleFont(url) {
  return (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  );
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      // Um arquivo que falhar (ex.: ícone) não pode derrubar a instalação.
      return Promise.allSettled(
        PRECACHE_PATHS.map(function (path) {
          return cache.add(scopeUrl(path));
        })
      );
    })
  );
  // Sem skipWaiting automático: a versão nova espera o usuário aceitar
  // atualizar (registerPwa avisa e chama applyPwaUpdate), para não
  // trocar o site no meio de uma prescrição.
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (names) {
        return Promise.all(
          names
            .filter(function (name) {
              return (
                name.indexOf('plantaopro-') === 0 &&
                KNOWN_CACHES.indexOf(name) === -1
              );
            })
            .map(function (name) {
              return caches.delete(name);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function handleNavigation(request, url) {
  return fetch(request)
    .then(function (response) {
      // Navegação com parâmetro nunca é guardada (pode carregar dado
      // de importação); só o shell limpo entra no cache.
      if (!url.search && isCacheableResponse(response)) {
        var copy = response.clone();
        caches.open(SHELL_CACHE).then(function (cache) {
          cache.put(scopeUrl('./index.html'), copy);
        });
      }
      return response;
    })
    .catch(function () {
      // Sem rede: abre o shell guardado (o app inteiro roda offline).
      return caches
        .match(scopeUrl('./index.html'))
        .then(function (cached) {
          return cached || caches.match(scopeUrl('./'));
        })
        .then(function (cached) {
          if (cached) return cached;
          return new Response(
            'Plantão Pro indisponível offline nesta primeira visita. Conecte-se uma vez para guardar o aplicativo.',
            {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            }
          );
        });
    });
}

function handleStaticAsset(request) {
  return caches.match(request).then(function (cached) {
    if (cached) return cached;
    return fetch(request).then(function (response) {
      if (isCacheableResponse(response)) {
        var copy = response.clone();
        caches.open(RUNTIME_CACHE).then(function (cache) {
          cache.put(request, copy);
        });
      }
      return response;
    });
  });
}

function handleFont(request) {
  return caches.open(FONT_CACHE).then(function (cache) {
    return cache.match(request).then(function (cached) {
      var network = fetch(request)
        .then(function (response) {
          // Fontes vêm como resposta opaca (status 0): guarda mesmo assim,
          // é só fonte pública, sem dado algum do usuário.
          if (response && (response.status === 200 || response.type === 'opaque')) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(function () {
          return cached;
        });
      return cached || network;
    });
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }

  if (request.mode === 'navigate') {
    // Navegação com parâmetro (ex.: link de importação) vai direto à
    // rede e não é guardada; offline, cai no shell sem o parâmetro.
    event.respondWith(handleNavigation(request, url));
    return;
  }

  if (isGoogleFont(url)) {
    event.respondWith(handleFont(request));
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(handleStaticAsset(request));
    return;
  }

  // Todo o resto (outra origem, API, parâmetro): rede direto, sem cache.
});
