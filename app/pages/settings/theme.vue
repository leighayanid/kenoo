<script setup lang="ts">
useHead({
  title: 'Theme Settings'
})

const colorMode = useColorMode()
const router = useRouter()
const toast = useToast()

// Theme options
const themes = [
  {
    value: 'light',
    label: 'Light',
    description: 'Clean and bright appearance',
    icon: 'i-heroicons-sun'
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'Easy on the eyes in low light',
    icon: 'i-heroicons-moon'
  },
  {
    value: 'system',
    label: 'System',
    description: 'Match your device settings',
    icon: 'i-heroicons-computer-desktop'
  }
]

const selectedTheme = ref(colorMode.preference)

// Watch for theme changes
watch(selectedTheme, (newTheme) => {
  colorMode.preference = newTheme
  toast.add({
    title: 'Theme updated',
    description: `Switched to ${newTheme} mode`,
    color: 'green'
  })
})

// Additional appearance settings
const compactMode = ref(false)
const animationsEnabled = ref(true)
const fontSize = ref('medium')

const fontSizeOptions = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' }
]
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
        <h1 class="text-2xl font-bold text-neutral-900 dark:text-white">Theme Settings</h1>
      </div>

      <div class="space-y-6">
        <!-- Theme Selection -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-paint-brush" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Appearance</h2>
            </div>
          </template>

          <div class="space-y-3">
            <div
              v-for="theme in themes"
              :key="theme.value"
              class="relative"
            >
              <label
                class="flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all"
                :class="[
                  selectedTheme === theme.value
                    ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
                    : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
                ]"
              >
                <input
                  v-model="selectedTheme"
                  type="radio"
                  :value="theme.value"
                  class="sr-only"
                />
                <div
                  class="w-12 h-12 rounded-lg flex items-center justify-center"
                  :class="[
                    selectedTheme === theme.value
                      ? 'bg-violet-500 text-white'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                  ]"
                >
                  <UIcon :name="theme.icon" class="w-6 h-6" />
                </div>
                <div class="flex-1">
                  <p class="font-semibold text-neutral-900 dark:text-white">{{ theme.label }}</p>
                  <p class="text-sm text-neutral-600 dark:text-neutral-400">{{ theme.description }}</p>
                </div>
                <UIcon
                  v-if="selectedTheme === theme.value"
                  name="i-heroicons-check-circle-solid"
                  class="w-6 h-6 text-violet-500"
                />
              </label>
            </div>
          </div>
        </UCard>

        <!-- Display Options -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-adjustments-horizontal" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Display Options</h2>
            </div>
          </template>

          <div class="space-y-6">
            <!-- Font Size -->
            <div>
              <label class="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                Font Size
              </label>
              <USelectMenu
                v-model="fontSize"
                :options="fontSizeOptions"
                option-attribute="label"
                value-attribute="value"
              />
            </div>

            <!-- Compact Mode -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Compact Mode</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Reduce spacing for more content on screen
                </p>
              </div>
              <UToggle v-model="compactMode" />
            </div>

            <!-- Animations -->
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-neutral-900 dark:text-white">Animations</p>
                <p class="text-sm text-neutral-600 dark:text-neutral-400">
                  Enable smooth transitions and animations
                </p>
              </div>
              <UToggle v-model="animationsEnabled" />
            </div>
          </div>
        </UCard>

        <!-- Theme Preview -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-eye" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Preview</h2>
            </div>
          </template>

          <div class="space-y-3">
            <!-- Sample Message Bubble -->
            <div class="flex justify-end">
              <div class="max-w-xs bg-violet-500 text-white rounded-2xl rounded-tr-sm px-4 py-2">
                <p class="text-sm">This is how your messages will look</p>
                <span class="text-xs opacity-75">12:34 PM</span>
              </div>
            </div>

            <!-- Sample Received Message -->
            <div class="flex justify-start">
              <div class="max-w-xs bg-neutral-100 dark:bg-neutral-800 rounded-2xl rounded-tl-sm px-4 py-2">
                <p class="text-sm text-neutral-900 dark:text-white">And this is how received messages appear</p>
                <span class="text-xs text-neutral-500">12:35 PM</span>
              </div>
            </div>
          </div>
        </UCard>
      </div>
    </div>
  </div>
</template>
