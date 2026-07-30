import { cellsEqual } from './cell.js'
import { ansi, renderCell, NULL_STATE } from './ansi.js'
import type { AnsiState } from './ansi.js'
import type { ScreenBuffer } from './buffer.js'

export interface DiffResult {
  /** The ANSI string to write to stdout to update the screen. */
  output: string
  /** Number of cells that changed. */
  changedCells: number
}

/**
 * Compare two screen buffers and produce the minimal ANSI output needed
 * to transform `previous` into `current`.
 *
 * Algorithm:
 * 1. Find dirty rows (any cell changed)
 * 2. Within each dirty row, group consecutive changed cells into runs
 * 3. For each run: move cursor to start, emit cells with state tracking
 */
export function diff(previous: ScreenBuffer, current: ScreenBuffer): DiffResult {
  const { width, height } = current
  let output = ''
  let changedCells = 0

  let cursorX = -1
  let cursorY = -1
  let ansiState: AnsiState = { ...NULL_STATE }

  for (let y = 0; y < height; y++) {
    // Fast path: check if this row has any changes before scanning cells
    let rowHasChanges = false
    for (let x = 0; x < width; x++) {
      if (!cellsEqual(previous.get(x, y), current.get(x, y))) {
        rowHasChanges = true
        break
      }
    }
    if (!rowHasChanges) continue

    // Find runs of consecutive changed cells in this row
    let x = 0
    while (x < width) {
      // Skip unchanged cells
      if (cellsEqual(previous.get(x, y), current.get(x, y))) {
        x++
        continue
      }

      // Found start of a changed run
      const runStart = x

      // Move cursor to run start (only emit if position differs)
      if (cursorX !== runStart || cursorY !== y) {
        output += ansi.moveTo(runStart, y)
        cursorX = runStart
        cursorY = y
      }

      // Emit cells in the run until we hit an unchanged cell or end of row
      while (x < width && !cellsEqual(previous.get(x, y), current.get(x, y))) {
        const cell = current.get(x, y)
        const [cellOutput, newState] = renderCell(cell, ansiState)
        output += cellOutput
        ansiState = newState
        cursorX++
        changedCells++
        x++
      }
    }
  }

  // Reset attributes at the end to avoid bleeding into shell prompt
  if (changedCells > 0) {
    output += ansi.reset()
  }

  return { output, changedCells }
}

/**
 * Produce ANSI output for a full buffer (used on first render — no previous state).
 */
export function renderFull(buffer: ScreenBuffer): string {
  const { width, height } = buffer
  let output = ''
  let ansiState: AnsiState = { ...NULL_STATE }

  for (let y = 0; y < height; y++) {
    output += ansi.moveTo(0, y)
    for (let x = 0; x < width; x++) {
      const cell = buffer.get(x, y)
      const [cellOutput, newState] = renderCell(cell, ansiState)
      output += cellOutput
      ansiState = newState
    }
  }

  output += ansi.reset()
  return output
}
