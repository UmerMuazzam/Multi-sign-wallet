import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    nodePolyfills({
      // Specify which polyfills to include
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
      protocolImports: true,
    }),
  ],
  resolve: {
    alias: {
      buffer: "buffer",
      process: "process/browser",
      crypto: "crypto-browserify",
      stream: "stream-browserify",
    },
  },
  define: {
    global: "globalThis",
  },
  server: {
    proxy: {
      "/rpc": {
        target: "https://node.testnet.creatachain.com",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/rpc/, ""),
      },
      "/rest": {
        target: "https://node.testnet.creatachain.com",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/rest/, ""),
      },
      "/broadcast-rpc": {
        target: "https://testnet.zen.ry.srv.creatachain.com",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/broadcast-rpc/, ""),
      },
      "/cosmos-rest": {
        target: "https://rest.provider-sentry-01.ics-testnet.polypore.xyz",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/cosmos-rest/, ""),
      },

      "/cosmos-rpc": {
        target: "https://rpc.provider-sentry-01.ics-testnet.polypore.xyz",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/cosmos-rpc/, ""),
      },
    },
  },
});
