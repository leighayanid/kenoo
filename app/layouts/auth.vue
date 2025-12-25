<script setup lang="ts">
</script>

<template>
  <div class="min-h-screen bg-[#050505] text-white relative overflow-hidden">
    <!-- Gradient Mesh Background -->
    <div class="fixed inset-0 gradient-mesh pointer-events-none" />
    <div class="fixed inset-0 grid-pattern pointer-events-none opacity-30" />

    <!-- Floating Orbs -->
    <div class="orb orb-accent w-[600px] h-[600px] -top-48 -left-48 animate-pulse-glow opacity-40" />
    <div class="orb orb-cyan w-[400px] h-[400px] bottom-0 right-0 animate-pulse-glow opacity-30" style="animation-delay: 2s;" />
    <div class="orb orb-pink w-[300px] h-[300px] top-1/2 right-1/4 animate-pulse-glow opacity-20" style="animation-delay: 4s;" />

    <div class="relative z-10 min-h-screen flex items-center justify-center p-4">
      <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-10">
          <NuxtLink to="/" class="inline-block">
            <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 mb-4 glow-accent">
              <KenoLogo size="lg" class="text-white" />
            </div>
          </NuxtLink>
          <h1 class="font-display text-3xl font-bold text-white">Keno</h1>
          <p class="text-zinc-400 mt-2">Secure. Private. Connected.</p>
        </div>

        <!-- Auth Card -->
        <div class="glass-card rounded-3xl p-8">
          <slot />
        </div>

        <!-- Features -->
        <div class="mt-10 grid grid-cols-3 gap-6 text-center">
          <div class="group">
            <div class="w-10 h-10 rounded-xl glass flex items-center justify-center mx-auto mb-3 group-hover:border-violet-500/30 transition-colors">
              <UIcon name="i-heroicons-lock-closed" class="w-5 h-5 text-violet-400" />
            </div>
            <p class="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">End-to-End<br />Encrypted</p>
          </div>
          <div class="group">
            <div class="w-10 h-10 rounded-xl glass flex items-center justify-center mx-auto mb-3 group-hover:border-cyan-500/30 transition-colors">
              <UIcon name="i-heroicons-sparkles" class="w-5 h-5 text-cyan-400" />
            </div>
            <p class="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">AI-Powered<br />Features</p>
          </div>
          <div class="group">
            <div class="w-10 h-10 rounded-xl glass flex items-center justify-center mx-auto mb-3 group-hover:border-pink-500/30 transition-colors">
              <UIcon name="i-heroicons-video-camera" class="w-5 h-5 text-pink-400" />
            </div>
            <p class="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">HD Video<br />Calls</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
