import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const rawAppName = import.meta.env.VITE_APP_NAME;
const appName = !rawAppName || rawAppName.trim().toLowerCase() === 'laravel'
    ? 'PT PLN (Persero) UPT Manado'
    : rawAppName;

createInertiaApp({
    title: (title) => title ? (title.includes('PLN') || title.includes('Buku Tamu') ? title : `${title} - ${appName}`) : appName,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#0099D8',
        showSpinner: false,
    },
});
