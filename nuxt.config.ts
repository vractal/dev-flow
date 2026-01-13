// https://nuxt.com/docs/api/configuration/nuxt-config
import Aura from '@primevue/themes/aura'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  ssr: true,

  modules: [
    '@pinia/nuxt',
    '@primevue/nuxt-module',
  ],

  primevue: {
    options: {
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: ':root:not(.app-light)',
          cssLayer: false,
        },
      },
      ripple: true,
    },
    components: {
      include: '*',
    },
  },

  css: [
    'primeicons/primeicons.css',
    '@vueup/vue-quill/dist/vue-quill.snow.css',
    '~/assets/css/theme.scss',
    '~/assets/css/main.scss',
  ],

  runtimeConfig: {
    // Server-only config
    secret: process.env.SECRET || 'dev-secret',
    mongodbUri: process.env.MONGODB_URI || 'mongodb://mongodb:27017/devflow',
    spacesKey: process.env.SPACES_KEY,
    spacesSecret: process.env.SPACES_SECRET,
    defaultStorageBucket: process.env.DEFAULT_STORAGE_BUCKET,

    // Public config (exposed to client)
    public: {
      baseUrl: process.env.BASE_URL || 'http://localhost:3001',
      jitsiServerUrl: process.env.JITSI_SERVER_URL,
      matrixHomeserver: process.env.MATRIX_HOMESERVER,
      storageBucketUrl: process.env.DEFAULT_STORAGE_BUCKET_FULL_URL || '',
    },
  },

  nitro: {
    // Nitro server configuration
    // plugins in server/plugins/ are auto-discovered
  },

  app: {
    head: {
      title: 'DevFlow',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'DevFlow - Collaboration and Productivity Platform' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap' },
      ],
    },
  },

  typescript: {
    strict: true,
    shim: false,
  },

  components: {
    dirs: [
      {
        path: '~/components',
        pathPrefix: false,
      },
    ],
  },

  vite: {
    server: {
      allowedHosts: ['lablab.pagekite.me'],
      hmr: false, // Disable HMR for external tunnels like pagekite
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/assets/css/variables" as *;',
        },
      },
    },
  },
})
