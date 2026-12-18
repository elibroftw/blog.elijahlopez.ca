{{- /* Collect fingerprinted immutable assets matching partials/resource.html */ -}}
{{- $immutable := slice -}}
{{- with resources.Get "css/main.css" -}}
  {{- $r := . | resources.ExecuteAsTemplate "css/style.css" $ -}}
  {{- if hugo.IsProduction }}{{ $r = $r | resources.Minify }}{{ end -}}
  {{- $r = $r | resources.Fingerprint "sha256" -}}
  {{- $immutable = $immutable | append $r.RelPermalink -}}
{{- end -}}
{{- if site.Params.copyCodeButton | default true -}}
  {{- with resources.Get "js/copy-code.js" -}}
    {{- $r := . | resources.ExecuteAsTemplate "js/script.js" $ -}}
    {{- if hugo.IsProduction }}{{ $r = $r | resources.Minify }}{{ end -}}
    {{- $r = $r | resources.Fingerprint "sha256" -}}
    {{- $immutable = $immutable | append $r.RelPermalink -}}
  {{- end -}}
{{- end -}}
{{- range site.Params.customJS -}}
  {{- with resources.Get . -}}
    {{- $r := . | resources.ExecuteAsTemplate "js/script.js" $ -}}
    {{- if hugo.IsProduction }}{{ $r = $r | resources.Minify }}{{ end -}}
    {{- $r = $r | resources.Fingerprint "sha256" -}}
    {{- $immutable = $immutable | append $r.RelPermalink -}}
  {{- end -}}
{{- end -}}

{{- $corePages := slice "/" "/posts/" "/tags/" "/search/" "/graph/" "/searchindex.json" "/manifest.json" "/favicon.ico" "/favicon.png" "/favicon.svg" "/pwa-icon.png" -}}
{{- $coreResolved := slice -}}
{{- range $corePages -}}
  {{- $coreResolved = $coreResolved | append (. | relURL) -}}
{{- end -}}

{{- $articles := slice -}}
{{- $contentSig := slice -}}
{{- range .Site.RegularPages -}}
  {{- $url := .RelPermalink -}}
  {{- if not (in $coreResolved $url) -}}
    {{- $articles = $articles | append $url -}}
  {{- end -}}
  {{- $contentSig = $contentSig | append (printf "%s:%s" $url (.RawContent | sha256)) -}}
{{- end -}}

{{- $shellHash := substr (delimit $immutable "," | sha256) 0 8 -}}
{{- $contentHash := substr (delimit $contentSig "\n" | sha256) 0 8 -}}
// Service Worker (build: {{ $shellHash }}-{{ $contentHash }})

const SW_SCHEMA = 'v3';
const PRECACHE_NAME = `blog-precache-${SW_SCHEMA}-{{ $shellHash }}`;
const RUNTIME_NAME = `blog-runtime-${SW_SCHEMA}`;

const resolveUrl = path => new URL(path, self.location.href).href;

const HOME_URL = resolveUrl({{ "/" | relURL | jsonify }});
const ARCHIVE_URL = resolveUrl({{ "/posts/" | relURL | jsonify }});
const SEARCH_URL = resolveUrl({{ "/search/" | relURL | jsonify }});

const NETWORK_TIMEOUT_MS = 3000;
const PRECACHE_CONCURRENCY = 4;

// Content-hashed assets that never change for a given URL.
const IMMUTABLE_URLS = [
  {{- range $immutable }}
  {{ . | jsonify }},
  {{- end }}
].map(resolveUrl);

// Essential app shell and index pages cached during install for fast activation.
const CORE_URLS = [
  {{- range $coreResolved }}
  {{ . | jsonify }},
  {{- end }}
].map(resolveUrl);

// Articles warmed in the background after activation so install stays fast.
const ARTICLE_URLS = [
  {{- range $articles }}
  {{ . | jsonify }},
  {{- end }}
].map(resolveUrl);

const IMMUTABLE_SET = new Set(IMMUTABLE_URLS);
const PRECACHE_SET = new Set([...IMMUTABLE_URLS, ...CORE_URLS, ...ARTICLE_URLS]);

// Cross-origin hosts explicitly allowed for offline reading (equations, graph/math libs).
// Analytics, comments, and social embeds are intentionally excluded.
const IMMUTABLE_CROSS_ORIGIN_HOSTS = new Set(['latex.codecogs.com']);
const REVALIDATE_CROSS_ORIGIN_HOSTS = new Set(['cdn.jsdelivr.net']);

const STATIC_EXTENSIONS = /\.(?:css|js|mjs|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|mp4|webm|webmanifest)$/i;
const STATIC_DESTINATIONS = new Set(['style', 'script', 'image', 'font']);

let articlePrecacheTask = null;

function isCacheable(response) {
  if (!response) return false;
  if (response.type === 'opaque') return true;
  return response.ok && response.status !== 206 && !response.redirected;
}

function canonicalKey(url, request) {
  // Static HTML pages ignore query strings (e.g. ?utm_*, /search/?q=*).
  if (url.origin === self.location.origin && request.mode === 'navigate') {
    return url.origin + url.pathname;
  }
  return request.url;
}

function targetCacheName(key) {
  return PRECACHE_SET.has(key) ? PRECACHE_NAME : RUNTIME_NAME;
}

async function putInCache(key, response) {
  if (!isCacheable(response)) return;
  const cache = await caches.open(targetCacheName(key));
  await cache.put(key, response);
}

async function matchCache(key, request) {
  const primaryName = targetCacheName(key);
  const primary = await caches.open(primaryName);
  const hit = await primary.match(key);
  if (hit) return hit;

  // Handle extensionless navigation URLs without a trailing slash (e.g. /posts/foo -> /posts/foo/).
  if (request.mode === 'navigate' && !key.endsWith('/') && !/\.[a-z0-9]+$/i.test(key)) {
    const slashKey = key + '/';
    const slashCache = await caches.open(targetCacheName(slashKey));
    const slashHit = await slashCache.match(slashKey);
    if (slashHit) return slashHit;
  }

  const secondary = await caches.open(primaryName === PRECACHE_NAME ? RUNTIME_NAME : PRECACHE_NAME);
  return secondary.match(key);
}

async function fetchPool(urls, workerFn) {
  const queue = urls.slice();
  const count = Math.min(PRECACHE_CONCURRENCY, queue.length);
  await Promise.all(
    Array.from({ length: count }, async () => {
      while (queue.length > 0) {
        await workerFn(queue.shift());
      }
    })
  );
}

async function flushTasks(tasks) {
  while (tasks.length > 0) {
    const batch = tasks.splice(0, tasks.length);
    await Promise.all(batch);
  }
}

async function precacheCore() {
  const cache = await caches.open(PRECACHE_NAME);
  const cachedSet = new Set((await cache.keys()).map(req => req.url));

  // Content-hashed assets only need fetching if not already cached.
  const missingImmutable = IMMUTABLE_URLS.filter(url => !cachedSet.has(url));
  await fetchPool(missingImmutable, async url => {
    try {
      const response = await fetch(url);
      if (isCacheable(response)) await cache.put(url, response);
    } catch (error) {
      console.warn('[sw] immutable precache failed:', url, error);
    }
  });

  // Core shell and index pages revalidate cleanly via HTTP conditional requests.
  await fetchPool(CORE_URLS, async url => {
    try {
      const response = await fetch(new Request(url, { cache: 'no-cache' }));
      if (isCacheable(response)) await cache.put(url, response);
    } catch (error) {
      console.warn('[sw] core precache failed:', url, error);
    }
  });
}

function precacheArticles() {
  if (articlePrecacheTask) return articlePrecacheTask;

  articlePrecacheTask = (async () => {
    if (navigator.onLine === false) return;
    if (navigator.connection && navigator.connection.saveData) return;

    const cache = await caches.open(PRECACHE_NAME);
    const cachedSet = new Set((await cache.keys()).map(req => req.url));
    const missing = ARTICLE_URLS.filter(url => !cachedSet.has(url));

    await fetchPool(missing, async url => {
      if (navigator.onLine === false) return;
      try {
        const response = await fetch(url);
        if (isCacheable(response)) await cache.put(url, response);
      } catch (error) {
        console.warn('[sw] article precache failed:', url, error);
      }
    });
  })().finally(() => {
    articlePrecacheTask = null;
  });

  return articlePrecacheTask;
}

async function cleanupCaches() {
  const keep = new Set([PRECACHE_NAME, RUNTIME_NAME]);
  const names = await caches.keys();
  await Promise.all(names.filter(n => !keep.has(n)).map(n => caches.delete(n)));

  // Prune removed or renamed pages from the current precache.
  const precache = await caches.open(PRECACHE_NAME);
  const keys = await precache.keys();
  await Promise.all(
    keys
      .filter(req => !PRECACHE_SET.has(req.url))
      .map(req => precache.delete(req))
  );
}

function offlineResponse() {
  return new Response(
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="color-scheme" content="light dark">' +
    '<title>Offline</title>' +
    '<style>body{font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1.25rem;line-height:1.6}</style>' +
    '</head><body>' +
    '<h1>You are offline</h1>' +
    '<p>This page has not been saved for offline reading yet.</p>' +
    '<p><a href="' + HOME_URL + '">Home</a> · ' +
    '<a href="' + ARCHIVE_URL + '">Archive</a> · ' +
    '<a href="' + SEARCH_URL + '">Search</a></p>' +
    '</body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

function fetchWithTimeout(promise, ms) {
  let timerId;
  const timeout = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error('network-timeout')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timerId));
}

async function cacheFirst(request, key, schedule) {
  const cached = await matchCache(key, request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (isCacheable(response)) {
      schedule(putInCache(key, response.clone()));
    }
    return response;
  } catch {
    return Response.error();
  }
}

async function staleWhileRevalidate(request, key, schedule) {
  const cached = await matchCache(key, request);

  if (cached) {
    if (navigator.onLine !== false) {
      schedule(
        fetch(request).then(response =>
          isCacheable(response) ? putInCache(key, response) : undefined
        )
      );
    }
    return cached;
  }

  try {
    const response = await fetch(request);
    if (isCacheable(response)) {
      schedule(putInCache(key, response.clone()));
    }
    return response;
  } catch {
    return Response.error();
  }
}

async function networkFirst(request, key, preloadPromise, schedule) {
  const cached = await matchCache(key, request);

  // If offline, serve cached content immediately without attempting a failing request.
  if (navigator.onLine === false) {
    if (preloadPromise) schedule(preloadPromise);
    if (cached) return cached;
    return request.mode === 'navigate' ? offlineResponse() : Response.error();
  }

  const networkPromise = (async () => {
    const preloaded = preloadPromise ? await preloadPromise.catch(() => undefined) : undefined;
    const response = preloaded || await fetch(request);
    if (isCacheable(response)) {
      schedule(putInCache(key, response.clone()));
    }
    return response;
  })();

  try {
    // Only apply a timeout when a cached copy is ready to fall back to.
    const response = cached
      ? await fetchWithTimeout(networkPromise, NETWORK_TIMEOUT_MS)
      : await networkPromise;

    if (response.status >= 500 && cached) {
      return cached;
    }
    return response;
  } catch {
    // Let any in-flight timed-out fetch finish updating the cache in the background.
    schedule(networkPromise);
    if (cached) return cached;
    return request.mode === 'navigate' ? offlineResponse() : Response.error();
  }
}

function resolveStrategy(url, request) {
  if (url.origin === self.location.origin) {
    if (url.pathname === '/livereload.js') return null;
    if (IMMUTABLE_SET.has(url.href)) return 'cacheFirst';
    if (request.mode === 'navigate' || url.pathname.endsWith('/searchindex.json')) {
      return 'networkFirst';
    }
    if (STATIC_EXTENSIONS.test(url.pathname) || STATIC_DESTINATIONS.has(request.destination)) {
      return 'staleWhileRevalidate';
    }
    return 'networkFirst';
  }

  if (IMMUTABLE_CROSS_ORIGIN_HOSTS.has(url.hostname)) return 'cacheFirst';
  if (REVALIDATE_CROSS_ORIGIN_HOSTS.has(url.hostname)) return 'staleWhileRevalidate';
  return null;
}

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(precacheCore());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await cleanupCaches();
    if (self.registration.navigationPreload) {
      await self.registration.navigationPreload.enable();
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'PRECACHE_ARTICLES') {
    event.waitUntil(precacheArticles());
  }
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const strategy = resolveStrategy(url, request);
  if (!strategy) return;

  const key = canonicalKey(url, request);
  const bgTasks = [];
  const schedule = promise => bgTasks.push(Promise.resolve(promise).catch(() => {}));

  let responsePromise;
  if (strategy === 'cacheFirst') {
    responsePromise = cacheFirst(request, key, schedule);
  } else if (strategy === 'staleWhileRevalidate') {
    responsePromise = staleWhileRevalidate(request, key, schedule);
  } else {
    responsePromise = networkFirst(request, key, event.preloadResponse, schedule);
  }

  event.respondWith(responsePromise);
  event.waitUntil(
    responsePromise
      .catch(() => {})
      .then(() => flushTasks(bgTasks))
  );
});
