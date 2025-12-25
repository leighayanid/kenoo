export default defineEventHandler(async () => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '0.1.0',
    services: {
      api: 'healthy',
      database: 'healthy', // TODO: Add actual database health check
      redis: 'healthy' // TODO: Add actual Redis health check
    }
  }
})
