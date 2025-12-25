import type { Contact, UserProfile } from '~~/shared/types'

interface ContactsState {
  contacts: Contact[]
  blockedUsers: Contact[]
  favorites: Contact[]
  searchResults: UserProfile[]
  isLoading: boolean
  isSearching: boolean
}

export const useContactsStore = defineStore('contacts', {
  state: (): ContactsState => ({
    contacts: [],
    blockedUsers: [],
    favorites: [],
    searchResults: [],
    isLoading: false,
    isSearching: false
  }),

  getters: {
    sortedContacts: (state) => {
      return [...state.contacts].sort((a, b) => {
        const aName = a.nickname || a.contact.displayName || a.contact.username
        const bName = b.nickname || b.contact.displayName || b.contact.username
        return aName.localeCompare(bName)
      })
    },

    onlineContacts: (state) => {
      return state.contacts.filter(c => c.contact.status === 'ONLINE' || c.contact.status === 'AWAY')
    },

    getContactById: (state) => (contactId: string) => {
      return state.contacts.find(c => c.contactId === contactId)
    }
  },

  actions: {
    async fetchContacts() {
      this.isLoading = true

      try {
        const authStore = useAuthStore()
        const { data } = await useFetch<Contact[]>('/api/contacts', {
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        if (data.value) {
          this.contacts = data.value.filter(c => !c.isBlocked)
          this.blockedUsers = data.value.filter(c => c.isBlocked)
          this.favorites = data.value.filter(c => c.isFavorite)
        }
      } finally {
        this.isLoading = false
      }
    },

    async searchUsers(query: string) {
      if (!query || query.length < 2) {
        this.searchResults = []
        return
      }

      this.isSearching = true

      try {
        const authStore = useAuthStore()
        const { data } = await useFetch<UserProfile[]>('/api/contacts/search', {
          query: { q: query },
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        if (data.value) {
          this.searchResults = data.value
        }
      } finally {
        this.isSearching = false
      }
    },

    async addContact(contactId: string, nickname?: string) {
      const authStore = useAuthStore()

      try {
        const contact = await $fetch<Contact>('/api/contacts', {
          method: 'POST',
          body: { contactId, nickname },
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        this.contacts.push(contact)
        return contact
      } catch (error: any) {
        throw new Error(error?.data?.message || 'Failed to add contact')
      }
    },

    async removeContact(contactId: string) {
      const authStore = useAuthStore()

      try {
        await $fetch(`/api/contacts/${contactId}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        this.contacts = this.contacts.filter(c => c.contactId !== contactId)
        this.favorites = this.favorites.filter(c => c.contactId !== contactId)
      } catch (error: any) {
        throw new Error(error?.data?.message || 'Failed to remove contact')
      }
    },

    async updateContact(contactId: string, updates: { nickname?: string; isFavorite?: boolean }) {
      const authStore = useAuthStore()

      try {
        const contact = await $fetch<Contact>(`/api/contacts/${contactId}`, {
          method: 'PATCH',
          body: updates,
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        const index = this.contacts.findIndex(c => c.contactId === contactId)
        if (index !== -1) {
          this.contacts[index] = contact
        }

        // Update favorites list
        if (contact.isFavorite) {
          if (!this.favorites.some(c => c.contactId === contactId)) {
            this.favorites.push(contact)
          }
        } else {
          this.favorites = this.favorites.filter(c => c.contactId !== contactId)
        }

        return contact
      } catch (error: any) {
        throw new Error(error?.data?.message || 'Failed to update contact')
      }
    },

    async blockUser(contactId: string) {
      const authStore = useAuthStore()

      try {
        const contact = await $fetch<Contact>(`/api/contacts/${contactId}/block`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        this.contacts = this.contacts.filter(c => c.contactId !== contactId)
        this.favorites = this.favorites.filter(c => c.contactId !== contactId)
        this.blockedUsers.push(contact)

        return contact
      } catch (error: any) {
        throw new Error(error?.data?.message || 'Failed to block user')
      }
    },

    async unblockUser(contactId: string) {
      const authStore = useAuthStore()

      try {
        const contact = await $fetch<Contact>(`/api/contacts/${contactId}/unblock`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authStore.accessToken}`
          }
        })

        this.blockedUsers = this.blockedUsers.filter(c => c.contactId !== contactId)
        this.contacts.push(contact)

        return contact
      } catch (error: any) {
        throw new Error(error?.data?.message || 'Failed to unblock user')
      }
    },

    updateContactStatus(contactId: string, status: UserProfile['status']) {
      const contact = this.contacts.find(c => c.contactId === contactId)
      if (contact) {
        contact.contact.status = status
      }
    },

    clearSearch() {
      this.searchResults = []
    }
  }
})
