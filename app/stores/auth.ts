import type { User } from '~~/shared/types'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isLoading: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    accessToken: null,
    refreshToken: null,
    isLoading: true
  }),

  getters: {
    isAuthenticated: (state) => !!state.user && !!state.accessToken,
    currentUserId: (state) => state.user?.id
  },

  actions: {
    async register(email: string, username: string, password: string) {
      const { data, error } = await useFetch('/api/auth/register', {
        method: 'POST',
        body: { email, username, password }
      })

      if (error.value) {
        throw new Error(error.value.data?.message || 'Registration failed')
      }

      return data.value
    },

    async login(email: string, password: string) {
      const { data, error } = await useFetch<{
        user: User
        accessToken: string
        refreshToken: string
      }>('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })

      if (error.value) {
        throw new Error(error.value.data?.message || 'Login failed')
      }

      if (data.value) {
        this.user = data.value.user
        this.accessToken = data.value.accessToken
        this.refreshToken = data.value.refreshToken

        // Store tokens in localStorage (client-side only)
        if (import.meta.client) {
          localStorage.setItem('accessToken', data.value.accessToken)
          localStorage.setItem('refreshToken', data.value.refreshToken)
        }
      }

      return data.value
    },

    async logout() {
      try {
        await useFetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.accessToken}`
          }
        })
      } catch {
        // Ignore logout errors
      }

      this.user = null
      this.accessToken = null
      this.refreshToken = null

      if (import.meta.client) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
      }

      navigateTo('/auth/login')
    },

    async refreshAccessToken() {
      if (!this.refreshToken) {
        throw new Error('No refresh token available')
      }

      const { data, error } = await useFetch<{
        accessToken: string
        refreshToken: string
      }>('/api/auth/refresh', {
        method: 'POST',
        body: { refreshToken: this.refreshToken }
      })

      if (error.value) {
        this.logout()
        throw new Error('Session expired')
      }

      if (data.value) {
        this.accessToken = data.value.accessToken
        this.refreshToken = data.value.refreshToken

        if (import.meta.client) {
          localStorage.setItem('accessToken', data.value.accessToken)
          localStorage.setItem('refreshToken', data.value.refreshToken)
        }
      }

      return data.value
    },

    async fetchCurrentUser() {
      if (!this.accessToken) {
        this.isLoading = false
        return
      }

      try {
        const { data, error } = await useFetch<User>('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${this.accessToken}`
          }
        })

        if (error.value) {
          // Try to refresh token
          await this.refreshAccessToken()
          return this.fetchCurrentUser()
        }

        if (data.value) {
          this.user = data.value
        }
      } catch {
        this.logout()
      } finally {
        this.isLoading = false
      }
    },

    async updateProfile(updates: Partial<User>) {
      const { data, error } = await useFetch<User>('/api/auth/profile', {
        method: 'PATCH',
        body: updates,
        headers: {
          Authorization: `Bearer ${this.accessToken}`
        }
      })

      if (error.value) {
        throw new Error(error.value.data?.message || 'Failed to update profile')
      }

      if (data.value) {
        this.user = data.value
      }

      return data.value
    },

    async updateStatus(status: User['status'], statusMessage?: string) {
      return this.updateProfile({ status, statusMessage })
    },

    initFromStorage() {
      if (import.meta.client) {
        this.accessToken = localStorage.getItem('accessToken')
        this.refreshToken = localStorage.getItem('refreshToken')

        if (this.accessToken) {
          this.fetchCurrentUser()
        } else {
          this.isLoading = false
        }
      }
    }
  }
})
