import { defaultTheme } from '@nodeui/core'
import { createTheme } from './createTheme.js'

export const lightTheme = createTheme(defaultTheme, {
  colors: {
    primary: '#4f46e5',
    secondary: '#7c3aed',
    success: '#16a34a',
    warning: '#d97706',
    danger: '#dc2626',
    info: '#2563eb',
    background: '#ffffff',
    surface: '#f1f5f9',
    surfaceHover: '#e2e8f0',
    text: '#0f172a',
    textMuted: '#64748b',
    textInverse: '#ffffff',
    border: '#cbd5e1',
    borderFocus: '#4f46e5',
    focus: '#4f46e5',
    selection: '#bfdbfe',
  },
})
