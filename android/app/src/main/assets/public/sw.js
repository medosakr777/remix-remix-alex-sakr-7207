/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "screenshot-2.png",
    "revision": "a29a19b6e8a549a59c8062b5521d4fca"
  }, {
    "url": "screenshot-1.png",
    "revision": "5a69021f69c85fa5cd5261f472edb20f"
  }, {
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "3365d46e240a61ff147aa430ae413e17"
  }, {
    "url": "pwa-512x512.png",
    "revision": "32863df350ababfa849fe3b4f46eccb9"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e78066eb37e7bc5c19721e530be57cba"
  }, {
    "url": "index.html",
    "revision": "1be0169821fcc645ded4f93188be22f1"
  }, {
    "url": "favicon.ico",
    "revision": "d1c53bb8f96f1fc9945d86a9838affeb"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "3b783e5ba1c1d62ec58ba35972901269"
  }, {
    "url": "src/assets/images/tv_sports_stadium_1798178606370.jpg",
    "revision": "2564c2a714e798c7f73110d131108764"
  }, {
    "url": "src/assets/images/tv_news_studio_1798178605738.jpg",
    "revision": "3f1945492480ba9d4c1f5a9070899681"
  }, {
    "url": "src/assets/images/tv_documentary_nature_1798178606206.jpg",
    "revision": "a1cc0debf5ed8e8d10010c62837b83a7"
  }, {
    "url": "src/assets/images/tv_cinema_dramatic_1798178606183.jpg",
    "revision": "190579bd05afbc3b5c642e8c068e7ecf"
  }, {
    "url": "src/assets/images/stadium_cinema_night_1798181245966.jpg",
    "revision": "6f567c9132708458fdabf53c796c828b"
  }, {
    "url": "src/assets/images/openair_football_cinema_1798181247135.jpg",
    "revision": "c171aa240669794f003ac14788f6fed4"
  }, {
    "url": "src/assets/images/football_film_reel_art_1798181245708.jpg",
    "revision": "8504c589ec4cc505e6f3895118b465b9"
  }, {
    "url": "src/assets/images/alex_sakr_crest_1798179771461.jpg",
    "revision": "6e7eee1bf1da0f779b8af4e9cf862186"
  }, {
    "url": "src/assets/images/alex_football_cinema_logo_1798181245284.jpg",
    "revision": "58eb23bd746ce8aa5a1e106dbc412da8"
  }, {
    "url": "assets/index-DRH-K2ik.js",
    "revision": null
  }, {
    "url": "assets/index-906F1ucb.css",
    "revision": null
  }, {
    "url": "assets/football_film_reel_art_1798181245708-BlFL0OwA.jpg",
    "revision": null
  }, {
    "url": "assets/alex_football_cinema_logo_1798181245284-TFwLPHFq.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "3b783e5ba1c1d62ec58ba35972901269"
  }, {
    "url": "favicon.ico",
    "revision": "d1c53bb8f96f1fc9945d86a9838affeb"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e78066eb37e7bc5c19721e530be57cba"
  }, {
    "url": "pwa-512x512.png",
    "revision": "32863df350ababfa849fe3b4f46eccb9"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "3365d46e240a61ff147aa430ae413e17"
  }, {
    "url": "screenshot-1.png",
    "revision": "5a69021f69c85fa5cd5261f472edb20f"
  }, {
    "url": "screenshot-2.png",
    "revision": "a29a19b6e8a549a59c8062b5521d4fca"
  }, {
    "url": "manifest.webmanifest",
    "revision": "b705e16cae228f5cd405061e26122846"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
