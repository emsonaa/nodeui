import { h, useTheme, useInput } from '@nodeui/core'
import type { VNode, Children } from '@nodeui/core'

interface DialogProps {
  title: string
  open: boolean
  onClose?: () => void
  width?: number
  children?: Children
}

/**
 * A modal dialog. When open, renders an overlay in the center of the screen.
 * Pressing Escape calls onClose.
 *
 * @example
 * h(Dialog, {
 *   title: 'Confirm Delete',
 *   open: showDialog,
 *   onClose: () => setShowDialog(false),
 * },
 *   h(Text, {}, 'Are you sure?'),
 *   h(Button, { onClick: doDelete }, 'Delete'),
 * )
 */
export function Dialog({ title, open, onClose, width = 40, children }: DialogProps): VNode | null {
  const theme = useTheme()

  useInput((_, key) => {
    if (open && key.name === 'escape') {
      onClose?.()
    }
  })

  if (!open) return null

  return h('box', {
    position: 'absolute',
    top: 3,
    left: 10,
    flexDirection: 'column',
    borderStyle: 'rounded',
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    width,
    padding: 1,
  },
    // Title bar
    h('box', { flexDirection: 'row', marginBottom: 1 },
      h('text', { bold: true, color: theme.colors.text }, title),
      h('box', { flex: 1 }),
      onClose
        ? h('text', { color: theme.colors.textMuted }, '✕')
        : null,
    ),
    // Content
    children as VNode,
  )
}

Dialog.displayName = 'Dialog'
