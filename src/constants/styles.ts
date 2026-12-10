/**
 * Design tokens for the application: theme colors, accent themes, hard-coded
 * colors, spacing, radius and layout values.
 *
 */

export const colors = {
  light: {
    // Sidebar
    sidebarBg: '#1c1f26',
    sidebarText: '#c8cdd6',
    sidebarMuted: '#8b93a1',
    sidebarHover: 'rgba(255,255,255,0.06)',
    sidebarActive: '#fff',
    sidebarBorder: '#2a2f3a',
    // Surfaces
    bg: '#ececea',
    bgElevated: '#fafaf8',
    bgMuted: '#e4e4e0',
    bgHover: '#e8e8e4',
    // Borders
    border: '#cfcfc9',
    borderStrong: '#b0b0a8',
    borderControl: '#6b6b64',
    // Text
    text: '#1a1a18',
    textSecondary: '#3f3f3a',
    textMuted: '#5c5c56',
    // Accent / links
    accent: '#1b4f9c',
    accentHover: '#163f7d',
    accentSoft: '#e8eef8',
    accentText: '#163f7d',
    link: '#1b4f9c',
    linkHover: '#163f7d',
    // Status
    success: '#1f6b3a',
    warning: '#8a5a00',
    danger: '#9b1c1c',
    info: '#1b4f9c',
    queued: '#5c5c56',
    interrupted: '#6b4f8a',
    // Banner
    bannerBg: '#1c1f26',
    bannerText: '#e8e4d9',
    bannerBorder: '#d97706',
    // Effects
    focus: '0 0 0 2px #fafaf8, 0 0 0 4px var(--accent)',
    shadow: 'none',
    shadowLg: '0 6px 20px rgba(28,31,38,0.18)',
  },
  dark: {
    // Sidebar
    sidebarBg: '#12141a',
    sidebarText: '#b8bfc9',
    sidebarMuted: '#7a8494',
    sidebarHover: 'rgba(255,255,255,0.05)',
    sidebarActive: '#f2f2f0',
    sidebarBorder: '#252a35',
    // Surfaces
    bg: '#16181e',
    bgElevated: '#1e222b',
    bgMuted: '#252a35',
    bgHover: '#2a303c',
    // Borders
    border: '#343b4a',
    borderStrong: '#4a5366',
    borderControl: '#7a8494',
    // Text
    text: '#ecece8',
    textSecondary: '#b8bfc9',
    textMuted: '#8e97a8',
    // Accent / links
    accent: '#6b9de8',
    accentHover: '#8fb4f0',
    accentSoft: '#243247',
    accentText: '#c5d8f5',
    link: '#a8c7f5',
    linkHover: '#d4e4fa',
    // Status
    success: '#5cb87a',
    warning: '#e0b04a',
    danger: '#e07070',
    info: '#6b9de8',
    queued: '#9aa0ab',
    interrupted: '#b89ad4',
    // Banner
    bannerBg: '#12141a',
    bannerText: '#d8d4c8',
    bannerBorder: '#e5a000',
    // Effects
    focus: '0 0 0 2px #1e222b, 0 0 0 4px var(--accent)',
    shadow: 'none',
    shadowLg: '0 8px 24px rgba(0,0,0,0.45)',
  },
} as const

/** User-selectable accent themes. Each overrides accent, accentHover, accentSoft and accentText. */
export const accentThemes = {
  cobalt: {
    light: {
      accent: '#1b4f9c',
      accentHover: '#163f7d',
      accentSoft: '#e8eef8',
      accentText: '#163f7d',
    },
    dark: {
      accent: '#6b9de8',
      accentHover: '#8fb4f0',
      accentSoft: '#243247',
      accentText: '#c5d8f5',
    },
  },
  ocean: {
    light: {
      accent: '#0e7490',
      accentHover: '#0b5f75',
      accentSoft: '#e0f4f8',
      accentText: '#0b5f75',
    },
    dark: {
      accent: '#5ec8e0',
      accentHover: '#8ad7e9',
      accentSoft: '#1e3340',
      accentText: '#b8e8f3',
    },
  },
  forest: {
    light: {
      accent: '#1f6b3a',
      accentHover: '#185530',
      accentSoft: '#e4f2e9',
      accentText: '#185530',
    },
    dark: {
      accent: '#5cb87a',
      accentHover: '#82c998',
      accentSoft: '#24352b',
      accentText: '#b7e0c4',
    },
  },
  amber: {
    light: {
      accent: '#b45309',
      accentHover: '#92400e',
      accentSoft: '#f5ead9',
      accentText: '#92400e',
    },
    dark: {
      accent: '#e5a000',
      accentHover: '#f0b833',
      accentSoft: '#3a2f18',
      accentText: '#f3d489',
    },
  },
  rose: {
    light: {
      accent: '#9b1c1c',
      accentHover: '#7f1d1d',
      accentSoft: '#f8e8e8',
      accentText: '#7f1d1d',
    },
    dark: {
      accent: '#e07070',
      accentHover: '#eba0a0',
      accentSoft: '#3a2428',
      accentText: '#f0c4c4',
    },
  },
  slate: {
    light: {
      accent: '#475569',
      accentHover: '#334155',
      accentSoft: '#e8ebf0',
      accentText: '#334155',
    },
    dark: {
      accent: '#94a3b8',
      accentHover: '#b0bbc9',
      accentSoft: '#2a303a',
      accentText: '#d0d7e0',
    },
  },
  plum: {
    light: {
      accent: '#6b4f8a',
      accentHover: '#563f70',
      accentSoft: '#efeaf4',
      accentText: '#563f70',
    },
    dark: {
      accent: '#b89ad4',
      accentHover: '#cdb6e2',
      accentSoft: '#32283c',
      accentText: '#e2d4f0',
    },
  },
  teal: {
    light: {
      accent: '#0f766e',
      accentHover: '#0d5f59',
      accentSoft: '#e0f3f1',
      accentText: '#0d5f59',
    },
    dark: {
      accent: '#2dd4bf',
      accentHover: '#5eead4',
      accentSoft: '#1f3332',
      accentText: '#99f6e4',
    },
  },
} as const

export const defaultAccentTheme: keyof typeof accentThemes = 'cobalt'

/** Colors that are not theme tokens (same in light and dark unless noted). */
export const staticColors = {
  white: '#fff',
  textOnLight: '#0e1218',
  tooltipText: '#e8eaf0',
  tooltipBg: '#2e3440',
  bannerBorderSoft: 'rgba(217,119,6,0.35)',
  modalOverlay: 'rgba(28,31,38,0.55)',
  drawerOverlay: 'rgba(28,31,38,0.5)',
  controlBorder: 'rgba(0,0,0,0.14)',
  controlShadow: 'rgba(0,0,0,0.25)',
  dangerSoft: 'color-mix(in srgb, var(--danger) 10%, transparent)',
} as const

export const loginColors = {
  bg: '#1c1f26',
  gradientBlue: 'rgba(27,79,156,0.22)',
  gradientAmber: 'rgba(217,119,6,0.12)',
  gridLine: 'rgba(255,255,255,0.03)',
  text: '#ebe6da',
  textStrong: '#f7f5f0',
  cream: {
    22: 'rgba(235,230,218,0.22)',
    42: 'rgba(235,230,218,0.42)',
    48: 'rgba(235,230,218,0.48)',
    68: 'rgba(235,230,218,0.68)',
    84: 'rgba(235,230,218,0.84)',
  },
  previewCard: {
    bg: 'rgba(10,12,16,0.55)',
    border: 'rgba(255,255,255,0.1)',
    borderSubtle: 'rgba(255,255,255,0.08)',
    borderFaint: 'rgba(255,255,255,0.05)',
    fill: 'rgba(255,255,255,0.02)',
    highlight: 'rgba(107,157,232,0.06)',
    dots: { red: '#9b1c1c', amber: '#b45309', green: '#1f6b3a' },
  },
  pills: {
    green: { text: '#7dcea0', bg: 'rgba(61,154,100,0.12)', border: 'rgba(61,154,100,0.45)' },
    blue: { text: '#9ec0f0', bg: 'rgba(107,157,232,0.12)', border: 'rgba(107,157,232,0.45)' },
    red: { text: '#e8a0a0', bg: 'rgba(224,112,112,0.12)', border: 'rgba(224,112,112,0.45)' },
  },
  formPanel: { light: '#f3f2ee', dark: '#16181e' },
} as const

/** Spacing values in rem (1rem = 16px), keyed by their rem value: spacing[0.75] → '0.75rem'. */
export const spacing = {
  0: '0',
  0.05: '0.05rem',
  0.1: '0.1rem',
  0.15: '0.15rem',
  0.2: '0.2rem',
  0.25: '0.25rem',
  0.28: '0.28rem',
  0.3: '0.3rem',
  0.35: '0.35rem',
  0.4: '0.4rem',
  0.45: '0.45rem',
  0.5: '0.5rem',
  0.55: '0.55rem',
  0.6: '0.6rem',
  0.62: '0.62rem',
  0.65: '0.65rem',
  0.7: '0.7rem',
  0.75: '0.75rem',
  0.8: '0.8rem',
  0.85: '0.85rem',
  0.9: '0.9rem',
  0.95: '0.95rem',
  1: '1rem',
  1.05: '1.05rem',
  1.1: '1.1rem',
  1.15: '1.15rem',
  1.25: '1.25rem',
  1.35: '1.35rem',
  1.5: '1.5rem',
  1.75: '1.75rem',
  1.9: '1.9rem',
  2: '2rem',
  2.25: '2.25rem',
  2.5: '2.5rem',
  2.75: '2.75rem',
  3: '3rem',
  3.25: '3.25rem',
  3.5: '3.5rem',
} as const

export const spacingPx = {
  negative1: '-1px',
  3: '3px',
  4: '4px',
} as const

export const fluidSpacing = {
  panelPadding: 'clamp(2rem,5vw,3.5rem) clamp(1.75rem,4vw,3.25rem)',
  cardPadding: 'clamp(1.75rem,4vw,3rem)',
  sectionGap: 'clamp(1.75rem,4vh,2.75rem)',
} as const

export const safeAreaSpacing = {
  left: 'max(1.35rem, env(safe-area-inset-left))',
  right: 'max(1.35rem, env(safe-area-inset-right))',
  leftCompact: 'max(0.75rem, env(safe-area-inset-left))',
  rightCompact: 'max(0.75rem, env(safe-area-inset-right))',
  bottom: 'max(2.25rem, env(safe-area-inset-bottom))',
  bottomCompact: 'max(1.5rem, env(safe-area-inset-bottom))',
} as const

/** Most common padding / margin / gap combinations. */
export const commonSpacing = {
  padding: {
    none: '0',
    control: '0.55rem 0.85rem',
    base: '1rem',
    row: '0.85rem 1rem',
    card: '0.85rem 1rem 1rem',
    vertical: '0.75rem 0',
  },
  margin: {
    none: '0',
    top: '1rem',
    topSm: '0.75rem',
    bottom: '1rem',
    bottomSm: '0.85rem',
    heading: '0 0 0.65rem',
  },
  gap: {
    none: '0',
    '2xs': '0.3rem',
    xs: '0.35rem',
    sm: '0.4rem',
    md: '0.45rem',
    lg: '0.65rem',
    xl: '0.75rem',
    '2xl': '0.85rem',
    '3xl': '1rem',
  },
} as const

export const radius = {
  none: '0',
  hairline: '1px',
  sm: '2px',
  base: '2px',
  lg: '3px',
  round: '50%',
} as const

export const layout = {
  sidebarWidth: '232px',
} as const

/**
 * Viewport breakpoints (min-width, mobile first), in rem so they follow the user's
 * browser font size. Mirrored in src/styles/_breakpoints.scss; keep both in sync.
 * Use for page layout (app shell, page grids) and useMediaQuery.
 */
export const breakpoints = {
  sm: '30rem', // 480px
  md: '48rem', // 768px
  lg: '64rem', // 1024px
  xl: '80rem', // 1280px
  '2xl': '96rem', // 1536px
} as const

/**
 * Container breakpoints for shared components (DataTable, TableToolbar, ...), which
 * respond to the width they are given rather than the viewport. Mirrored in
 * src/styles/_breakpoints.scss. rem here is the 14px root, so md = 560px.
 */
export const containerBreakpoints = {
  sm: '24rem',
  md: '40rem',
  lg: '56rem',
} as const

/** Minimum size of a tap target on touch screens (WCAG 2.5.5). */
export const touchTarget = '44px'
