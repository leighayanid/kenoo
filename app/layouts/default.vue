<script setup lang="ts">
const authStore = useAuthStore()
const route = useRoute()

const isAuthenticated = computed(() => authStore.isAuthenticated)
const currentUser = computed(() => authStore.user)

// Sidebar navigation items
const navItems = computed(() => [
  { icon: 'i-heroicons-chat-bubble-left-right', label: 'Chats', to: '/chats', badge: 0 },
  { icon: 'i-heroicons-phone', label: 'Calls', to: '/calls', badge: 0 },
  { icon: 'i-heroicons-users', label: 'Contacts', to: '/contacts', badge: 0 },
  { icon: 'i-heroicons-cog-6-tooth', label: 'Settings', to: '/settings', badge: 0 }
])

const isActiveRoute = (to: string) => {
  return route.path === to || (to !== '/chats' && route.path.startsWith(to))
}
</script>

<template>
  <div class="flex h-screen bg-[#050505] text-white overflow-hidden">
    <!-- Background Effects -->
    <div class="fixed inset-0 gradient-mesh pointer-events-none opacity-50" />

    <!-- Sidebar -->
    <aside
      v-if="isAuthenticated"
      class="relative z-10 flex flex-col w-16 lg:w-72 border-r border-white/10 glass-strong"
    >
      <!-- Logo -->
      <div class="flex items-center justify-center lg:justify-start gap-3 p-4 h-20 border-b border-white/10">
        <NuxtLink to="/" class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center glow-accent-sm">
            <KenoLogo size="md" class="text-white" />
          </div>
          <span class="hidden lg:block font-display text-xl font-bold">Keno</span>
        </NuxtLink>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-3 space-y-1">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="group flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200"
          :class="isActiveRoute(item.to)
            ? 'bg-gradient-to-r from-violet-600/20 to-purple-600/20 border border-violet-500/30 text-white'
            : 'text-zinc-400 hover:text-white hover:bg-white/5'"
        >
          <div
            class="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200"
            :class="isActiveRoute(item.to)
              ? 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/25'
              : 'bg-white/5 group-hover:bg-white/10'"
          >
            <UIcon :name="item.icon" class="w-5 h-5" />
          </div>
          <span class="hidden lg:block font-medium">{{ item.label }}</span>
          <div
            v-if="item.badge > 0"
            class="hidden lg:flex ml-auto w-5 h-5 rounded-full bg-violet-500 text-xs items-center justify-center"
          >
            {{ item.badge }}
          </div>
        </NuxtLink>
      </nav>

      <!-- User Profile -->
      <div class="p-3 border-t border-white/10">
        <div class="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 cursor-pointer transition-colors group">
          <div class="relative">
            <UAvatar
              :src="currentUser?.avatar"
              :alt="currentUser?.displayName || currentUser?.username"
              size="sm"
              class="ring-2 ring-white/10"
            />
            <div class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0a0a0a]" />
          </div>
          <div class="hidden lg:block flex-1 min-w-0">
            <p class="text-sm font-medium text-white truncate">
              {{ currentUser?.displayName || currentUser?.username }}
            </p>
            <p class="text-xs text-zinc-500 truncate">
              {{ currentUser?.statusMessage || 'Online' }}
            </p>
          </div>
          <UIcon name="i-heroicons-chevron-up-down" class="hidden lg:block w-4 h-4 text-zinc-500 group-hover:text-zinc-400" />
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="relative z-10 flex-1 flex flex-col overflow-hidden">
      <slot />
    </main>

    <!-- Incoming Call Modal (global) -->
    <IncomingCallModal />
  </div>
</template>
