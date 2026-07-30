import { createContext } from './context.js'

// ─── Theme Type ───────────────────────────────────────────────────────────────

export interface ThemeColors {
  primary: string
  secondary: string
  success: string
  warning: string
  danger: string
  info: string
  background: string
  surface: string
  surfaceHover: string
  text: string
  textMuted: string
  textInverse: string
  border: string
  borderFocus: string
  focus: string
  selection: string
}

export interface ThemeSpacing {
  xs: number
  sm: number
  md: number
  lg: number
  xl: number
}

export interface ThemeIcons {
  success: string
  error: string
  warning: string
  info: string
  loading: string
  arrow: string
  arrowRight: string
  arrowDown: string
  check: string
  cross: string
  bullet: string
}

export interface ThemeSpinner {
  frames: string[]
  interval: number
}

export interface Theme {
  colors: ThemeColors
  spacing: ThemeSpacing
  icons: ThemeIcons
  spinner: ThemeSpinner
}

// ─── Default Theme ────────────────────────────────────────────────────────────

export const defaultTheme: Theme = {
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
    background: '#0f172a',
    surface: '#1e293b',
    surfaceHover: '#334155',
    text: '#f8fafc',
    textMuted: '#94a3b8',
    textInverse: '#0f172a',
    border: '#334155',
    borderFocus: '#6366f1',
    focus: '#6366f1',
    selection: '#1d4ed8',
  },
  spacing: {
    xs: 0,
    sm: 1,
    md: 2,
    lg: 4,
    xl: 8,
  },
  icons: {
    success: '✓',
    error: '✗',
    warning: '⚠',
    info: 'ℹ',
    loading: '●',
    arrow: '→',
    arrowRight: '›',
    arrowDown: '↓',
    check: '◉',
    cross: '○',
    bullet: '·',
  },
  spinner: {
    frames: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
    interval: 80,
  },
}

// ─── Context ──────────────────────────────────────────────────────────────────

export const ThemeContext = createContext<Theme>(defaultTheme)
