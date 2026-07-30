import { _emitInput } from '@nodeui/core'
import type { Key } from '@nodeui/core'

/**
 * Set up raw mode on stdin and parse keypresses into structured Key events.
 * Returns a cleanup function that restores the terminal state.
 */
export function setupInput(): () => void {
  const { stdin } = process

  if (!stdin.isTTY) {
    // Not a real terminal — input is a no-op (useful in tests or piped input)
    return () => undefined
  }

  stdin.setRawMode(true)
  stdin.resume()
  stdin.setEncoding('utf8')

  function onData(data: string): void {
    const key = parseKey(data)
    _emitInput(data, key)
  }

  stdin.on('data', onData)

  return () => {
    stdin.off('data', onData)
    if (stdin.isTTY) {
      stdin.setRawMode(false)
    }
    stdin.pause()
  }
}

// ─── Key parser ───────────────────────────────────────────────────────────────

function parseKey(sequence: string): Key {
  // Ctrl+C
  if (sequence === '\x03') return key('c', { ctrl: true, sequence })
  // Ctrl+D
  if (sequence === '\x04') return key('d', { ctrl: true, sequence })
  // Escape
  if (sequence === '\x1b') return key('escape', { sequence })
  // Backspace
  if (sequence === '\x7f' || sequence === '\b') return key('backspace', { sequence })
  // Enter
  if (sequence === '\r' || sequence === '\n') return key('return', { sequence })
  // Tab
  if (sequence === '\t') return key('tab', { sequence })
  // Shift+Tab
  if (sequence === '\x1b[Z') return key('tab', { shift: true, sequence })

  // Arrow keys
  if (sequence === '\x1b[A') return key('up', { sequence })
  if (sequence === '\x1b[B') return key('down', { sequence })
  if (sequence === '\x1b[C') return key('right', { sequence })
  if (sequence === '\x1b[D') return key('left', { sequence })

  // Page Up / Down
  if (sequence === '\x1b[5~') return key('pageup', { sequence })
  if (sequence === '\x1b[6~') return key('pagedown', { sequence })

  // Home / End
  if (sequence === '\x1b[H' || sequence === '\x1b[1~') return key('home', { sequence })
  if (sequence === '\x1b[F' || sequence === '\x1b[4~') return key('end', { sequence })

  // Delete
  if (sequence === '\x1b[3~') return key('delete', { sequence })

  // Function keys F1–F12
  const fnMatch = /^\x1bOP$|^\x1bOQ$|^\x1bOR$|^\x1bOS$|\x1b\[(\d+)~/.exec(sequence)
  if (fnMatch) return key(sequence, { sequence })

  // Ctrl + letter (ASCII 1–26)
  if (sequence.length === 1 && sequence.charCodeAt(0) >= 1 && sequence.charCodeAt(0) <= 26) {
    const letter = String.fromCharCode(sequence.charCodeAt(0) + 96)
    return key(letter, { ctrl: true, sequence })
  }

  // Regular character
  if (sequence.length === 1) {
    return key(sequence, { sequence })
  }

  // Unknown escape sequence
  return key(sequence, { meta: sequence.startsWith('\x1b'), sequence })
}

function key(
  name: string,
  opts: Partial<Omit<Key, 'name'>> & { sequence: string },
): Key {
  return {
    name,
    ctrl: opts.ctrl ?? false,
    meta: opts.meta ?? false,
    shift: opts.shift ?? false,
    sequence: opts.sequence,
  }
}
