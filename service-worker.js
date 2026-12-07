/*
 * Big Eater - Cloudflare Pages
 * Safe Service Worker
 * Version: 2.0.0
 *
 * No custom caching
 * No redirects
 * No API interception
 */

const SW_VERSION = 'bigeater-sw-v2';

// نصب نسخه جدید
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

// فعال‌سازی نسخه جدید و پاک‌سازی کش‌های قدیمی سایت
self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const cacheNames = await caches.keys();

            // فقط کش‌هایی که نامشان با bigeater شروع می‌شود پاک می‌شوند
            await Promise.all(
                cacheNames
                    .filter((name) =>
                        name.toLowerCase().startsWith('bigeater')
                    )
                    .map((name) => caches.delete(name))
            );

            await self.clients.claim();
        })()
    );
});