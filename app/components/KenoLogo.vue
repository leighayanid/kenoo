<script setup lang="ts">
defineProps<{
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <svg
    :class="{
      'w-6 h-6': size === 'sm',
      'w-8 h-8': size === 'md' || !size,
      'w-10 h-10': size === 'lg'
    }"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- Video camera outline -->
    <rect x="4" y="10" width="16" height="12" rx="2" stroke="currentColor" stroke-width="2" fill="none" />

    <!-- Camera lens/recording dot -->
    <circle cx="12" cy="16" r="3" fill="currentColor" opacity="0.3" />

    <!-- Video signal waves -->
    <path d="M20 13L26 10V22L20 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" />

    <!-- Connection dot -->
    <circle cx="28" cy="16" r="2" fill="currentColor" />
  </svg>
</template>
