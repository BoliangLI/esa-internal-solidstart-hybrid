import { defineConfig } from 'vite';
import { solidStart } from '@solidjs/start/config';
import { nitro } from 'nitro/vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
    solidStart(),
    nitro({
      routeRules: {
        '/isr': {
          isr: 10,
          headers: {
            'Cache-Tag': 'isr-demo',
          },
        },
        '/revalidate/**': {
          isr: 60,
          headers: {
            'Cache-Tag': 'revalidate-demo',
          },
        },
        '/revalidate-shared': { isr: 60, headers: { 'Cache-Tag': 'revalidate-demo' } },
        '/revalidate-control': { isr: 60, headers: { 'Cache-Tag': 'revalidate-control' } },
        '/api/**': {
          headers: {
            'x-esa-template': 'solidstart-hybrid',
          },
        },
      },
      prerender: {
        routes: ['/ssg'],
      },
    }),
  ],
});
