<script setup lang="ts">
useHead({
  title: 'Contacts'
})

const contactsStore = useContactsStore()
const authStore = useAuthStore()

// Fetch contacts on mount
onMounted(() => {
  if (authStore.isAuthenticated) {
    contactsStore.fetchContacts()
  }
})

const searchQuery = ref('')
const isSearching = ref(false)
const activeTab = ref<'all' | 'favorites' | 'blocked'>('all')

// Add Contact Modal
const isAddModalOpen = ref(false)
const modalSearchQuery = ref('')
const isModalSearching = ref(false)

function openAddModal() {
  isAddModalOpen.value = true
  modalSearchQuery.value = ''
  contactsStore.clearSearch()
}

function closeAddModal() {
  isAddModalOpen.value = false
  modalSearchQuery.value = ''
  contactsStore.clearSearch()
}

// Debounced search for modal
let modalSearchTimeout: ReturnType<typeof setTimeout>
watch(modalSearchQuery, (query) => {
  clearTimeout(modalSearchTimeout)
  if (query.length >= 2) {
    isModalSearching.value = true
    modalSearchTimeout = setTimeout(() => {
      contactsStore.searchUsers(query)
      isModalSearching.value = false
    }, 300)
  } else {
    contactsStore.clearSearch()
  }
})

// Debounced search
let searchTimeout: ReturnType<typeof setTimeout>
watch(searchQuery, (query) => {
  clearTimeout(searchTimeout)
  if (query.length >= 2) {
    isSearching.value = true
    searchTimeout = setTimeout(() => {
      contactsStore.searchUsers(query)
      isSearching.value = false
    }, 300)
  } else {
    contactsStore.clearSearch()
  }
})

const displayedContacts = computed(() => {
  if (activeTab.value === 'favorites') return contactsStore.favorites
  if (activeTab.value === 'blocked') return contactsStore.blockedUsers
  return contactsStore.sortedContacts
})

async function addContact(userId: string) {
  try {
    await contactsStore.addContact(userId)
    contactsStore.clearSearch()
    searchQuery.value = ''
    modalSearchQuery.value = ''
    closeAddModal()

    const toast = useToast()
    toast.add({
      title: 'Contact added',
      description: 'Contact has been added successfully',
      color: 'green'
    })
  } catch (error: any) {
    console.error('Failed to add contact:', error)

    const toast = useToast()
    toast.add({
      title: 'Failed to add contact',
      description: error.message || 'An error occurred',
      color: 'red'
    })
  }
}

async function removeContact(contactId: string) {
  try {
    await contactsStore.removeContact(contactId)
  } catch (error) {
    console.error('Failed to remove contact:', error)
  }
}

async function toggleFavorite(contactId: string, currentValue: boolean) {
  try {
    await contactsStore.updateContact(contactId, { isFavorite: !currentValue })
  } catch (error) {
    console.error('Failed to update contact:', error)
  }
}

async function blockContact(contactId: string) {
  try {
    await contactsStore.blockUser(contactId)
  } catch (error) {
    console.error('Failed to block contact:', error)
  }
}

async function unblockContact(contactId: string) {
  try {
    await contactsStore.unblockUser(contactId)
  } catch (error) {
    console.error('Failed to unblock contact:', error)
  }
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="p-6 border-b border-white/10">
      <div class="flex items-center justify-between mb-6">
        <h1 class="font-display text-2xl font-bold text-white">Contacts</h1>
        <button
          class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-medium shadow-lg shadow-violet-500/25 transition-all"
          @click="openAddModal"
        >
          <UIcon name="i-heroicons-user-plus" class="w-5 h-5" />
          <span>Add Contact</span>
        </button>
      </div>

      <!-- Search -->
      <div class="relative mb-4">
        <div class="absolute left-4 top-1/2 -translate-y-1/2">
          <UIcon name="i-heroicons-magnifying-glass" class="w-5 h-5 text-zinc-500" />
        </div>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search contacts or find users..."
          class="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
        />
        <div v-if="isSearching" class="absolute right-4 top-1/2 -translate-y-1/2">
          <UIcon name="i-heroicons-arrow-path" class="w-5 h-5 text-zinc-500 animate-spin" />
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2">
        <button
          v-for="tab in [
            { key: 'all', label: 'All', count: contactsStore.contacts.length },
            { key: 'favorites', label: 'Favorites', count: contactsStore.favorites.length },
            { key: 'blocked', label: 'Blocked', count: contactsStore.blockedUsers.length }
          ]"
          :key="tab.key"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
          :class="activeTab === tab.key
            ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
            : 'text-zinc-400 hover:text-white hover:bg-white/5'"
          @click="activeTab = tab.key as 'all' | 'favorites' | 'blocked'"
        >
          {{ tab.label }} ({{ tab.count }})
        </button>
      </div>
    </div>

    <!-- Search Results -->
    <div v-if="searchQuery.length >= 2 && contactsStore.searchResults.length > 0" class="border-b border-white/10">
      <p class="px-6 py-3 text-sm text-zinc-500 bg-white/5">
        Search Results
      </p>
      <div class="divide-y divide-white/5">
        <div
          v-for="user in contactsStore.searchResults"
          :key="user.id"
          class="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors"
        >
          <UAvatar :src="user.avatar" :alt="user.displayName || user.username" size="md" class="ring-2 ring-white/10" />
          <div class="flex-1 min-w-0">
            <p class="font-medium text-white truncate">
              {{ user.displayName || user.username }}
            </p>
            <p class="text-sm text-zinc-500 truncate">@{{ user.username }}</p>
          </div>
          <button
            v-if="!contactsStore.contacts.some(c => c.contactId === user.id)"
            class="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600/20 text-violet-400 hover:bg-violet-600/30 transition-colors"
            @click="addContact(user.id)"
          >
            <UIcon name="i-heroicons-user-plus" class="w-4 h-4" />
            Add
          </button>
          <span v-else class="text-sm text-zinc-500">Already added</span>
        </div>
      </div>
    </div>

    <!-- Contacts List -->
    <div class="flex-1 overflow-y-auto nexus-scrollbar">
      <div v-if="contactsStore.isLoading" class="p-12 text-center">
        <UIcon name="i-heroicons-arrow-path" class="w-10 h-10 animate-spin text-zinc-600" />
      </div>

      <div v-else-if="displayedContacts.length === 0" class="p-12 text-center">
        <div class="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
          <UIcon name="i-heroicons-users" class="w-8 h-8 text-zinc-600" />
        </div>
        <p class="text-zinc-500">
          <template v-if="activeTab === 'all'">No contacts yet</template>
          <template v-else-if="activeTab === 'favorites'">No favorite contacts</template>
          <template v-else>No blocked users</template>
        </p>
      </div>

      <div v-else class="divide-y divide-white/5">
        <div
          v-for="contact in displayedContacts"
          :key="contact.id"
          class="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors group"
        >
          <div class="relative">
            <UAvatar
              :src="contact.contact.avatar"
              :alt="contact.nickname || contact.contact.displayName || contact.contact.username"
              size="md"
              class="ring-2 ring-white/10"
            />
            <div class="absolute -bottom-0.5 -right-0.5">
              <PresenceIndicator
                :status="contact.contact.status"
                :last-seen="contact.contact.lastSeen"
                size="sm"
              />
            </div>
          </div>

          <div class="flex-1 min-w-0">
            <p class="font-medium text-white truncate flex items-center gap-2">
              {{ contact.nickname || contact.contact.displayName || contact.contact.username }}
              <UIcon v-if="contact.isFavorite" name="i-heroicons-star-solid" class="w-4 h-4 text-yellow-500" />
            </p>
            <p class="text-sm text-zinc-500 truncate">
              @{{ contact.contact.username }}
              <span v-if="contact.contact.statusMessage"> · {{ contact.contact.statusMessage }}</span>
            </p>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <template v-if="activeTab !== 'blocked'">
              <button class="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                <UIcon name="i-heroicons-chat-bubble-left" class="w-5 h-5 text-zinc-400" />
              </button>
              <button class="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                <UIcon name="i-heroicons-phone" class="w-5 h-5 text-zinc-400" />
              </button>
              <button class="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                <UIcon name="i-heroicons-video-camera" class="w-5 h-5 text-zinc-400" />
              </button>

              <UDropdownMenu>
                <button class="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                  <UIcon name="i-heroicons-ellipsis-vertical" class="w-5 h-5 text-zinc-400" />
                </button>
                <template #content>
                  <UDropdownItem
                    :icon="contact.isFavorite ? 'i-heroicons-star' : 'i-heroicons-star-solid'"
                    @click="toggleFavorite(contact.contactId, contact.isFavorite)"
                  >
                    {{ contact.isFavorite ? 'Remove from favorites' : 'Add to favorites' }}
                  </UDropdownItem>
                  <UDropdownItem icon="i-heroicons-pencil">
                    Edit nickname
                  </UDropdownItem>
                  <UDropdownItem icon="i-heroicons-no-symbol" color="red" @click="blockContact(contact.contactId)">
                    Block user
                  </UDropdownItem>
                  <UDropdownItem icon="i-heroicons-trash" color="red" @click="removeContact(contact.contactId)">
                    Remove contact
                  </UDropdownItem>
                </template>
              </UDropdownMenu>
            </template>

            <template v-else>
              <button
                class="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 text-sm font-medium transition-colors"
                @click="unblockContact(contact.contactId)"
              >
                Unblock
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Contact Modal -->
    <UModal v-model:open="isAddModalOpen">
      <template #content>
        <div class="p-6 bg-[#111] border border-white/10 rounded-2xl">
          <div class="flex items-center justify-between mb-6">
            <h2 class="font-display text-xl font-semibold text-white">Add Contact</h2>
            <button
              class="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
              @click="closeAddModal"
            >
              <UIcon name="i-heroicons-x-mark" class="w-5 h-5 text-zinc-400" />
            </button>
          </div>

          <div class="relative mb-6">
            <div class="absolute left-4 top-1/2 -translate-y-1/2">
              <UIcon name="i-heroicons-magnifying-glass" class="w-5 h-5 text-zinc-500" />
            </div>
            <input
              v-model="modalSearchQuery"
              type="text"
              placeholder="Search by username or email..."
              autofocus
              class="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
            />
          </div>

          <div v-if="modalSearchQuery.length < 2" class="text-center py-12">
            <div class="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
              <UIcon name="i-heroicons-user-group" class="w-7 h-7 text-zinc-600" />
            </div>
            <p class="text-zinc-500">Type at least 2 characters to search for users</p>
          </div>

          <div v-else-if="isModalSearching" class="text-center py-12">
            <UIcon name="i-heroicons-arrow-path" class="w-10 h-10 animate-spin text-zinc-600" />
          </div>

          <div v-else-if="contactsStore.searchResults.length === 0" class="text-center py-12">
            <div class="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
              <UIcon name="i-heroicons-user-minus" class="w-7 h-7 text-zinc-600" />
            </div>
            <p class="text-zinc-500">No users found matching "{{ modalSearchQuery }}"</p>
          </div>

          <div v-else class="divide-y divide-white/5 max-h-80 overflow-y-auto nexus-scrollbar">
            <div
              v-for="user in contactsStore.searchResults"
              :key="user.id"
              class="flex items-center gap-4 py-4"
            >
              <UAvatar :src="user.avatar" :alt="user.displayName || user.username" size="md" class="ring-2 ring-white/10" />
              <div class="flex-1 min-w-0">
                <p class="font-medium text-white truncate">
                  {{ user.displayName || user.username }}
                </p>
                <p class="text-sm text-zinc-500 truncate">@{{ user.username }}</p>
              </div>
              <button
                v-if="!contactsStore.contacts.some(c => c.contactId === user.id)"
                class="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600/20 text-violet-400 hover:bg-violet-600/30 transition-colors"
                @click="addContact(user.id)"
              >
                <UIcon name="i-heroicons-user-plus" class="w-4 h-4" />
                Add
              </button>
              <span v-else class="text-sm text-emerald-400 flex items-center gap-1">
                <UIcon name="i-heroicons-check-circle" class="w-4 h-4" />
                Added
              </span>
            </div>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
