import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@/auth": fileURLToPath(new URL("./src/features/auth", import.meta.url)),
      "@/features/contact": fileURLToPath(
        new URL("./src/features/public-site/contact", import.meta.url),
      ),
      "@/features/analyses": fileURLToPath(
        new URL("./src/features/doctor/analyses", import.meta.url),
      ),
      "@/features/cases": fileURLToPath(
        new URL("./src/features/doctor/cases", import.meta.url),
      ),
      "@/features/clinical-data": fileURLToPath(
        new URL("./src/features/doctor/clinical-data", import.meta.url),
      ),
      "@/features/reports": fileURLToPath(
        new URL("./src/features/doctor/reports", import.meta.url),
      ),
      "@/features/results": fileURLToPath(
        new URL("./src/features/doctor/results", import.meta.url),
      ),
      "@/features/ultrasound-images": fileURLToPath(
        new URL("./src/features/doctor/ultrasound-images", import.meta.url),
      ),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
  },
});
