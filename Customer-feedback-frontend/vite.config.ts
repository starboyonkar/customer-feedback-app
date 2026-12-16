import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, send API calls through Vite. This avoids a browser CORS
// failure when the React app (port 5173) and Spring Boot app (port 8080) run
// on different origins.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8087",
        changeOrigin: true,
      },
    },
  },
});
