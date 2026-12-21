import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://ease2k.github.io",
  integrations: [react()],
  trailingSlash: "always",
});
