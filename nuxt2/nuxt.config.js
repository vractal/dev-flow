export default {
  // Disable server-side rendering (https://go.nuxtjs.dev/ssr-mode)
  ssr: true,
  serverMiddleware: ['~/api/index.js'],
  // Global page headers (https://go.nuxtjs.dev/config-head)
  head: {
    title:
      'DevFlow - Awesome tools that helps you to manage your software development flow',
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'description', name: 'description', content: '' },
    ],
    link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
  },

  // Global CSS (https://go.nuxtjs.dev/config-css)
  css: ['~/assets/css/custom.sass'],

  // Plugins to run before rendering page (https://go.nuxtjs.dev/config-plugins)
  plugins: [
    '~/plugins/global-mixin.js',
    '~/plugins/v-tooltip.js',
    '~/plugins/linkify.js',
    { src: '~/plugins/observable.client.js', ssr: false },
    { src: '~plugins/quill.js', ssr: false },
  ],

  // Auto import components (https://go.nuxtjs.dev/config-components)
  components: true,

  // Modules for dev and build (recommended) (https://go.nuxtjs.dev/config-modules)
  buildModules: [
    // https://go.nuxtjs.dev/eslint
    '@nuxtjs/eslint-module',
    // https://go.nuxtjs.dev/stylelint
    '@nuxtjs/stylelint-module',
  ],

  // Modules (https://go.nuxtjs.dev/config-modules)
  modules: [
    // https://go.nuxtjs.dev/bootstrap
    'bootstrap-vue/nuxt',
    // https://go.nuxtjs.dev/axios
    '@nuxtjs/axios',
    // https://go.nuxtjs.dev/pwa
    '@nuxtjs/pwa',
    // https://go.nuxtjs.dev/content
    '@nuxt/content',
    '@nuxtjs/auth-next',
    '@nuxtjs/markdownit',
    '@nuxtjs/toast',
    [
      'nuxt-validate',
      {
        lang: 'pt_BR',
      },
    ],
  ],

  // Axios module configuration (https://go.nuxtjs.dev/config-axios)
  axios: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000/',
  },

  env: {
    DEFAULT_STORAGE_BUCKET_FULL_URL:
      process.env.DEFAULT_STORAGE_BUCKET_FULL_URL,
    jitsiServerUrl: process.env.JITSI_SERVER_URL,
    baseUrl: process.env.BASE_URL || 'http://localhost:3000/',
  },

  server: {
    host: 'localhost',
  },
  // Content module configuration (https://go.nuxtjs.dev/config-content)
  content: {},

  auth: {
    plugins: ['~/plugins/services-mixin.js'],
    redirect: {
      home: '/admin',
    },
    strategies: {
      github: {
        clientId: process.env.GITHUB_ID,
        clientSecret: process.env.GITHUB_SECRET,
      },
      local: {
        token: {
          property: 'token',
          type: 'Token',
        },
        user: {
          property: false,
          autoFetch: true,
        },
        endpoints: {
          login: { url: '/api/auth/login/password', method: 'post' },
          logout: { url: '/api/auth/logout', method: 'get' },
          user: { url: '/api/auth/me', method: 'get' },
        },
      },
      // local: {
      //   token: {
      //     property: 'token',
      //     type: 'Token',
      //   },
      //   user: {
      //     property: false,
      //   },
      //   endpoints: {
      //     login: { url: '/api/auth/login', method: 'post' },
      //     logout: { url: '/api/auth/logout', method: 'get' },
      //     user: { url: '/api/auth/me', method: 'get' },
      //   },
      // },
    },
  },
  bootstrapVue: {
    icons: true,
  },
  markdownit: {
    runtime: true,
    linkify: false,
    use: [['markdown-it-task-lists', { enabled: true, label: true }]],
  },
  toast: {
    duration: 7000,
    keepOnHover: true,
    theme: 'bubble',
  },
  proxy: {
    pathRewrite: {
      '^/api/': '/',
    },
  },
  // Build Configuration (https://go.nuxtjs.dev/config-build)
  build: {
    extend(config, ctx) {
      if (ctx.isDev) {
        config.devtool = ctx.isClient ? 'source-map' : 'inline-source-map'
      }
    },
  },
}
