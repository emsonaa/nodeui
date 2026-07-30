import type { Cell, Color } from '@nodeui/core'
import { EMPTY_CELL, makeCell } from './cell.js'

/**
 * A 2D array of Cells representing one full frame of terminal output.
 * Indexed as cells[row][col] — i.e. cells[y][x].
 */
export class ScreenBuffer {
  readonly width: number
  readonly height: number
  readonly cells: Cell[][]

  constructor(width: number, height: number) {
    this.width = width
    this.height = height
    this.cells = Array.from({ length: height }, () =>
      Array.from({ length: width }, () => ({ ...EMPTY_CELL })),
    )
  }

  get(x: number, y: number): Cell {
    return this.cells[y]?.[x] ?? EMPTY_CELL
  }

  set(x: number, y: number, cell: Partial<Cell>): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return
    const existing = this.cells[y]![x]!
    Object.assign(existing, cell)
  }

  /** Write a string of characters starting at (x, y) with optional style. */
  writeText(
    x: number,
    y: number,
    text: string,
    style: Omit<Partial<Cell>, 'char'> = {},
  ): void {
    for (let i = 0; i < text.length; i++) {
      const cx = x + i
      if (cx >= this.width) break
      this.set(cx, y, { char: text[i]!, ...style })
    }
  }

  /** Fill a rectangular region with a given cell style. */
  fill(x: number, y: number, w: number, h: number, cell: Partial<Cell> = {}): void {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        this.set(col, row, { char: ' ', ...cell })
      }
    }
  }

  /** Draw a border around a rectangle using box-drawing characters. */
  drawBorder(
    x: number,
    y: number,
    w: number,
    h: number,
    style: BorderStyle = 'single',
    color: Color = null,
  ): void {
    const chars = BORDER_CHARS[style]
    const attr = color ? { fg: color } : {}

    // Corners
    this.set(x, y, { char: chars.tl, ...attr })
    this.set(x + w - 1, y, { char: chars.tr, ...attr })
    this.set(x, y + h - 1, { char: chars.bl, ...attr })
    this.set(x + w - 1, y + h - 1, { char: chars.br, ...attr })

    // Horizontal edges
    for (let col = x + 1; col < x + w - 1; col++) {
      this.set(col, y, { char: chars.h, ...attr })
      this.set(col, y + h - 1, { char: chars.h, ...attr })
    }

    // Vertical edges
    for (let row = y + 1; row < y + h - 1; row++) {
      this.set(x, row, { char: chars.v, ...attr })
      this.set(x + w - 1, row, { char: chars.v, ...attr })
    }
  }

  /** Create a clipped sub-view of this buffer (returns a view, not a copy). */
  clip(
    ox: number,
    oy: number,
    w: number,
    h: number,
  ): ClippedBuffer {
    return new ClippedBuffer(this, ox, oy, w, h)
  }

  clone(): ScreenBuffer {
    const copy = new ScreenBuffer(this.width, this.height)
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        copy.cells[y]![x] = { ...this.cells[y]![x]! }
      }
    }
    return copy
  }

  clear(): void {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        this.cells[y]![x] = makeCell()
      }
    }
  }
}

// ─── Clipped buffer view ──────────────────────────────────────────────────────

/**
 * A view into a region of a parent ScreenBuffer.
 * Coordinates passed to its methods are local (0-based within the clip region).
 */
export class ClippedBuffer {
  constructor(
    private readonly parent: ScreenBuffer,
    private readonly ox: number,
    private readonly oy: number,
    readonly width: number,
    readonly height: number,
  ) {}

  set(x: number, y: number, cell: Partial<Cell>): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return
    this.parent.set(this.ox + x, this.oy + y, cell)
  }

  get(x: number, y: number): Cell {
    return this.parent.get(this.ox + x, this.oy + y)
  }

  writeText(x: number, y: number, text: string, style: Omit<Partial<Cell>, 'char'> = {}): void {
    for (let i = 0; i < text.length; i++) {
      const cx = x + i
      if (cx >= this.width) break
      this.set(cx, y, { char: text[i]!, ...style })
    }
  }

  fill(x: number, y: number, w: number, h: number, cell: Partial<Cell> = {}): void {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        this.set(col, row, { char: ' ', ...cell })
      }
    }
  }

  drawBorder(style: BorderStyle = 'single', color: Color = null): void {
    this.parent.drawBorder(this.ox, this.oy, this.width, this.height, style, color ?? null)
  }

  clip(x: number, y: number, w: number, h: number): ClippedBuffer {
    return new ClippedBuffer(this.parent, this.ox + x, this.oy + y, w, h)
  }
}

// ─── Border characters ────────────────────────────────────────────────────────

export type BorderStyle = 'single' | 'double' | 'rounded' | 'heavy' | 'none'

interface BorderChars {
  tl: string; tr: string; bl: string; br: string; h: string; v: string
}

const BORDER_CHARS: Record<BorderStyle, BorderChars> = {
  single:  { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│' },
  double:  { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║' },
  rounded: { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│' },
  heavy:   { tl: '┏', tr: '┓', bl: '┗', br: '┛', h: '━', v: '┃' },
  none:    { tl: ' ', tr: ' ', bl: ' ', br: ' ', h: ' ', v: ' ' },
}
