import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Environment variables are prefixed with VITE_
  define: {
    global: "window",
  },
  // Optimization settings for production
  build: {
    target: "esnext",
    minify: "terser",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          "hedera-sdk": ["@hashgraph/sdk"],
          ethers: ["ethers"],
        },
      },
    },
  },
  // Development server configuration
  server: {
    port: 5173,
    strictPort: false,
    open: true,
  },
});
