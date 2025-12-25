<script setup lang="ts">
definePageMeta({
  layout: 'auth'
})

useHead({
  title: 'Create Account'
})

const authStore = useAuthStore()
const router = useRouter()

const form = reactive({
  email: '',
  username: '',
  password: '',
  confirmPassword: ''
})

const isLoading = ref(false)
const error = ref('')

const passwordStrength = computed(() => {
  const password = form.password
  let strength = 0

  if (password.length >= 8) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[a-z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  if (/[^A-Za-z0-9]/.test(password)) strength++

  return strength
})

const passwordStrengthLabel = computed(() => {
  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong']
  return labels[passwordStrength.value - 1] || ''
})

const passwordStrengthColor = computed(() => {
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500', 'bg-emerald-500']
  return colors[passwordStrength.value - 1] || 'bg-zinc-700'
})

const passwordStrengthTextColor = computed(() => {
  const colors = ['text-red-400', 'text-orange-400', 'text-yellow-400', 'text-lime-400', 'text-emerald-400']
  return colors[passwordStrength.value - 1] || 'text-zinc-500'
})

async function handleRegister() {
  error.value = ''

  if (form.password !== form.confirmPassword) {
    error.value = 'Passwords do not match'
    return
  }

  isLoading.value = true

  try {
    await authStore.register(form.email, form.username, form.password)
    await authStore.login(form.email, form.password)
    router.push('/chats')
  } catch (e: any) {
    error.value = e.message || 'Registration failed'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div>
    <h2 class="font-display text-2xl font-bold text-center text-white mb-2">
      Create your account
    </h2>
    <p class="text-center text-zinc-400 mb-8">
      Join Keno and start connecting
    </p>

    <form @submit.prevent="handleRegister" class="space-y-5">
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

      <!-- Username Field -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-zinc-300">Username</label>
        <div class="relative">
          <div class="absolute left-4 top-1/2 -translate-y-1/2">
            <UIcon name="i-heroicons-at-symbol" class="w-5 h-5 text-zinc-500" />
          </div>
          <input
            v-model="form.username"
            type="text"
            placeholder="john_doe"
            class="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
            :disabled="isLoading"
          />
        </div>
        <p class="text-xs text-zinc-500">3-30 characters, letters, numbers, underscore</p>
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
            placeholder="Create a strong password"
            class="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
            :disabled="isLoading"
          />
        </div>
        <!-- Password Strength Indicator -->
        <div v-if="form.password" class="space-y-2">
          <div class="flex gap-1 h-1">
            <div
              v-for="i in 5"
              :key="i"
              class="flex-1 rounded-full transition-colors"
              :class="i <= passwordStrength ? passwordStrengthColor : 'bg-zinc-800'"
            />
          </div>
          <p class="text-xs" :class="passwordStrengthTextColor">
            {{ passwordStrengthLabel }}
          </p>
        </div>
      </div>

      <!-- Confirm Password Field -->
      <div class="space-y-2">
        <label class="text-sm font-medium text-zinc-300">Confirm Password</label>
        <div class="relative">
          <div class="absolute left-4 top-1/2 -translate-y-1/2">
            <UIcon name="i-heroicons-lock-closed" class="w-5 h-5 text-zinc-500" />
          </div>
          <input
            v-model="form.confirmPassword"
            type="password"
            placeholder="Confirm your password"
            class="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
            :disabled="isLoading"
          />
        </div>
      </div>

      <!-- Terms -->
      <p class="text-sm text-zinc-500">
        By creating an account, you agree to our
        <NuxtLink to="/terms" class="text-violet-400 hover:text-violet-300 transition-colors">Terms of Service</NuxtLink>
        and
        <NuxtLink to="/privacy" class="text-violet-400 hover:text-violet-300 transition-colors">Privacy Policy</NuxtLink>.
      </p>

      <!-- Submit Button -->
      <button
        type="submit"
        :disabled="isLoading"
        class="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-violet-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <UIcon v-if="isLoading" name="i-heroicons-arrow-path" class="w-5 h-5 animate-spin" />
        <span>{{ isLoading ? 'Creating account...' : 'Create account' }}</span>
      </button>
    </form>

    <!-- Sign In Link -->
    <div class="mt-8 text-center">
      <span class="text-zinc-500">Already have an account?</span>
      <NuxtLink to="/auth/login" class="text-violet-400 hover:text-violet-300 transition-colors ml-1">
        Sign in
      </NuxtLink>
    </div>
  </div>
</template>
