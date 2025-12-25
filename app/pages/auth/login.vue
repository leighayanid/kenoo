<script setup lang="ts">
definePageMeta({
  layout: 'auth'
})

useHead({
  title: 'Sign In'
})

const authStore = useAuthStore()
const router = useRouter()

const form = reactive({
  email: '',
  password: ''
})

const isLoading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''
  isLoading.value = true

  try {
    await authStore.login(form.email, form.password)
    router.push('/chats')
  } catch (e: any) {
    error.value = e.message || 'Login failed'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div>
    <h2 class="font-display text-2xl font-bold text-center text-white mb-2">
      Welcome back
    </h2>
    <p class="text-center text-zinc-400 mb-8">
      Sign in to continue to Keno
    </p>

    <form @submit.prevent="handleLogin" class="space-y-5">
      <!-- Error Alert -->
      <div
        v-if="error"
        class="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
      >
        <UIcon name="i-heroicons-exclamation-circle" class="w-5 h-5 text-red-400 shrink-0" />
        <p class="text-sm text-red-400">{{ error }}</p>
      </div>

      <!-- Email Field -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-zinc-300">Email</label>
        <div class="relative">
          <div class="absolute left-4 top-1/2 -translate-y-1/2">
            <UIcon name="i-heroicons-envelope" class="w-5 h-5 text-zinc-500" />
          </div>
          <input
            v-model="form.email"
            type="email"
            placeholder="you@example.com"
            class="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
            :disabled="isLoading"
          />
        </div>
      </div>

      <!-- Password Field -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-zinc-300">Password</label>
        <div class="relative">
          <div class="absolute left-4 top-1/2 -translate-y-1/2">
            <UIcon name="i-heroicons-lock-closed" class="w-5 h-5 text-zinc-500" />
          </div>
          <input
            v-model="form.password"
            type="password"
            placeholder="Enter your password"
            class="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
            :disabled="isLoading"
          />
        </div>
      </div>

      <!-- Remember & Forgot -->
      <div class="flex items-center justify-between">
        <label class="flex items-center gap-2 cursor-pointer group">
          <input
            type="checkbox"
            class="w-4 h-4 rounded bg-white/5 border-white/20 text-violet-500 focus:ring-violet-500/20 focus:ring-offset-0"
          />
          <span class="text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors">Remember me</span>
        </label>
        <NuxtLink
          to="/auth/forgot-password"
          class="text-sm text-violet-400 hover:text-violet-300 transition-colors"
        >
          Forgot password?
        </NuxtLink>
      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        :disabled="isLoading"
        class="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-violet-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <UIcon v-if="isLoading" name="i-heroicons-arrow-path" class="w-5 h-5 animate-spin" />
        <span>{{ isLoading ? 'Signing in...' : 'Sign in' }}</span>
      </button>
    </form>

    <!-- Divider -->
    <div class="relative my-8">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-white/10" />
      </div>
      <div class="relative flex justify-center">
        <span class="px-4 text-sm text-zinc-500 bg-transparent">
          Don't have an account?
        </span>
      </div>
    </div>

    <!-- Create Account Button -->
    <NuxtLink to="/auth/register" class="block">
      <button
        type="button"
        class="w-full py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white font-medium transition-all"
      >
        Create account
      </button>
    </NuxtLink>
  </div>
</template>
