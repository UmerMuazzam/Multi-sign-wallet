import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { NodeGlobalsPolyfillPlugin } from "@esbuild-plugins/node-globals-polyfill";
import { NodeModulesPolyfillPlugin } from "@esbuild-plugins/node-modules-polyfill";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import commonjs from "vite-plugin-commonjs";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    commonjs(),
    nodePolyfills({
      include: [
        "buffer",
        "process",
        "crypto",
        "stream",
      ],
    }),
  ],

  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: "globalThis",
      },
      plugins: [
        NodeGlobalsPolyfillPlugin({
          buffer: true,
          process: true,
        }),
        NodeModulesPolyfillPlugin(),
      ],
    },
  },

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
      "/rest": {
        target: "https://rest.provider-sentry-01.ics-testnet.polypore.xyz",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/rest/, ""),
      },
    },
  },
});
