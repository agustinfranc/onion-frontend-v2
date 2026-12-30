// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-04-03",
  devtools: { enabled: true },
  app: {
    head: {
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600&family=Big+Shoulders+Display:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..600&display=swap",
        },
      ],
    },
  },
  modules: [
    "vuetify-nuxt-module",
    "@nuxt/eslint",
    "@pinia/nuxt",
    "@nuxtjs/i18n",
  ],
  vuetify: {
    vuetifyOptions: {
      theme: {
        defaultTheme: "light",
      },
    },
  },
  css: [
    "~/assets/css/main.scss",
    "~/assets/css/helpers.scss",
    "~/assets/css/vuetify.css",
    "~/assets/css/editorial.scss",
  ],
  i18n: {
    locales: [
      {
        code: "en",
        language: "en-US",
      },
      {
        code: "es",
        language: "es-ES",
      },
      {
        code: "ar",
        language: "ar-AR",
      },
    ],
    defaultLocale: "es",
    baseUrl: "https://onion.ar",
    strategy: "no_prefix",
    vueI18n: "./i18n.config.ts",
  },
  runtimeConfig: {
    apiSecret: "", // can be overridden by NUXT_API_SECRET environment variable
    public: {
      apiUrl: "http://localhost/api/", // can be overridden by NUXT_PUBLIC_API_URL environment variable
      useDynamicApiUrl: true,
    },
  },
  router: {
    options: {
      scrollBehaviorType: "smooth",
    },
  },

  // Used to prerender routes using nuxt generate for a static hosting
  // https://nuxt.com/docs/getting-started/prerendering#prerenderroutes-nuxt-hook
  hooks: {
    async "prerender:routes"(ctx) {
      const commerces = await fetch("https://api.onion.ar/api/commerces").then(
        (res) => res.json()
      );
      for (const commerce of commerces) {
        ctx.routes.add(`/${commerce.name}`);
      }
    },
  },
});
