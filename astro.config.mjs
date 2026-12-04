// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

const CMS_BACKEND = process.env.CMS_DEV_BACKEND || 'http://localhost:8788';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.superthermcorporations.com',
  // `npm run dev` has no backend of its own. In development, send the console's
  // /api and /media requests to the local Pages server (`npm run cms:dev`, port
  // 8788), so /admin can sign in and upload from the dev server too.
  vite: {
    server: {
      proxy: Object.fromEntries(
        ['/api', '/media'].map((path) => [
          path,
          {
            target: CMS_BACKEND,
            changeOrigin: true,
            // The backend accepts changes only from its own origin.
            configure: (proxy) =>
              proxy.on('proxyReq', (req) => {
                if (req.getHeader('origin')) req.setHeader('origin', CMS_BACKEND);
              }),
          },
        ])
      ),
    },
  },
  integrations: [
    tailwind({
      // We manage base styles ourselves in src/styles/global.css
      applyBaseStyles: false,
    }),
  ],
});
