import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal"
import { fileURLToPath, URL } from "url"

export default defineConfig({
  root: fileURLToPath(new URL("./client", import.meta.url)),  // point Vite at client/
  plugins: [
    react(),
    runtimeErrorOverlay(),
    // your Replit cartographer plugin (conditionally)
    ...(process.env.NODE_ENV !== "production" && process.env.REPL_ID
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer()
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      // "@/foo" → "<project-root>/client/src/foo"
      "@": fileURLToPath(new URL("./client/src", import.meta.url)),
      // "@shared/foo" → "<project-root>/shared/foo"
      "@shared": fileURLToPath(new URL("./shared", import.meta.url)),
      // "@assets/foo" → "<project-root>/attached_assets/foo"
      "@assets": fileURLToPath(new URL("./attached_assets", import.meta.url)),
    },
  },
  build: {
    outDir: fileURLToPath(new URL("./dist/public", import.meta.url)),
    emptyOutDir: true,
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
})
