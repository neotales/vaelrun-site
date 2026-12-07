import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

// Runs before paint. The theme id lives in `<html data-vaelrun-theme>`, and
// Starlight's own `data-theme` is kept in step so its light/dark CSS applies.
const themeInitScript = `(() => {
  try {
    var valid = ['ink', 'paper', 'slate', 'dawn', 'brick'];
    var lightThemes = { paper: true, dawn: true };
    var saved = localStorage.getItem('vaelrun-theme-v1');
    var theme = saved && valid.indexOf(saved) !== -1 ? saved : 'ink';
    var mode = lightThemes[theme] ? 'light' : 'dark';
    document.documentElement.dataset.vaelrunTheme = theme;
    document.documentElement.dataset.theme = mode;
    if (localStorage.getItem('starlight-theme') !== mode) {
      localStorage.setItem('starlight-theme', mode);
    }
  } catch (_) {}
})();`;

export default defineConfig({
  site: "https://vaelrun.dev",
  integrations: [
    starlight({
      title: "Vaelrun",
      description: "Cross-platform run, open, and start.",
      head: [
        {
          tag: "script",
          content: themeInitScript,
        },
      ],
      components: {
        ThemeSelect: "./src/components/ThemeSelect.astro",
      },
      customCss: ["./src/styles/custom.css"],
      sidebar: [
        {
          label: "Start",
          items: [
            { label: "Home", link: "/" },
            { label: "Examples", slug: "guides/examples" },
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
