// VNode creation
export { h, Fragment } from './h.js'

// Types
export type {
  VNode,
  Child,
  Children,
  ComponentFn,
  ComponentFnWithMeta,
  AnyProps,
  Fiber,
  Layout,
  Cell,
  Color,
  RGBColor,
  Key,
  InputHandler,
  Context,
  EffectTag,
  Hook,
  StateHook,
  EffectHook,
  RefHook,
  MemoHook,
  LayoutProps,
  BoxProps,
  TextProps,
  FlexDirection,
  FlexWrap,
  AlignItems,
  AlignSelf,
  JustifyContent,
  Position,
  BorderStyle,
} from './types.js'

// Hooks
export {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useCallback,
  useContext,
  useInput,
  useFocus,
  useTheme,
} from './hooks/index.js'
export type { Ref, FocusControls, Theme } from './hooks/index.js'

// Context
export { createContext } from './context.js'

// Theme
export { ThemeContext, defaultTheme } from './themeContext.js'
export type { ThemeColors, ThemeSpacing, ThemeIcons, ThemeSpinner } from './themeContext.js'

// Reconciler (low-level — used by renderer)
export { reconcile, flushEffects } from './reconciler.js'
export type { CommitCallback } from './reconciler.js'

// Scheduler (low-level — used by renderer)
export { scheduleUpdate, flushSync } from './scheduler.js'

// Internal — renderer use only
export { setCurrentFiber } from './hooks/currentFiber.js'
export { _emitInput } from './hooks/useInput.js'
