import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://vaelrun.dev",
  integrations: [
    starlight({
      title: "Vaelrun",
      description: "Cross-platform run, open, and start.",
      sidebar: [
        {
          label: "Start",
          items: [
            { label: "Home", link: "/" },
            { label: "Install", slug: "guides/install" },
          ],
        },
        {
          label: "Guides",
          items: [
            { label: "Usage", slug: "guides/usage" },
            { label: "Config", slug: "guides/config" },
            { label: "Trust", slug: "guides/trust" },
            { label: "Secrets", slug: "guides/secrets" },
            { label: "Scripts", slug: "guides/scripts" },
            { label: "Shebang", slug: "guides/shebang" },
          ],
        },
      ],
    }),
  ],
});
