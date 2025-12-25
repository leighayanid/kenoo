<script setup lang="ts">
definePageMeta({
  layout: false
})

useHead({
  title: 'Keno - Secure Chat, Crystal Clear Calls'
})

const coreFeatures = [
  {
    icon: 'i-heroicons-video-camera',
    title: 'HD Video Calls',
    description: 'Crystal clear video with adaptive quality. Connect face-to-face, anywhere in the world.',
    gradient: 'from-violet-500 to-purple-600'
  },
  {
    icon: 'i-heroicons-chat-bubble-left-right',
    title: 'Instant Messaging',
    description: 'Real-time messages with read receipts, typing indicators, and rich media support.',
    gradient: 'from-cyan-500 to-blue-600'
  },
  {
    icon: 'i-heroicons-shield-check',
    title: 'End-to-End Encrypted',
    description: 'Your conversations are protected with military-grade encryption. Privacy by design.',
    gradient: 'from-emerald-500 to-teal-600'
  },
  {
    icon: 'i-heroicons-sparkles',
    title: 'AI-Powered',
    description: 'Smart replies, message translation, and conversation summaries powered by AI.',
    gradient: 'from-pink-500 to-rose-600'
  }
]

const stats = [
  { value: '10M+', label: 'Active Users' },
  { value: '99.9%', label: 'Uptime' },
  { value: '150+', label: 'Countries' },
  { value: '<50ms', label: 'Latency' }
]

// Demo chat messages
const messages = ref([
  { sender: 'them', text: 'Hey! Ready for the call?', time: '2:30 PM', avatar: 'AK' },
  { sender: 'me', text: 'Just a minute, finishing something up', time: '2:31 PM' },
  { sender: 'them', text: 'No rush, I\'ll set up the screen share', time: '2:31 PM', avatar: 'AK' }
])

const isTyping = ref(true)
let typingInterval: NodeJS.Timeout | null = null

onMounted(() => {
  typingInterval = setInterval(() => {
    isTyping.value = !isTyping.value
  }, 2500)
})

onUnmounted(() => {
  if (typingInterval) clearInterval(typingInterval)
})
</script>

<template>
  <div class="min-h-screen bg-[#050505] text-white overflow-x-hidden">
    <!-- Gradient Mesh Background -->
    <div class="fixed inset-0 gradient-mesh pointer-events-none" />
    <div class="fixed inset-0 grid-pattern pointer-events-none opacity-50" />

    <!-- Floating Orbs -->
    <div class="orb orb-accent w-[500px] h-[500px] -top-48 -left-48 animate-pulse-glow" />
    <div class="orb orb-cyan w-[400px] h-[400px] top-1/3 -right-48 animate-pulse-glow" style="animation-delay: 2s;" />
    <div class="orb orb-pink w-[300px] h-[300px] bottom-1/4 left-1/4 animate-pulse-glow" style="animation-delay: 4s;" />

    <!-- Navigation -->
    <header class="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="flex items-center justify-between h-20">
          <!-- Logo -->
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center glow-accent-sm">
              <KenoLogo size="sm" class="text-white" />
            </div>
            <span class="font-display text-xl font-bold tracking-tight">Keno</span>
          </div>

          <!-- Nav Links -->
          <nav class="hidden md:flex items-center gap-8">
            <a href="#features" class="text-sm text-zinc-400 hover:text-white transition-colors">Features</a>
            <a href="#security" class="text-sm text-zinc-400 hover:text-white transition-colors">Security</a>
            <a href="#download" class="text-sm text-zinc-400 hover:text-white transition-colors">Download</a>
          </nav>

          <!-- CTA Buttons -->
          <div class="flex items-center gap-3">
            <NuxtLink to="/auth/login">
              <UButton variant="ghost" color="neutral" class="text-zinc-300 hover:text-white">
                Sign In
              </UButton>
            </NuxtLink>
            <NuxtLink to="/auth/register">
              <UButton class="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 border-0 shadow-lg shadow-violet-500/25">
                Get Started
              </UButton>
            </NuxtLink>
          </div>
        </div>
      </div>
    </header>

    <!-- Hero Section -->
    <section class="relative pt-40 pb-32 lg:pt-48 lg:pb-40">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
          <!-- Hero Content -->
          <div class="relative z-10">
            <!-- Badge -->
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 animate-fade-in-up">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span class="text-sm text-zinc-300">Now with AI-powered features</span>
            </div>

            <!-- Headline -->
            <h1 class="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-8 animate-fade-in-up delay-100">
              Connect with
              <span class="gradient-text">clarity</span>
              and
              <span class="gradient-text">confidence</span>
            </h1>

            <!-- Subheadline -->
            <p class="text-xl text-zinc-400 leading-relaxed mb-10 max-w-xl animate-fade-in-up delay-200">
              Secure messaging and crystal-clear video calls for teams and friends.
              End-to-end encrypted. AI-enhanced. Beautifully designed.
            </p>

            <!-- CTA Buttons -->
            <div class="flex flex-col sm:flex-row gap-4 mb-12 animate-fade-in-up delay-300">
              <NuxtLink to="/auth/register">
                <UButton
                  size="xl"
                  class="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 border-0 shadow-xl shadow-violet-500/30 px-8"
                >
                  <template #leading>
                    <UIcon name="i-heroicons-play-circle-solid" class="w-5 h-5" />
                  </template>
                  Start Free
                </UButton>
              </NuxtLink>
              <NuxtLink to="/call/new">
                <UButton
                  size="xl"
                  variant="outline"
                  class="w-full sm:w-auto border-zinc-700 hover:border-zinc-500 hover:bg-white/5 px-8"
                >
                  Try Instant Call
                  <template #trailing>
                    <UIcon name="i-heroicons-arrow-right" class="w-5 h-5" />
                  </template>
                </UButton>
              </NuxtLink>
            </div>

            <!-- Stats -->
            <div class="grid grid-cols-4 gap-6 animate-fade-in-up delay-400">
              <div v-for="stat in stats" :key="stat.label" class="text-center sm:text-left">
                <div class="font-display text-2xl sm:text-3xl font-bold text-white">{{ stat.value }}</div>
                <div class="text-xs sm:text-sm text-zinc-500">{{ stat.label }}</div>
              </div>
            </div>
          </div>

          <!-- Hero Visual -->
          <div class="relative lg:h-[650px] flex items-center justify-center animate-fade-in delay-200">
            <!-- Main Chat Card -->
            <div class="relative w-full max-w-md glass-card rounded-3xl overflow-hidden animate-float">
              <!-- Chat Header -->
              <div class="flex items-center gap-4 p-5 border-b border-white/10">
                <div class="relative">
                  <div class="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center font-display font-bold text-sm">
                    AK
                  </div>
                  <div class="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-[#111] rounded-full" />
                </div>
                <div class="flex-1">
                  <div class="font-display font-semibold">Alex Kim</div>
                  <div class="text-xs text-emerald-400">Online now</div>
                </div>
                <UButton icon="i-heroicons-phone" variant="ghost" size="sm" class="text-zinc-400 hover:text-white" />
                <UButton icon="i-heroicons-video-camera" variant="ghost" size="sm" class="text-zinc-400 hover:text-white" />
              </div>

              <!-- Messages -->
              <div class="p-5 space-y-4 h-72 bg-gradient-to-b from-transparent to-black/20">
                <!-- Received -->
                <div class="flex gap-3">
                  <div class="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                    AK
                  </div>
                  <div class="glass rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%]">
                    <p class="text-sm text-zinc-100">{{ messages[0].text }}</p>
                    <span class="text-xs text-zinc-500 mt-1 block">{{ messages[0].time }}</span>
                  </div>
                </div>

                <!-- Sent -->
                <div class="flex justify-end">
                  <div class="bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%]">
                    <p class="text-sm">{{ messages[1].text }}</p>
                    <span class="text-xs text-violet-200 mt-1 block text-right">{{ messages[1].time }}</span>
                  </div>
                </div>

                <!-- Received -->
                <div class="flex gap-3">
                  <div class="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                    AK
                  </div>
                  <div class="glass rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%]">
                    <p class="text-sm text-zinc-100">{{ messages[2].text }}</p>
                    <span class="text-xs text-zinc-500 mt-1 block">{{ messages[2].time }}</span>
                  </div>
                </div>

                <!-- Typing Indicator -->
                <div v-if="isTyping" class="flex gap-3 items-center">
                  <div class="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-xs font-bold shrink-0">
                    AK
                  </div>
                  <div class="glass rounded-2xl rounded-tl-sm px-4 py-3">
                    <div class="flex gap-1.5">
                      <div class="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" />
                      <div class="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style="animation-delay: 0.15s;" />
                      <div class="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style="animation-delay: 0.3s;" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Input -->
              <div class="p-4 border-t border-white/10">
                <div class="flex items-center gap-3 px-4 py-3 rounded-full bg-white/5 border border-white/10">
                  <UIcon name="i-heroicons-face-smile" class="w-5 h-5 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Type a message..."
                    class="flex-1 bg-transparent border-none outline-none text-sm placeholder-zinc-500"
                  />
                  <div class="w-8 h-8 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 flex items-center justify-center">
                    <UIcon name="i-heroicons-paper-airplane" class="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Floating Video Call Card -->
            <div class="absolute -top-8 -right-8 w-56 glass-card rounded-2xl p-4 animate-float" style="animation-delay: 1s;">
              <div class="flex items-center gap-3 mb-4">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center font-bold text-sm">
                  SM
                </div>
                <div class="flex-1">
                  <div class="font-display font-semibold text-sm">Sarah Miller</div>
                  <div class="text-xs text-zinc-400">Incoming video...</div>
                </div>
              </div>
              <div class="flex gap-2">
                <button class="flex-1 py-2.5 rounded-full bg-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/30 transition-colors">
                  Decline
                </button>
                <button class="flex-1 py-2.5 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500/30 transition-colors">
                  Accept
                </button>
              </div>
            </div>

            <!-- Floating Status Badge -->
            <div class="absolute -bottom-4 -left-8 glass-card rounded-xl px-4 py-3 flex items-center gap-3 animate-float" style="animation-delay: 2s;">
              <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span class="text-sm font-medium">2,847 online now</span>
            </div>

            <!-- Encryption Badge -->
            <div class="absolute top-1/2 -left-16 glass-card rounded-xl p-3 animate-float" style="animation-delay: 0.5s;">
              <UIcon name="i-heroicons-lock-closed" class="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section id="features" class="relative py-32">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <!-- Section Header -->
        <div class="text-center mb-20">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <UIcon name="i-heroicons-cube-transparent" class="w-4 h-4 text-violet-400" />
            <span class="text-sm text-zinc-400">Core Features</span>
          </div>
          <h2 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Everything you need,<br />
            <span class="text-zinc-500">nothing you don't</span>
          </h2>
          <p class="text-xl text-zinc-400 max-w-2xl mx-auto">
            Built for modern communication. Fast, secure, and delightfully simple.
          </p>
        </div>

        <!-- Feature Cards -->
        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(feature, index) in coreFeatures"
            :key="feature.title"
            class="group glass-card glass-card-hover rounded-3xl p-8 transition-all duration-500"
            :style="{ animationDelay: `${index * 100}ms` }"
          >
            <!-- Icon -->
            <div
              class="w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300"
              :class="feature.gradient"
            >
              <UIcon :name="feature.icon" class="w-7 h-7 text-white" />
            </div>

            <!-- Content -->
            <h3 class="font-display text-xl font-semibold mb-3">{{ feature.title }}</h3>
            <p class="text-zinc-400 leading-relaxed">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Security Section -->
    <section id="security" class="relative py-32">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <!-- Visual -->
          <div class="relative">
            <div class="relative z-10 glass-card rounded-3xl p-8 lg:p-12">
              <!-- Lock Animation -->
              <div class="flex items-center justify-center mb-8">
                <div class="relative">
                  <div class="w-32 h-32 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
                    <div class="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-500/30 flex items-center justify-center">
                      <UIcon name="i-heroicons-shield-check" class="w-12 h-12 text-emerald-400" />
                    </div>
                  </div>
                  <div class="absolute inset-0 rounded-full border-2 border-emerald-500/30 animate-ping" />
                </div>
              </div>

              <!-- Encryption Visual -->
              <div class="space-y-4">
                <div class="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <UIcon name="i-heroicons-key" class="w-6 h-6 text-violet-400" />
                  <div class="flex-1">
                    <div class="text-sm font-medium">End-to-End Encryption</div>
                    <div class="text-xs text-zinc-500">AES-256-GCM + X25519</div>
                  </div>
                  <div class="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div class="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <UIcon name="i-heroicons-finger-print" class="w-6 h-6 text-cyan-400" />
                  <div class="flex-1">
                    <div class="text-sm font-medium">Biometric Auth</div>
                    <div class="text-xs text-zinc-500">Face ID & Touch ID</div>
                  </div>
                  <div class="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div class="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <UIcon name="i-heroicons-eye-slash" class="w-6 h-6 text-pink-400" />
                  <div class="flex-1">
                    <div class="text-sm font-medium">Zero Knowledge</div>
                    <div class="text-xs text-zinc-500">We can't read your messages</div>
                  </div>
                  <div class="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
              </div>
            </div>

            <!-- Decorative Glow -->
            <div class="absolute -inset-4 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-3xl blur-3xl -z-10" />
          </div>

          <!-- Content -->
          <div>
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
              <UIcon name="i-heroicons-shield-check" class="w-4 h-4 text-emerald-400" />
              <span class="text-sm text-zinc-400">Security First</span>
            </div>
            <h2 class="font-display text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Your privacy is<br />
              <span class="text-emerald-400">non-negotiable</span>
            </h2>
            <p class="text-xl text-zinc-400 leading-relaxed mb-8">
              Every message, every call, every file is protected with military-grade encryption.
              Not even we can access your data. That's not a feature — it's a promise.
            </p>

            <ul class="space-y-4">
              <li class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <UIcon name="i-heroicons-check" class="w-4 h-4 text-emerald-400" />
                </div>
                <span class="text-zinc-300">Messages encrypted before leaving your device</span>
              </li>
              <li class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <UIcon name="i-heroicons-check" class="w-4 h-4 text-emerald-400" />
                </div>
                <span class="text-zinc-300">Open-source encryption protocols</span>
              </li>
              <li class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <UIcon name="i-heroicons-check" class="w-4 h-4 text-emerald-400" />
                </div>
                <span class="text-zinc-300">Regular third-party security audits</span>
              </li>
              <li class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <UIcon name="i-heroicons-check" class="w-4 h-4 text-emerald-400" />
                </div>
                <span class="text-zinc-300">No data sold, ever</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section id="download" class="relative py-32">
      <div class="max-w-4xl mx-auto px-6 lg:px-8">
        <div class="relative glass-card rounded-[2.5rem] p-12 lg:p-16 text-center overflow-hidden">
          <!-- Background Gradient -->
          <div class="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-purple-600/10 to-pink-600/20" />
          <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-500/30 rounded-full blur-[120px] -translate-y-1/2" />

          <div class="relative z-10">
            <h2 class="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Ready to get started?
            </h2>
            <p class="text-xl text-zinc-400 mb-10 max-w-xl mx-auto">
              Join millions of people who trust Keno for their most important conversations.
            </p>

            <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <NuxtLink to="/auth/register">
                <UButton
                  size="xl"
                  class="w-full sm:w-auto bg-white text-black hover:bg-zinc-100 border-0 shadow-xl px-8 font-semibold"
                >
                  <template #leading>
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.09997 22C7.78997 22.05 6.79997 20.68 5.95997 19.47C4.24997 17 2.93997 12.45 4.69997 9.39C5.56997 7.87 7.12997 6.91 8.81997 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.09 16.67C20.06 16.74 19.67 18.11 18.71 19.5ZM13 3.5C13.73 2.67 14.94 2.04 15.94 2C16.07 3.17 15.6 4.35 14.9 5.19C14.21 6.04 13.07 6.7 11.95 6.61C11.8 5.46 12.36 4.26 13 3.5Z"/>
                    </svg>
                  </template>
                  Download for iOS
                </UButton>
              </NuxtLink>
              <NuxtLink to="/auth/register">
                <UButton
                  size="xl"
                  class="w-full sm:w-auto bg-white text-black hover:bg-zinc-100 border-0 shadow-xl px-8 font-semibold"
                >
                  <template #leading>
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z"/>
                    </svg>
                  </template>
                  Download for Android
                </UButton>
              </NuxtLink>
            </div>

            <p class="text-sm text-zinc-500">
              Also available on Windows, macOS, Linux, and Web
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="relative py-16 border-t border-white/10">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="grid md:grid-cols-4 gap-12 mb-12">
          <!-- Brand -->
          <div class="md:col-span-2">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <KenoLogo size="sm" class="text-white" />
              </div>
              <span class="font-display text-xl font-bold">Keno</span>
            </div>
            <p class="text-zinc-500 mb-6 max-w-sm">
              Secure messaging and video calls for everyone. Private by design, powerful by nature.
            </p>
            <div class="flex gap-3">
              <a href="#" class="w-10 h-10 rounded-xl glass flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <UIcon name="i-heroicons-globe-alt" class="w-5 h-5" />
              </a>
              <a href="#" class="w-10 h-10 rounded-xl glass flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <UIcon name="i-heroicons-chat-bubble-left" class="w-5 h-5" />
              </a>
            </div>
          </div>

          <!-- Links -->
          <div>
            <h3 class="font-display font-semibold mb-4">Product</h3>
            <ul class="space-y-3">
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">Features</a></li>
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">Security</a></li>
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">Download</a></li>
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h3 class="font-display font-semibold mb-4">Company</h3>
            <ul class="space-y-3">
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">About</a></li>
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" class="text-zinc-500 hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>

        <div class="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p class="text-sm text-zinc-600">
            &copy; {{ new Date().getFullYear() }} Keno. All rights reserved.
          </p>
          <div class="flex gap-6">
            <a href="#" class="text-sm text-zinc-600 hover:text-zinc-400 transition-colors">Privacy</a>
            <a href="#" class="text-sm text-zinc-600 hover:text-zinc-400 transition-colors">Terms</a>
            <a href="#" class="text-sm text-zinc-600 hover:text-zinc-400 transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* Stagger animations for initial load */
.animate-fade-in-up {
  opacity: 0;
  animation: fade-in-up 0.8s ease-out forwards;
}

.animate-fade-in {
  opacity: 0;
  animation: fade-in 0.8s ease-out forwards;
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.delay-100 { animation-delay: 100ms; }
.delay-200 { animation-delay: 200ms; }
.delay-300 { animation-delay: 300ms; }
.delay-400 { animation-delay: 400ms; }
</style>
