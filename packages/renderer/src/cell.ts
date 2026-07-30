import type { Cell, Color, RGBColor } from '@nodeui/core'

export const EMPTY_CELL: Cell = {
  char: ' ',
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

export function makeCell(overrides: Partial<Cell> = {}): Cell {
  return { ...EMPTY_CELL, ...overrides }
}

export function cellsEqual(a: Cell, b: Cell): boolean {
  return (
    a.char === b.char &&
    colorsEqual(a.fg, b.fg) &&
    colorsEqual(a.bg, b.bg) &&
    a.bold === b.bold &&
    a.dim === b.dim &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.blink === b.blink &&
    a.inverse === b.inverse &&
    a.strikethrough === b.strikethrough
  )
}

export function colorsEqual(a: Color, b: Color): boolean {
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

/** Parse a CSS hex color string to RGB. */
export function hexToRgb(hex: string): RGBColor | null {
  const clean = hex.replace('#', '')
  if (clean.length !== 6 && clean.length !== 3) return null

  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(c => c + c)
          .join('')
      : clean

  const n = parseInt(full, 16)
  return {
    r: (n >> 16) & 0xff,
    g: (n >> 8) & 0xff,
    b: n & 0xff,
  }
}

/** Named ANSI colors (16-color) to approximate RGB. Used for fallback. */
const NAMED_COLORS: Record<string, RGBColor> = {
  black: { r: 0, g: 0, b: 0 },
  red: { r: 205, g: 49, b: 49 },
  green: { r: 13, g: 188, b: 121 },
  yellow: { r: 229, g: 229, b: 16 },
  blue: { r: 36, g: 114, b: 200 },
  magenta: { r: 188, g: 63, b: 188 },
  cyan: { r: 17, g: 168, b: 205 },
  white: { r: 229, g: 229, b: 229 },
  gray: { r: 102, g: 102, b: 102 },
  grey: { r: 102, g: 102, b: 102 },
}

export function resolveColor(color: Color): RGBColor | null {
  if (color === null) return null
  if (typeof color === 'object') return color as RGBColor
  if (typeof color === 'number') return null // handled separately as 256-color index
  if (typeof color === 'string') {
    if (color.startsWith('#')) return hexToRgb(color)
    return NAMED_COLORS[color] ?? null
  }
  return null
}
