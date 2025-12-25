export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()

  // Initialize auth from storage on client
  if (import.meta.client && !authStore.isAuthenticated && !authStore.isLoading) {
    authStore.initFromStorage()
  }

  // Public routes that don't require authentication
  const publicRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password', '/call/new']
  const isPublicRoute = publicRoutes.some(route => to.path === route || to.path.startsWith('/call/join/'))

  // Auth pages (login, register, etc.)
  const authPages = ['/auth/login', '/auth/register', '/auth/forgot-password']
  const isAuthPage = authPages.includes(to.path)

  // If authenticated
  if (authStore.isAuthenticated) {
    // If trying to access landing page, auth pages, or public routes, redirect to dashboard
    if (to.path === '/' || isAuthPage) {
      return navigateTo('/chats')
    }
    // Otherwise allow access to protected routes
    return
  }

  // If NOT authenticated
  // Allow access to public routes and auth pages
  if (isPublicRoute || isAuthPage || to.path === '/') {
    return
  }

  // For all other protected routes, redirect to login
  return navigateTo('/auth/login')
})
