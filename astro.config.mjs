import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

// Runs before paint. The theme id lives in `<html data-vaelrun-theme>`, and
// Starlight's own `data-theme` and `colorScheme` stay synchronized so light and
// dark styles apply without flash.
const themeInitScript = `(() => {
  try {
    var themes = {
      'obsidian-forge': 'dark',
      'alabaster-press': 'light',
      'midnight-cobalt': 'dark',
      'nordic-slate': 'light',
      'emerald-terminal': 'dark',
      'amethyst-nocturne': 'dark',
      'christmas': 'dark'
    };
    var legacy = {
      ink: 'emerald-terminal',
      paper: 'alabaster-press',
      slate: 'midnight-cobalt',
      dawn: 'nordic-slate',
      brick: 'obsidian-forge'
    };
    var saved = localStorage.getItem('vaelrun-theme-v2');
    if (!saved || !themes[saved]) {
      var old = localStorage.getItem('vaelrun-theme-v1');
      if (old && legacy[old]) {
        saved = legacy[old];
        localStorage.setItem('vaelrun-theme-v2', saved);
      }
    }
    var theme = saved && themes[saved] ? saved : 'obsidian-forge';
    var mode = themes[theme];
    var root = document.documentElement;
    root.dataset.vaelrunTheme = theme;
    root.dataset.theme = mode;
    root.style.colorScheme = mode;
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
      description:
        "Run commands, scripts, folders, and URLs the same way on Linux, macOS, and Windows.",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/neotales/vaelrun",
        },
      ],
      head: [
        {
          tag: "script",
          content: themeInitScript,
        },
      ],
      components: {
        ThemeSelect: "./src/components/ThemeSelect.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
        Header: "./src/components/Header.astro",
        Footer: "./src/components/Footer.astro",
      },
      customCss: [
        "@fontsource/ibm-plex-sans/400.css",
        "@fontsource/ibm-plex-sans/500.css",
        "@fontsource/ibm-plex-sans/600.css",
        "@fontsource/ibm-plex-sans/700.css",
        "@fontsource/jetbrains-mono/400.css",
        "@fontsource/jetbrains-mono/500.css",
        "@fontsource/jetbrains-mono/600.css",
        "./src/styles/custom.css",
      ],
      sidebar: [
        {
          label: "Start",
          items: [
            { label: "Home", link: "/" },
            { label: "Install", slug: "guides/install" },
            { label: "Usage", slug: "guides/usage" },
            { label: "Examples", slug: "guides/examples" },
          ],
        },
        {
          label: "Guides",
          items: [
            { label: "Config", slug: "guides/config" },
            { label: "Scripts", slug: "guides/scripts" },
            { label: "Shebang", slug: "guides/shebang" },
            { label: "Trust", slug: "guides/trust" },
            { label: "Secrets", slug: "guides/secrets" },
          ],
        },
      ],
    }),
  ],
});
