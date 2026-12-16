import 'dotenv/config';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import shareMomentHandler from './api/share-moment.js';

function shareMomentApiPlugin() {
  const attachRoute = (middlewares) => {
    middlewares.use('/api/share-moment', (req, res, next) => {
      if (req.method === 'POST' || req.method === 'OPTIONS') {
        shareMomentHandler(req, res);
        return;
      }
      next();
    });
  };

  return {
    name: 'share-moment-api',
    configureServer(server) {
      attachRoute(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRoute(server.middlewares);
    },
  };
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/Vishakha-Love-Proposal/' : '/',
  plugins: [react(), tailwindcss(), shareMomentApiPlugin()],
});
