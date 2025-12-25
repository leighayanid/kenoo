export default defineNuxtPlugin(() => {
  const authStore = useAuthStore()

  // Initialize auth from localStorage on app start
  if (import.meta.client) {
    authStore.initFromStorage()
  }
})
