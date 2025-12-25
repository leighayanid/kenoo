<script setup lang="ts">
useHead({
  title: 'Profile Settings'
})

const authStore = useAuthStore()
const toast = useToast()
const router = useRouter()

// Form state
const displayName = ref(authStore.user?.displayName || '')
const bio = ref(authStore.user?.bio || '')
const location = ref(authStore.user?.location || '')
const statusMessage = ref(authStore.user?.statusMessage || '')
const avatar = ref(authStore.user?.avatar || '')

const isLoading = ref(false)
const isSaving = ref(false)

// Save profile changes
async function saveProfile() {
  isSaving.value = true
  try {
    await authStore.updateProfile({
      displayName: displayName.value || undefined,
      bio: bio.value || undefined,
      location: location.value || undefined,
      statusMessage: statusMessage.value || undefined,
      avatar: avatar.value || undefined
    })

    toast.add({
      title: 'Profile updated',
      description: 'Your profile has been successfully updated',
      color: 'green'
    })
  } catch (error: any) {
    toast.add({
      title: 'Failed to update profile',
      description: error.message || 'Please try again',
      color: 'red'
    })
  } finally {
    isSaving.value = false
  }
}

// Reset form
function resetForm() {
  displayName.value = authStore.user?.displayName || ''
  bio.value = authStore.user?.bio || ''
  location.value = authStore.user?.location || ''
  statusMessage.value = authStore.user?.statusMessage || ''
  avatar.value = authStore.user?.avatar || ''
}

// Check if form has changes
const hasChanges = computed(() => {
  return (
    displayName.value !== (authStore.user?.displayName || '') ||
    bio.value !== (authStore.user?.bio || '') ||
    location.value !== (authStore.user?.location || '') ||
    statusMessage.value !== (authStore.user?.statusMessage || '') ||
    avatar.value !== (authStore.user?.avatar || '')
  )
})
</script>

<template>
  <div class="h-full overflow-y-auto">
    <div class="max-w-2xl mx-auto p-6">
      <!-- Header -->
      <div class="flex items-center gap-4 mb-6">
        <UButton
          icon="i-heroicons-arrow-left"
          variant="ghost"
          @click="router.push('/settings')"
        />
        <h1 class="text-2xl font-bold text-neutral-900 dark:text-white">Profile Settings</h1>
      </div>

      <div class="space-y-6">
        <!-- Avatar Section -->
        <UCard>
          <template #header>
            <h2 class="text-lg font-semibold">Profile Picture</h2>
          </template>

          <div class="flex items-center gap-6">
            <UAvatar
              :src="avatar || authStore.user?.avatar"
              :alt="displayName || authStore.user?.username"
              size="3xl"
            />
            <div class="flex-1">
              <p class="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
                Upload a profile picture or use a URL
              </p>
              <UInput
                v-model="avatar"
                placeholder="https://example.com/avatar.jpg"
                icon="i-heroicons-photo"
              />
            </div>
          </div>
        </UCard>

        <!-- Basic Info -->
        <UCard>
          <template #header>
            <h2 class="text-lg font-semibold">Basic Information</h2>
          </template>

          <div class="space-y-4">
            <!-- Username (readonly) -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Username
              </label>
              <UInput
                :model-value="authStore.user?.username"
                disabled
                icon="i-heroicons-at-symbol"
              />
              <p class="mt-1 text-xs text-neutral-500">Username cannot be changed</p>
            </div>

            <!-- Email (readonly) -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Email
              </label>
              <UInput
                :model-value="authStore.user?.email"
                disabled
                icon="i-heroicons-envelope"
              />
              <p class="mt-1 text-xs text-neutral-500">Email cannot be changed</p>
            </div>

            <!-- Display Name -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Display Name
              </label>
              <UInput
                v-model="displayName"
                placeholder="Your display name"
                icon="i-heroicons-user"
              />
            </div>

            <!-- Status Message -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Status Message
              </label>
              <UInput
                v-model="statusMessage"
                placeholder="What's on your mind?"
                icon="i-heroicons-chat-bubble-left"
              />
            </div>

            <!-- Bio -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Bio
              </label>
              <UTextarea
                v-model="bio"
                placeholder="Tell us about yourself..."
                :rows="4"
              />
              <p class="mt-1 text-xs text-neutral-500">{{ bio.length }}/500 characters</p>
            </div>

            <!-- Location -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Location
              </label>
              <UInput
                v-model="location"
                placeholder="City, Country"
                icon="i-heroicons-map-pin"
              />
            </div>
          </div>
        </UCard>

        <!-- Action Buttons -->
        <div class="flex gap-3">
          <UButton
            :loading="isSaving"
            :disabled="!hasChanges"
            color="violet"
            size="lg"
            block
            @click="saveProfile"
          >
            Save Changes
          </UButton>
          <UButton
            :disabled="!hasChanges"
            variant="outline"
            size="lg"
            @click="resetForm"
          >
            Reset
          </UButton>
        </div>
      </div>
    </div>
  </div>
</template>
