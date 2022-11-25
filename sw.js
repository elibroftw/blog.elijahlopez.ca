// Service Worker (build: eba650c6-f4917650)

const SW_SCHEMA = 'v3';
const PRECACHE_NAME = `blog-precache-${SW_SCHEMA}-eba650c6`;
const RUNTIME_NAME = `blog-runtime-${SW_SCHEMA}`;

const resolveUrl = path => new URL(path, self.location.href).href;

const HOME_URL = resolveUrl("/");
const ARCHIVE_URL = resolveUrl("/posts/");
const SEARCH_URL = resolveUrl("/search/");

const NETWORK_TIMEOUT_MS = 3000;
const PRECACHE_CONCURRENCY = 4;

// Content-hashed assets that never change for a given URL.
const IMMUTABLE_URLS = [
  "/css/style.min.2b31f7f356430dd72ded4c2686a9dee4bad39f985d0b3c5e4b7479d4b02651e0.css",
  "/js/script.min.74bf1a3fcf1af396efa4acf3e660e876b61a2153ab9cbe1893ac24ea6d4f94ee.js",
].map(resolveUrl);

// Essential app shell and index pages cached during install for fast activation.
const CORE_URLS = [
  "/",
  "/posts/",
  "/tags/",
  "/search/",
  "/graph/",
  "/searchindex.json",
  "/manifest.json",
  "/favicon.ico",
  "/favicon.png",
  "/favicon.svg",
  "/pwa-icon.png",
].map(resolveUrl);

// Articles warmed in the background after activation so install stays fast.
const ARTICLE_URLS = [
  "/posts/canada-budget/",
  "/posts/japan/",
  "/posts/software-engineering-handbook/chapter-3/",
  "/posts/universal-national-fiscal-anchor/",
  "/posts/climate-change/",
  "/posts/ontario-minimum-wage-down-33-percent-in-11-years/",
  "/posts/fixed-seats-proportional-representation/",
  "/posts/socializing-101/",
  "/posts/desktop-games-on-app-store/",
  "/posts/winui3-single-instance-and-uri-protocol/",
  "/posts/dotnet-webview2-garbage-collection-bug/",
  "/posts/fashion-exuberance-to-hysteria/",
  "/posts/stock-picking-revisited/",
  "/posts/corruption-in-canada/",
  "/posts/gold-vs-sp500-returns/",
  "/posts/canadas-problems-are-entirely-artificial/",
  "/posts/what-is-perfect-competition/",
  "/posts/asic-resistant-is-better-than-asic-friendly/",
  "/posts/moving-away-from-stock-picking/",
  "/posts/meta-quest-3-review/",
  "/posts/pre-seed-capital-in-canada/",
  "/posts/ai/",
  "/posts/the-dog-food-eating-convention/",
  "/posts/trade-wars-and-trade-balance/",
  "/posts/reviewing-video-editors-in-2025/",
  "/posts/bike-share-toronto-sucks/",
  "/posts/pierre-poilievre-policies/",
  "/posts/react-how-to-add-minimum-loading-delay/",
  "/posts/data-corruption-atomic-writing/",
  "/posts/google-sheets-to-i18n-translation-files/",
  "/posts/stocks/lulu/",
  "/posts/csharp-partial-json-deserialization/",
  "/posts/tobias-l%C3%BCtke/",
  "/posts/please-cite-your-factual-opinions/",
  "/posts/the-chicken-district-of-burlington-on/",
  "/posts/how-not-to-negotiate-a-job-offer/",
  "/posts/nytimes-subscription-review/",
  "/posts/stocks/docn/",
  "/posts/linux-touchpad-not-working/",
  "/posts/how-to-withdraw-usd-from-deel-to-wise/",
  "/posts/how-to-get-logs-in-swift/",
  "/posts/the-three-pillars-of-integrity/",
  "/posts/cybersecurity-stocks-etf-proposal/",
  "/posts/banking-in-canada/",
  "/posts/awesome-monero/",
  "/posts/rent-control-reduces-housing-starts/",
  "/posts/gigs-are-not-full-time-jobs/",
  "/posts/the-history-of-the-lopez-family/",
  "/posts/interpretation-of-multiple-choice-tests/",
  "/posts/this-world-is-a-joke/",
  "/posts/literary-analysis/flash-boys-a-wall-street-revolt-michael-lewis/",
  "/posts/literary-analysis/thinking-fast-and-slow-daniel-kahneman/",
  "/posts/talks/improving-payments-with-ai-ajit-desai/",
  "/posts/split-the-tank-technical-stack/",
  "/posts/university/bu-449-fixed-income-analysis/",
  "/posts/university/bu-493-behavioural-finance/",
  "/posts/macbook-pros-over-an-ipad/",
  "/posts/university/bu-430-financial-markets-and-securities-trading/",
  "/posts/university/cs-456-computer-networks/",
  "/posts/why-did-the-great-depression-occur/",
  "/posts/climate-change-as-a-service/",
  "/posts/ppc/",
  "/posts/how-to-learn-react-2024/",
  "/posts/lithium-americas-valuation/",
  "/posts/depreciation-methods/",
  "/posts/economic-analysis-of-crypto-currency/",
  "/posts/docker-guide/",
  "/posts/excel-filter-table-excluding-headers/",
  "/posts/which-quantization-to-choose-local-llm/",
  "/posts/university/cs-489-software-and-systems-security-review/",
  "/posts/csharp-uri-encode-string-and-queries/",
  "/posts/windows-vs-mac/",
  "/posts/rest-apis-do-not-return-404/",
  "/posts/critique-of-wlu/",
  "/posts/israel-is-against-peace/",
  "/posts/aspnet-add-versioning/",
  "/posts/retail-investors-are-stupid/",
  "/posts/systems-engineering/",
  "/posts/canada-parliamentary-reform/",
  "/posts/there-is-no-labour-shortage-in-canada/",
  "/posts/novel-investment-portfolio-strategies/",
  "/posts/linux-background-process/",
  "/posts/canada-is-worse-becuase-of-justin-trudeau/",
  "/posts/capm-is-not-a-good-cost-of-equity/",
  "/posts/how-often-should-you-update-dependencies/",
  "/posts/how-to-install-ruby-on-macos/",
  "/posts/python-glob-multiple-filetypes/",
  "/posts/chegg-is-garbage-part-1/",
  "/posts/university/ec-250-macroeconomic-analysis/",
  "/posts/university/bu-423-options-futures-swaps/",
  "/posts/university/cs-489-security/",
  "/posts/university/bu-397-intermediate-financial-accounting-ii/",
  "/posts/university/cs-489-software-delivery/",
  "/posts/best-cell-phone-carriers-canada/",
  "/posts/how-to-transfer-images-from-iphone-to-android-uncompressed/",
  "/posts/stop-using-discord-for-support-forums/",
  "/posts/ssh-virtualbox/",
  "/posts/zero-sugar-carbonated-drink-reviews/",
  "/posts/a-humble-letter-to-jetbrains/",
  "/posts/gitignore-not-working/",
  "/posts/energy-drink-reviews/",
  "/posts/data-sources-to-watch-out-for/",
  "/posts/finance-knowledge-database/",
  "/posts/how-to-install-macos-on-virtualbox/",
  "/posts/csharp-mongodb-add-item-to-dictionary/",
  "/posts/react-native-qr-code-scanner/",
  "/posts/best-qr-code-scanner-android/",
  "/posts/amazon-audible-is-unethical/",
  "/posts/aspnet-global-json-options/",
  "/posts/tips-for-distributing-python-apps/",
  "/posts/aspnet-add-html-to-web-api/",
  "/posts/sim-swapping-why-sms-2fa-is-unsecure/",
  "/posts/aspnet-http-error-responses/",
  "/posts/windows-programming-start-app-on-login/",
  "/posts/linux-tips/",
  "/posts/stop-paying-for-1password/",
  "/posts/aspnet-serve-embedded-resource/",
  "/posts/aspnet-swagger-dark-theme/",
  "/posts/mark-zuckerburg-and-the-metaverse-are-moral-failures/",
  "/posts/aspnet-name-routes-after-methods/",
  "/posts/react-native-geocoder-osm/",
  "/posts/yt-dlp-audio-download/",
  "/posts/internet-porn-brain-degeneration/",
  "/posts/university/bu-491-business-policy-2-international-strategy/",
  "/posts/university/bu-473-investment-mangement/",
  "/posts/university/bu-357-taxation-1/",
  "/posts/university/cs-490-information-systems-management/",
  "/posts/university/cs-492-social-implications-of-computing/",
  "/posts/mobile-development-is-painful/",
  "/posts/aspnet-jwt-authorization/",
  "/posts/steven-crowder-emotional-abuse/",
  "/posts/windows-add-to-path-environment-variable/",
  "/posts/ios-versus-android/",
  "/posts/how-to-install-pixelexperience-rom/",
  "/posts/usdc-depegging-panic-selling/",
  "/posts/disable-real-time-protection-permanently/",
  "/posts/uno-platform-logging/",
  "/posts/python-xlsx-to-csv/",
  "/posts/python-get-ipv4/",
  "/posts/memories-of-saudi-arabia/",
  "/posts/aspnet-hyphen-separated-routes/",
  "/posts/aspnet-serialize-enum-as-string/",
  "/posts/aspnet-optional-json-fields/",
  "/posts/vscode-aspnet-rest-api-launch-configuration/",
  "/posts/starting-systemd-services-without-root/",
  "/posts/university/cs-348-intro-to-database-management/",
  "/posts/university/cs-350-operating-systems/",
  "/posts/tauri-custom-titlebar/",
  "/posts/what-is-greed/",
  "/posts/canada-entertainment-zone/",
  "/posts/rust-json-manipulation/",
  "/posts/rust-how-to-make-a-request/",
  "/posts/rust-getting-started/",
  "/posts/monero-devs-windows/",
  "/posts/housing-market-rent-seeking-unethical/",
  "/posts/unable-to-get-local-issuer-certificate/",
  "/posts/top-vscode-extensions/",
  "/posts/universal-basic-income/",
  "/posts/react-tips/",
  "/posts/javascript-snippets/",
  "/posts/good-food/",
  "/posts/oneplus-6t/",
  "/posts/linux-usb-formatting-issues/",
  "/posts/a-new-hope/",
  "/posts/razer-blade-stealth-late-2016/",
  "/posts/abortion-simplified/",
  "/posts/starbucks/",
  "/posts/anti-communism/",
  "/posts/monero-payment-processing/",
  "/posts/university/bu-375-operations/",
  "/posts/canada/",
  "/posts/how-to-invest-in-the-stock-market/",
  "/posts/macos-sucks/",
  "/hugo-guide/",
  "/posts/javascript-imports-explained/",
  "/posts/open-debate-platform/",
  "/posts/converging-opinions/",
  "/posts/monero-vs-privacy-coins/",
  "/posts/linux-desktop-sucks/",
  "/posts/how-to-buy-monero-in-canada/",
  "/posts/mobile-responsive-design/",
  "/posts/how-to-create-a-monero-stagenet-wallet/",
  "/posts/list-of-unethical-people/",
  "/posts/bash-helpers/",
  "/posts/jenkins-snippets/",
  "/posts/bash-quickstart/",
  "/posts/how-to-generate-csr/",
  "/posts/filling-out-w-8ben-form-canada/",
  "/posts/bye-medium-hello-hugo/",
  "/posts/unlisted-test/",
  "/posts/64bit-is-better-than-32bit/",
  "/posts/vcpkg-cmake-tutorial/",
  "/posts/sum-of-geometric-seq/",
  "/posts/hugo-tutorial/",
  "/posts/university/uw-wlu-double-degree/",
  "/posts/first/",
  "/posts/why-monero-is-the-best-crypto-currency/",
  "/posts/move-efi-system-partition/",
  "/posts/register-default-file-handler-python/",
  "/posts/parallel-concurrent-requests-in-python/",
  "/posts/automate-firefox-addon-publishing/",
  "/posts/vscode-remote-ssh/",
  "/posts/convert-word-files-to-pdf/",
  "/posts/windows-10-favorite-cursors/",
  "/posts/java-javers-ignore-value/",
  "/posts/automate-unity-building/",
  "/posts/create-menus-in-pygame/",
  "/posts/ec-260-intermediate-microeconomic-analysis/",
  "/posts/intermediate-python/",
  "/posts/python3-simplehttpserver/",
  "/posts/python-windows-task-scheduler/",
  "/about/",
  "/about/subpage/",
  "/authors/ajit-desai/",
  "/authors/elijah-lopez/",
  "/featured/",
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
