import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  imports: {
    dirs: ["composables/editor", "composables/media"],
  },
  modules: ["@nuxtjs/i18n", "@pinia/nuxt", "@nuxtjs/color-mode", "@nuxt/image"],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["~/assets/css/main.css", "teksara/styles.css"],
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    head: {
      title: "Poni Studio",
      link: [
        {
          rel: "icon",
          type: "image/x-icon",
          href: "/favicon.ico",
        },
      ],
    },
  },
  colorMode: {
    preference: "light",
    fallback: "light",
    storage: "cookie",
  },
  i18n: {
    strategy: "no_prefix",
    defaultLocale: "id",
    locales: [
      { code: "id", language: "id-ID", name: "Bahasa Indonesia", file: "id.json" },
      { code: "en", language: "en-US", name: "English", file: "en.json" },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "i18n_locale",
      fallbackLocale: "id",
    },
  },
});
