// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-12-01',

  future: {
    compatibilityVersion: 4
  },

  devtools: { enabled: true },

  modules: [
    '@nuxt/ui',
    '@nuxt/fonts',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/eslint',
    '~/modules/socket.io'
  ],

  css: ['~/assets/css/main.css'],

  fonts: {
    families: [
      {
        name: 'Sora',
        provider: 'google',
        weights: [300, 400, 500, 600, 700, 800]
      },
      {
        name: 'DM Sans',
        provider: 'google',
        weights: [400, 500, 600, 700]
      }
    ],
    defaults: {
      weights: [400, 500, 600, 700],
      styles: ['normal', 'italic']
    }
  },

  runtimeConfig: {
    // Server-side only
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    jwtSecret: process.env.JWT_SECRET || 'nexuschat-secret-change-in-production',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'nexuschat-refresh-secret-change-in-production',

    // AI APIs
    openaiApiKey: process.env.OPENAI_API_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    aiProvider: process.env.AI_PROVIDER || 'auto',
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',

    // Public (exposed to client)
    public: {
      appName: 'Keno',
      socketUrl: process.env.SOCKET_URL || 'http://localhost:3000'
    }
  },

  nitro: {
    // Socket.IO plugin handles WebSocket connections
  },

  typescript: {
    strict: true
  },

  eslint: {
    config: {
      stylistic: true
    }
  }
})
