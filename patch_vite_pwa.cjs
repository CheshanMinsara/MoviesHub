const fs = require('fs');
let code = fs.readFileSync('vite.config.ts', 'utf8');

if (!code.includes('VitePWA')) {
  code = "import { VitePWA } from 'vite-plugin-pwa';\n" + code;
  code = code.replace(
    /plugins:\s*\[([^\]]+)\]/,
    `plugins: [$1, VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'MoviesHub',
        short_name: 'MoviesHub',
        description: 'Watch Movies & TV Series Online',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/2503/2503508.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'https://cdn-icons-png.flaticon.com/512/2503/2503508.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })]`);
  fs.writeFileSync('vite.config.ts', code);
  console.log('Patched vite.config.ts');
}
