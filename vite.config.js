import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    nodePolyfills({
      include: ['buffer', 'process'],
    }),
  ],
  define: {
    global: 'globalThis',
  },

 server: {
    proxy: {
      '/rest': {
        target: 'https://rest.provider-sentry-01.ics-testnet.polypore.xyz',
        changeOrigin: true,
        secure: true, // Enables HTTPS proxying
        rewrite: (path) => path.replace(/^\/rest/, '') // Strips '/rest' prefix before forwarding
      }
    }
  }
});