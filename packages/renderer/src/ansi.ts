import type { Cell, Color, RGBColor } from '@nodeui/core'
import { resolveColor } from './cell.js'

// ─── ANSI escape code primitives ──────────────────────────────────────────────

const ESC = '\x1b['

export const ansi = {
  /** Move cursor to absolute position (1-indexed). */
  moveTo: (x: number, y: number): string => `${ESC}${y + 1};${x + 1}H`,

  /** Move cursor right by n columns. */
  right: (n: number): string => (n > 0 ? `${ESC}${n}C` : ''),

  /** Move cursor down by n rows. */
  down: (n: number): string => (n > 0 ? `${ESC}${n}B` : ''),

  /** Reset all attributes. */
  reset: (): string => `${ESC}0m`,

  /** Hide cursor. */
  hideCursor: (): string => `${ESC}?25l`,

  /** Show cursor. */
  showCursor: (): string => `${ESC}?25h`,

  /** Clear the screen and move cursor to top-left. */
  clearScreen: (): string => `${ESC}2J${ESC}H`,

  /** Clear from cursor to end of line. */
  clearLine: (): string => `${ESC}0K`,

  /** Enter alternate screen buffer. */
  altScreenOn: (): string => `${ESC}?1049h`,

  /** Exit alternate screen buffer. */
  altScreenOff: (): string => `${ESC}?1049l`,

  /** Enable mouse tracking. */
  mouseOn: (): string => `${ESC}?1000h${ESC}?1002h${ESC}?1015h${ESC}?1006h`,

  /** Disable mouse tracking. */
  mouseOff: (): string => `${ESC}?1000l${ESC}?1002l`,
}

// ─── Attribute / color code generation ───────────────────────────────────────

interface AnsiState {
  fg: Color
  bg: Color
  bold: boolean
  dim: boolean
  italic: boolean
  underline: boolean
  blink: boolean
  inverse: boolean
  strikethrough: boolean
}

const NULL_STATE: AnsiState = {
  fg: null,
  bg: null,
  bold: false,
  dim: false,
  italic: false,
  underline: false,
  blink: false,
  inverse: false,
  strikethrough: false,
}

function colorCode(color: Color, ground: 'fg' | 'bg'): string {
  if (color === null) {
    return ground === 'fg' ? `${ESC}39m` : `${ESC}49m`
  }

  if (typeof color === 'number') {
    // 256-color
    const base = ground === 'fg' ? 38 : 48
    return `${ESC}${base};5;${color}m`
  }

  const rgb = typeof color === 'object' ? (color as RGBColor) : resolveColor(color)
  if (rgb) {
    const base = ground === 'fg' ? 38 : 48
    return `${ESC}${base};2;${rgb.r};${rgb.g};${rgb.b}m`
  }

  return ''
}

/**
 * Generate the minimal set of ANSI codes to transition from `prev` state to `next` state.
 * This avoids redundant escape codes and reduces output size.
 */
export function diffAnsiState(prev: AnsiState, next: Partial<AnsiState>): string {
  let out = ''

  // If any active attribute needs to be turned off, we must reset first.
  const needsReset =
    (prev.bold && !next.bold) ||
    (prev.dim && !next.dim) ||
    (prev.italic && !next.italic) ||
    (prev.underline && !next.underline) ||
    (prev.blink && !next.blink) ||
    (prev.inverse && !next.inverse) ||
    (prev.strikethrough && !next.strikethrough)

  if (needsReset) {
    out += `${ESC}0m`
    prev = { ...NULL_STATE }
  }

  if (!prev.bold && next.bold) out += `${ESC}1m`
  if (!prev.dim && next.dim) out += `${ESC}2m`
  if (!prev.italic && next.italic) out += `${ESC}3m`
  if (!prev.underline && next.underline) out += `${ESC}4m`
  if (!prev.blink && next.blink) out += `${ESC}5m`
  if (!prev.inverse && next.inverse) out += `${ESC}7m`
  if (!prev.strikethrough && next.strikethrough) out += `${ESC}9m`

  const fgChanged = !colorsEqual(prev.fg, next.fg ?? null)
  const bgChanged = !colorsEqual(prev.bg, next.bg ?? null)

  if (fgChanged) out += colorCode(next.fg ?? null, 'fg')
  if (bgChanged) out += colorCode(next.bg ?? null, 'bg')

  return out
}

function colorsEqual(a: Color, b: Color): boolean {
  if (a === b) return true
  if (a === null || b === null) return false
  if (typeof a !== typeof b) return false
  if (typeof a === 'object' && typeof b === 'object') {
    const ra = a as RGBColor
    const rb = b as RGBColor
    return ra.r === rb.r && ra.g === rb.g && ra.b === rb.b
  }
  return false
}

/**
 * Render a single cell to ANSI, given the previous ANSI state.
 * Returns [ansiString, newState].
 */
export function renderCell(cell: Cell, prev: AnsiState): [string, AnsiState] {
  const next: AnsiState = {
    fg: cell.fg,
    bg: cell.bg,
    bold: cell.bold,
    dim: cell.dim,
    italic: cell.italic,
    underline: cell.underline,
    blink: cell.blink,
    inverse: cell.inverse,
    strikethrough: cell.strikethrough,
  }

  const codes = diffAnsiState(prev, next)
  return [codes + cell.char, next]
}

export type { AnsiState }
export { NULL_STATE }
