'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistration() {
    useEffect(() => {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker
                    .register('/sw.js')
                    .then((registration) => {
                        if (process.env.NODE_ENV === 'development') {
                            console.log('[PWA] Service Worker registered:', registration.scope);
                        }

                        // Check for updates
                        registration.addEventListener('updatefound', () => {
                            const newWorker = registration.installing;
                            if (newWorker) {
                                newWorker.addEventListener('statechange', () => {
                                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                        // New content is available
                                        if (process.env.NODE_ENV === 'development') {
                                            console.log('[PWA] New content available, please refresh.');
                                        }
                                        // You can show a toast/notification to the user here
                                        if (window.confirm('Versi baru tersedia! Muat ulang halaman?')) {
                                            window.location.reload();
                                        }
                                    }
                                });
                            }
                        });
                    })
                    .catch((error) => {
                        if (process.env.NODE_ENV === 'development') {
                            console.error('[PWA] Service Worker registration failed:', error);
                        }
                    });
            });
        }
    }, []);

    return null;
}
