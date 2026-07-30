import { h, useState, useEffect, useTheme } from '@nodeui/core'
import type { VNode } from '@nodeui/core'

type ToastVariant = 'info' | 'success' | 'warning' | 'error'

interface ToastMessage {
  id: string | number
  message: string
  variant?: ToastVariant
  duration?: number
}

interface ToastProps {
  messages: ToastMessage[]
  onDismiss: (id: string | number) => void
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left'
}

const VARIANT_ICONS: Record<ToastVariant, string> = {
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  error: '✗',
}

/**
 * Toast notification container. Manage messages externally and pass them in.
 *
 * @example
 * const [toasts, addToast, removeToast] = useToasts()
 * h(Toast, { messages: toasts, onDismiss: removeToast })
 *
 * // Trigger a toast:
 * addToast({ id: Date.now(), message: 'Deployed!', variant: 'success', duration: 3000 })
 */
export function Toast({ messages, onDismiss, position = 'top-right' }: ToastProps): VNode | null {
  const theme = useTheme()

  if (messages.length === 0) return null

  const VARIANT_COLORS: Record<ToastVariant, string> = {
    info: theme.colors.info,
    success: theme.colors.success,
    warning: theme.colors.warning,
    error: theme.colors.danger,
  }

  const posProps = position.includes('right')
    ? { right: 1 }
    : { left: 1 }
  const topProps = position.startsWith('top')
    ? { top: 1 }
    : { bottom: 1 }

  return h('box', {
    position: 'absolute',
    flexDirection: 'column',
    ...posProps,
    ...topProps,
  },
    ...messages.map(msg => {
      const variant = msg.variant ?? 'info'
      const icon = VARIANT_ICONS[variant]
      const color = VARIANT_COLORS[variant]

      return h(ToastItem, {
        key: String(msg.id),
        id: msg.id,
        message: msg.message,
        icon,
        color,
        duration: msg.duration,
        onDismiss,
      })
    }),
  )
}

interface ToastItemProps {
  id: string | number
  message: string
  icon: string
  color: string
  duration?: number
  onDismiss: (id: string | number) => void
}

function ToastItem({ id, message, icon, color, duration = 4000, onDismiss }: ToastItemProps): VNode {
  const theme = useTheme()

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), duration)
    return () => clearTimeout(timer)
  }, [id, duration])

  return h('box', {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderStyle: 'single',
    borderColor: color,
    paddingLeft: 1,
    paddingRight: 1,
    marginBottom: 1,
  },
    h('text', { color }, `${icon} `),
    h('text', { color: theme.colors.text }, message),
  )
}

Toast.displayName = 'Toast'
