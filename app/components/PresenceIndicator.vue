<script setup lang="ts">
import type { UserStatus } from '~~/shared/types'

interface Props {
  status: UserStatus
  lastSeen?: string | Date | null
  showLabel?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  showLabel: false,
  size: 'sm'
})

const statusConfig = computed(() => {
  switch (props.status) {
    case 'ONLINE':
      return {
        color: 'bg-green-500',
        label: 'Online',
        pulseClass: 'animate-pulse'
      }
    case 'AWAY':
      return {
        color: 'bg-yellow-500',
        label: 'Away',
        pulseClass: ''
      }
    case 'BUSY':
      return {
        color: 'bg-red-500',
        label: 'Do not disturb',
        pulseClass: ''
      }
    case 'INVISIBLE':
      return {
        color: 'bg-neutral-400',
        label: 'Invisible',
        pulseClass: ''
      }
    default:
      return {
        color: 'bg-neutral-400',
        label: 'Offline',
        pulseClass: ''
      }
  }
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs': return 'w-2 h-2'
    case 'sm': return 'w-3 h-3'
    case 'md': return 'w-4 h-4'
    case 'lg': return 'w-5 h-5'
    default: return 'w-3 h-3'
  }
})

const lastSeenText = computed(() => {
  if (props.status === 'ONLINE' || !props.lastSeen) return null

  const lastSeenDate = new Date(props.lastSeen)
  const now = new Date()
  const diffMs = now.getTime() - lastSeenDate.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return lastSeenDate.toLocaleDateString()
})

const tooltipText = computed(() => {
  if (props.status === 'ONLINE') return statusConfig.value.label
  if (lastSeenText.value) return `${statusConfig.value.label} · Last seen ${lastSeenText.value}`
  return statusConfig.value.label
})
</script>

<template>
  <UTooltip :text="tooltipText">
    <div class="flex items-center gap-1.5">
      <span
        class="rounded-full border-2 border-white dark:border-neutral-900"
        :class="[statusConfig.color, sizeClass, statusConfig.pulseClass]"
      />
      <span v-if="showLabel" class="text-xs text-neutral-500">
        {{ statusConfig.label }}
        <template v-if="lastSeenText && status !== 'ONLINE'">
          · {{ lastSeenText }}
        </template>
      </span>
    </div>
  </UTooltip>
</template>
