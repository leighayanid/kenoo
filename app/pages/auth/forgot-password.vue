<script setup lang="ts">
definePageMeta({
  layout: 'auth'
})

useHead({
  title: 'Forgot Password'
})

const form = reactive({
  email: ''
})

const isLoading = ref(false)
const isSubmitted = ref(false)
const error = ref('')

async function handleSubmit() {
  error.value = ''
  isLoading.value = true

  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: form.email }
    })
    isSubmitted.value = true
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to send reset email'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div>
    <h2 class="font-display text-2xl font-bold text-center text-white mb-2">
      Forgot password?
    </h2>
    <p class="text-center text-zinc-400 mb-8">
      No worries, we'll send you reset instructions.
    </p>

    <!-- Success State -->
    <div v-if="isSubmitted" class="text-center">
      <div class="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-6">
        <UIcon name="i-heroicons-check" class="w-8 h-8 text-emerald-400" />
      </div>
      <h3 class="font-display text-lg font-semibold text-white mb-2">
        Check your email
      </h3>
      <p class="text-zinc-400 mb-8">
        We sent a password reset link to<br />
        <span class="text-white font-medium">{{ form.email }}</span>
      </p>
      <NuxtLink to="/auth/login" class="block">
        <button
          type="button"
          class="w-full py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white font-medium transition-all"
        >
          Back to login
        </button>
      </NuxtLink>
    </div>

    <!-- Form State -->
    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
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

      <!-- Submit Button -->
      <button
        type="submit"
        :disabled="isLoading"
        class="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-violet-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <UIcon v-if="isLoading" name="i-heroicons-arrow-path" class="w-5 h-5 animate-spin" />
        <span>{{ isLoading ? 'Sending...' : 'Send reset link' }}</span>
      </button>
    </form>

    <!-- Back to Login -->
    <div v-if="!isSubmitted" class="mt-8 text-center">
      <NuxtLink
        to="/auth/login"
        class="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
        Back to login
      </NuxtLink>
    </div>
  </div>
</template>
