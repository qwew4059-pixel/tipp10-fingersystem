export type ThemeColors = {
  bgDeep: string
  bg: string
  surface: string
  surface2: string
  borderSubtle: string
  borderStrong: string
  text: string
  textSecondary: string
  textMuted: string
  brand: string
  brandSoft: string
  brandInk: string
  selection: string
  fieldBg: string
  fieldDim: string
  fieldMid: string
  fieldLit: string
  fieldHover: string
  fieldCrest: string
  elevation: string
  elevationHover: string
}

export type Theme = {
  id: string
  name: string
  light?: boolean
  colors: ThemeColors
}

/** All 22 themes from omarchy.org, 1:1 with the site palettes. Tokyo Night is the default. */
export const THEMES: Theme[] = [
  {
    id: 'catppuccin',
    name: 'Catppuccin',
    colors: {
      bgDeep: '#161622',
      bg: '#1e1e2e',
      surface: '#282839',
      surface2: '#313244',
      borderSubtle: '#313244',
      borderStrong: '#585b70',
      text: '#cdd6f4',
      textSecondary: '#cdd6f4',
      textMuted: '#9399b2',
      brand: '#89b4fa',
      brandSoft: '#89b4fa1f',
      brandInk: '#0c0e10',
      selection: '#45475a',
      fieldBg: '#101019',
      fieldDim: '#34415c',
      fieldMid: '#5b76a4',
      fieldLit: '#89b4fa',
      fieldHover: '#accafc',
      fieldCrest: '#d2e2fd',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'catppuccin-latte',
    name: 'Catppuccin Latte',
    light: true,
    colors: {
      bgDeep: '#e3e4e8',
      bg: '#eff1f5',
      surface: '#f8f9fb',
      surface2: '#e3e4e8',
      borderSubtle: '#d7d8dc',
      borderStrong: '#acb0be',
      text: '#4c4f69',
      textSecondary: '#53556f',
      textMuted: '#5c5f77',
      brand: '#1e66f5',
      brandSoft: '#1e66f51f',
      brandInk: '#fff',
      selection: '#ccd0da',
      fieldBg: '#d7d8dc',
      fieldDim: '#a0b6e4',
      fieldMid: '#6491ec',
      fieldLit: '#1e66f5',
      fieldHover: '#1750bf',
      fieldCrest: '#103887',
      elevation: '0 0 0 1px oklch(0% 0 0/.06), 0 1px 3px oklch(0% 0 0/.05), 0 4px 10px -4px oklch(0% 0 0/.05)',
      elevationHover: '0 0 0 1px oklch(0% 0 0/.09), 0 1px 3px oklch(0% 0 0/.07), 0 4px 10px -4px oklch(0% 0 0/.08)',
    },
  },
  {
    id: 'ethereal',
    name: 'Ethereal',
    colors: {
      bgDeep: '#040816',
      bg: '#060b1e',
      surface: '#0c122c',
      surface2: '#131a3a',
      borderSubtle: '#131a3a',
      borderStrong: '#6d7db6',
      text: '#ffcead',
      textSecondary: '#ffcead',
      textMuted: '#b6a6b2',
      brand: '#7d82d9',
      brandSoft: '#7d82d91f',
      brandInk: '#0c0e10',
      selection: '#252e56',
      fieldBg: '#030610',
      fieldDim: '#282b4c',
      fieldMid: '#4f538d',
      fieldLit: '#7d82d9',
      fieldHover: '#a4a8e4',
      fieldCrest: '#ced0f1',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'everforest',
    name: 'Everforest',
    colors: {
      bgDeep: '#21272c',
      bg: '#2d353b',
      surface: '#303a40',
      surface2: '#343f44',
      borderSubtle: '#343f44',
      borderStrong: '#475258',
      text: '#d3c6aa',
      textSecondary: '#d3c6aa',
      textMuted: '#918f84',
      brand: '#7fbbb3',
      brandSoft: '#7fbbb31f',
      brandInk: '#0c0e10',
      selection: '#3d484d',
      fieldBg: '#181d20',
      fieldDim: '#374c4c',
      fieldMid: '#587f7b',
      fieldLit: '#7fbbb3',
      fieldHover: '#a5cfca',
      fieldCrest: '#cee5e2',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'flexoki-light',
    name: 'Flexoki Light',
    light: true,
    colors: {
      bgDeep: '#f2efe4',
      bg: '#fffcf0',
      surface: '#f9f6ea',
      surface2: '#f2efe4',
      borderSubtle: '#e5e2d8',
      borderStrong: '#b7b5ac',
      text: '#100f0f',
      textSecondary: '#454340',
      textMuted: '#555450',
      brand: '#205ea6',
      brandSoft: '#205ea61f',
      brandInk: '#fff',
      selection: '#cecdc3',
      fieldBg: '#e5e2d8',
      fieldDim: '#aabac9',
      fieldMid: '#6b90b9',
      fieldLit: '#205ea6',
      fieldHover: '#194981',
      fieldCrest: '#12345b',
      elevation: '0 0 0 1px oklch(0% 0 0/.06), 0 1px 3px oklch(0% 0 0/.05), 0 4px 10px -4px oklch(0% 0 0/.05)',
      elevationHover: '0 0 0 1px oklch(0% 0 0/.09), 0 1px 3px oklch(0% 0 0/.07), 0 4px 10px -4px oklch(0% 0 0/.08)',
    },
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox',
    colors: {
      bgDeep: '#1e1e1e',
      bg: '#282828',
      surface: '#32302f',
      surface2: '#3c3836',
      borderSubtle: '#3c3836',
      borderStrong: '#665c54',
      text: '#d4be98',
      textSecondary: '#d4be98',
      textMuted: '#a89984',
      brand: '#7daea3',
      brandSoft: '#7daea31f',
      brandInk: '#0c0e10',
      selection: '#504945',
      fieldBg: '#161616',
      fieldDim: '#354440',
      fieldMid: '#56746d',
      fieldLit: '#7daea3',
      fieldHover: '#a4c6bf',
      fieldCrest: '#cee0dc',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'hackerman',
    name: 'Hackerman',
    colors: {
      bgDeep: '#080910',
      bg: '#0b0c16',
      surface: '#10121f',
      surface2: '#151828',
      borderSubtle: '#151828',
      borderStrong: '#2d3450',
      text: '#ddf7ff',
      textSecondary: '#ddf7ff',
      textMuted: '#a4b2ca',
      brand: '#82fb9c',
      brandSoft: '#82fb9c1f',
      brandInk: '#0c0e10',
      selection: '#1f253a',
      fieldBg: '#06060c',
      fieldDim: '#2b5037',
      fieldMid: '#539e65',
      fieldLit: '#82fb9c',
      fieldHover: '#a8fcba',
      fieldCrest: '#d0fdd9',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'kanagawa',
    name: 'Kanagawa',
    colors: {
      bgDeep: '#17171e',
      bg: '#1f1f28',
      surface: '#202838',
      surface2: '#223249',
      borderSubtle: '#223249',
      borderStrong: '#54546d',
      text: '#dcd7ba',
      textSecondary: '#dcd7ba',
      textMuted: '#a7a492',
      brand: '#dcd7ba',
      brandSoft: '#dcd7ba1f',
      brandInk: '#0c0e10',
      selection: '#363646',
      fieldBg: '#111116',
      fieldDim: '#4e4c47',
      fieldMid: '#8f8c7c',
      fieldLit: '#dcd7ba',
      fieldHover: '#e6e3cf',
      fieldCrest: '#f2f0e5',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'last-horizon',
    name: 'Last Horizon',
    colors: {
      bgDeep: '#090809',
      bg: '#0c0b0c',
      surface: '#0c0b0c',
      surface2: '#0c0b0c',
      borderSubtle: '#0c0b0c',
      borderStrong: '#584e51',
      text: '#fafcfb',
      textSecondary: '#e2dddc',
      textMuted: '#a9a5a6',
      brand: '#b59790',
      brandSoft: '#b597901f',
      brandInk: '#0c0e10',
      selection: '#584e51',
      fieldBg: '#060606',
      fieldDim: '#3a322f',
      fieldMid: '#72605c',
      fieldLit: '#b59790',
      fieldHover: '#cbb6b1',
      fieldCrest: '#e3d7d5',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'lumon',
    name: 'Lumon',
    colors: {
      bgDeep: '#101b21',
      bg: '#16242d',
      surface: '#182836',
      surface2: '#1b2d40',
      borderSubtle: '#1b2d40',
      borderStrong: '#304860',
      text: '#f2fcff',
      textSecondary: '#d6e2ee',
      textMuted: '#a0c1d8',
      brand: '#8bc9eb',
      brandSoft: '#8bc9eb1f',
      brandInk: '#0c0e10',
      selection: '#243d56',
      fieldBg: '#0b1216',
      fieldDim: '#314956',
      fieldMid: '#5a839a',
      fieldLit: '#8bc9eb',
      fieldHover: '#aed9f1',
      fieldCrest: '#d3eaf7',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'lupine',
    name: 'Lupine',
    light: true,
    colors: {
      bgDeep: '#ececec',
      bg: '#fafafa',
      surface: '#fff',
      surface2: '#ececec',
      borderSubtle: '#dedede',
      borderStrong: '#9e9e9e',
      text: '#000',
      textSecondary: '#212121',
      textMuted: '#484848',
      brand: '#3264eb',
      brandSoft: '#3264eb1f',
      brandInk: '#fff',
      selection: '#d0d0d0',
      fieldBg: '#dedede',
      fieldDim: '#aab9e2',
      fieldMid: '#7392e6',
      fieldLit: '#3264eb',
      fieldHover: '#274eb7',
      fieldCrest: '#1c3781',
      elevation: '0 0 0 1px oklch(0% 0 0/.06), 0 1px 3px oklch(0% 0 0/.05), 0 4px 10px -4px oklch(0% 0 0/.05)',
      elevationHover: '0 0 0 1px oklch(0% 0 0/.09), 0 1px 3px oklch(0% 0 0/.07), 0 4px 10px -4px oklch(0% 0 0/.08)',
    },
  },
  {
    id: 'matte-black',
    name: 'Matte Black',
    colors: {
      bgDeep: '#0d0d0d',
      bg: '#121212',
      surface: '#181818',
      surface2: '#1e1e1e',
      borderSubtle: '#1e1e1e',
      borderStrong: '#333',
      text: '#eaeaea',
      textSecondary: '#bebebe',
      textMuted: '#8a8a8a',
      brand: '#e68e0d',
      brandSoft: '#e68e0d1f',
      brandInk: '#0c0e10',
      selection: '#2a2a2a',
      fieldBg: '#090909',
      fieldDim: '#4b310a',
      fieldMid: '#925b0b',
      fieldLit: '#e68e0d',
      fieldHover: '#eeb056',
      fieldCrest: '#f6d4a3',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'miasma',
    name: 'Miasma',
    colors: {
      bgDeep: '#191919',
      bg: '#222',
      surface: '#272727',
      surface2: '#2c2c2c',
      borderSubtle: '#2c2c2c',
      borderStrong: '#666',
      text: '#c2c2b0',
      textSecondary: '#c2c2b0',
      textMuted: '#8c8c82',
      brand: '#78824b',
      brandSoft: '#78824b1f',
      brandInk: '#0c0e10',
      selection: '#383838',
      fieldBg: '#121212',
      fieldDim: '#313423',
      fieldMid: '#515735',
      fieldLit: '#78824b',
      fieldHover: '#a0a881',
      fieldCrest: '#ccd0bb',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    colors: {
      bgDeep: '#222730',
      bg: '#2e3440',
      surface: '#343b49',
      surface2: '#3b4252',
      borderSubtle: '#3b4252',
      borderStrong: '#4c566a',
      text: '#d8dee9',
      textSecondary: '#d8dee9',
      textMuted: '#9fa7b4',
      brand: '#81a1c1',
      brandSoft: '#81a1c11f',
      brandInk: '#0c0e10',
      selection: '#434c5e',
      fieldBg: '#191c23',
      fieldDim: '#384452',
      fieldMid: '#596e85',
      fieldLit: '#81a1c1',
      fieldHover: '#a7bdd4',
      fieldCrest: '#cfdbe7',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'osaka-jade',
    name: 'Osaka Jade',
    colors: {
      bgDeep: '#0c1512',
      bg: '#111c18',
      surface: '#1a2a22',
      surface2: '#23372b',
      borderSubtle: '#23372b',
      borderStrong: '#53685b',
      text: '#f7e8b2',
      textSecondary: '#c1c497',
      textMuted: '#969978',
      brand: '#509475',
      brandSoft: '#5094751f',
      brandInk: '#0c0e10',
      selection: '#32473b',
      fieldBg: '#090f0d',
      fieldDim: '#1e372c',
      fieldMid: '#35614d',
      fieldLit: '#509475',
      fieldHover: '#84b49e',
      fieldCrest: '#bcd6cb',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'retro-82',
    name: 'Retro 82',
    colors: {
      bgDeep: '#031222',
      bg: '#05182e',
      surface: '#081e37',
      surface2: '#0a2540',
      borderSubtle: '#0a2540',
      borderStrong: '#2a6b78',
      text: '#f6dcac',
      textSecondary: '#f6dcac',
      textMuted: '#9ab69b',
      brand: '#faa968',
      brandSoft: '#faa9681f',
      brandInk: '#0c0e10',
      selection: '#134e5a',
      fieldBg: '#020c17',
      fieldDim: '#4c3b2f',
      fieldMid: '#9c6d49',
      fieldLit: '#faa968',
      fieldHover: '#fcc395',
      fieldCrest: '#fddec6',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'ristretto',
    name: 'Ristretto',
    colors: {
      bgDeep: '#211b1b',
      bg: '#2c2525',
      surface: '#342a28',
      surface2: '#3d2f2a',
      borderSubtle: '#3d2f2a',
      borderStrong: '#72696a',
      text: '#e6d9db',
      textSecondary: '#e6d9db',
      textMuted: '#aca1a2',
      brand: '#f38d70',
      brandSoft: '#f38d701f',
      brandInk: '#0c0e10',
      selection: '#403e41',
      fieldBg: '#181414',
      fieldDim: '#5a3830',
      fieldMid: '#a05f4d',
      fieldLit: '#f38d70',
      fieldHover: '#f7af9b',
      fieldCrest: '#fad4c9',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'rose-pine',
    name: 'Rosé Pine',
    light: true,
    colors: {
      bgDeep: '#ede7e1',
      bg: '#faf4ed',
      surface: '#fffaf3',
      surface2: '#ede7e1',
      borderSubtle: '#e1dbd5',
      borderStrong: '#cecacd',
      text: '#575279',
      textSecondary: '#5e587d',
      textMuted: '#676284',
      brand: '#56949f',
      brandSoft: '#56949f1f',
      brandInk: '#fff',
      selection: '#dfdad9',
      fieldBg: '#e1dbd5',
      fieldDim: '#b7c6c5',
      fieldMid: '#8bafb4',
      fieldLit: '#56949f',
      fieldHover: '#43737c',
      fieldCrest: '#2f5157',
      elevation: '0 0 0 1px oklch(0% 0 0/.06), 0 1px 3px oklch(0% 0 0/.05), 0 4px 10px -4px oklch(0% 0 0/.05)',
      elevationHover: '0 0 0 1px oklch(0% 0 0/.09), 0 1px 3px oklch(0% 0 0/.07), 0 4px 10px -4px oklch(0% 0 0/.08)',
    },
  },
  {
    id: 'solitude',
    name: 'Solitude',
    colors: {
      bgDeep: '#0c0e10',
      bg: '#101315',
      surface: '#101315',
      surface2: '#101315',
      borderSubtle: '#101315',
      borderStrong: '#4b4e55',
      text: '#cacccc',
      textSecondary: '#a5aeb4',
      textMuted: '#8a8d90',
      brand: '#798186',
      brandSoft: '#7981861f',
      brandInk: '#0c0e10',
      selection: '#343d41',
      fieldBg: '#080a0b',
      fieldDim: '#2a2e30',
      fieldMid: '#4e5457',
      fieldLit: '#798186',
      fieldHover: '#a1a7aa',
      fieldCrest: '#cccfd1',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    colors: {
      bgDeep: '#13141c',
      bg: '#1a1b26',
      surface: '#1f2230',
      surface2: '#24283b',
      borderSubtle: '#24283b',
      borderStrong: '#414868',
      text: '#c0caf5',
      textSecondary: '#a9b1d6',
      textMuted: '#8b93b8',
      brand: '#9ece6a',
      brandSoft: '#9ece6a1f',
      brandInk: '#0c0e10',
      selection: '#292e42',
      fieldBg: '#0e0e14',
      fieldDim: '#39482e',
      fieldMid: '#678549',
      fieldLit: '#9ece6a',
      fieldHover: '#bbdd97',
      fieldCrest: '#daecc6',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'vantablack',
    name: 'Vantablack',
    colors: {
      bgDeep: '#090909',
      bg: '#000',
      surface: '#0d0d0d',
      surface2: '#1a1a1a',
      borderSubtle: '#1a1a1a',
      borderStrong: '#7a7a7a',
      text: '#fff',
      textSecondary: '#fff',
      textMuted: '#a8a8a8',
      brand: '#8d8d8d',
      brandSoft: '#8d8d8d1f',
      brandInk: '#0c0e10',
      selection: '#1a1a1a',
      fieldBg: '#070707',
      fieldDim: '#2f2f2f',
      fieldMid: '#5a5a5a',
      fieldLit: '#8d8d8d',
      fieldHover: '#afafaf',
      fieldCrest: '#d4d4d4',
      elevation: '0 0 0 1px oklch(100% 0 0/.07)',
      elevationHover: '0 0 0 1px oklch(100% 0 0/.13)',
    },
  },
  {
    id: 'white',
    name: 'White',
    light: true,
    colors: {
      bgDeep: '#f5f5f5',
      bg: '#fff',
      surface: '#fff',
      surface2: '#f5f5f5',
      borderSubtle: '#e8e8e8',
      borderStrong: 'silver',
      text: '#000',
      textSecondary: '#383838',
      textMuted: '#4a4a4a',
      brand: '#6e6e6e',
      brandSoft: '#6e6e6e1f',
      brandInk: '#fff',
      selection: 'silver',
      fieldBg: '#e8e8e8',
      fieldDim: '#c3c3c3',
      fieldMid: '#9c9c9c',
      fieldLit: '#6e6e6e',
      fieldHover: '#565656',
      fieldCrest: '#3c3c3c',
      elevation: '0 0 0 1px oklch(0% 0 0/.06), 0 1px 3px oklch(0% 0 0/.05), 0 4px 10px -4px oklch(0% 0 0/.05)',
      elevationHover: '0 0 0 1px oklch(0% 0 0/.09), 0 1px 3px oklch(0% 0 0/.07), 0 4px 10px -4px oklch(0% 0 0/.08)',
    },
  },
]

const DEFAULT_THEME = 'tokyo-night'
const THEME_KEY = 'tipp10-theme'
export const THEME_EVENT = 'tipp10:theme'

/**
 * Derived contrast tokens. The 22 palettes above stay 1:1; these overrides
 * only redirect text, focus, danger and muted roles to contrast-checked values
 * (see docs/theme-contrast.md).
 */
const THEME_OVERRIDES: Record<string, Record<string, string>> = {
  catppuccin: { '--t-text-muted': '#9da3bd' },
  everforest: {
    '--t-text-muted': '#b0aea3',
    '--t-danger': '#ff92a4',
    '--t-danger-soft': 'rgba(255, 146, 164, 0.14)',
  },
  gruvbox: {
    '--t-text-muted': '#b4a792',
    '--t-danger': '#ff92a4',
    '--t-danger-soft': 'rgba(255, 146, 164, 0.14)',
  },
  miasma: { '--t-text-muted': '#9c9c92', '--t-brand-text': '#96a55f' },
  nord: {
    '--t-text-muted': '#adb5c2',
    '--t-brand-text': '#a2bfdc',
    '--t-danger': '#ff92a4',
    '--t-danger-soft': 'rgba(255, 146, 164, 0.14)',
  },
  'osaka-jade': { '--t-text-muted': '#a5a889', '--t-brand-text': '#7bb89a' },
  'catppuccin-latte': { '--t-brand-text': '#1750bf' },
  lupine: { '--t-brand-text': '#274eb7' },
  'rose-pine': {
    '--t-brand-text': '#2f5157',
    '--t-focus-ring': '#2f5157',
    '--t-brand-ink': '#0c0e10',
  },
}

/** Resolved preview colours: includes derived overrides, palette stays untouched. */
export function getThemePreviewColors(theme: Theme) {
  const overrides = THEME_OVERRIDES[theme.id] ?? {}
  return {
    ...theme.colors,
    textMuted: overrides['--t-text-muted'] ?? theme.colors.textMuted,
    brandInk: overrides['--t-brand-ink'] ?? theme.colors.brandInk,
    brandText: overrides['--t-brand-text'] ?? theme.colors.brand,
  }
}

const TOKEN_MAP: Record<keyof ThemeColors, string> = {
  bgDeep: '--t-bg-deep',
  bg: '--t-bg',
  surface: '--t-surface',
  surface2: '--t-surface-2',
  borderSubtle: '--t-border-subtle',
  borderStrong: '--t-border-strong',
  text: '--t-text',
  textSecondary: '--t-text-secondary',
  textMuted: '--t-text-muted',
  brand: '--t-brand',
  brandSoft: '--t-brand-soft',
  brandInk: '--t-brand-ink',
  selection: '--t-selection',
  fieldBg: '--t-field-bg',
  fieldDim: '--t-field-dim',
  fieldMid: '--t-field-mid',
  fieldLit: '--t-field-lit',
  fieldHover: '--t-field-hover',
  fieldCrest: '--t-field-crest',
  elevation: '--t-elevation',
  elevationHover: '--t-elevation-hover',
}

function themeVars(theme: Theme): string {
  const palette = (Object.keys(TOKEN_MAP) as (keyof ThemeColors)[])
    .map((key) => `${TOKEN_MAP[key]}:${theme.colors[key]};`)
    .join('')
  const danger = theme.id === 'everforest'
    ? ['--t-danger:#ff92a4;', '--t-danger-soft:rgba(255, 146, 164, 0.14);'].join('')
    : theme.light
      ? ['--t-danger:#b3261e;', '--t-danger-soft:rgba(179, 38, 30, 0.12);'].join('')
      : ['--t-danger:#f7768e;', '--t-danger-soft:rgba(247, 118, 142, 0.14);'].join('')
  const dangerInk = `--t-danger-ink:${theme.light ? '#fff' : '#0c0e10'};`
  const overrides = Object.entries(THEME_OVERRIDES[theme.id] ?? {})
    .map(([name, value]) => `${name}:${value};`)
    .join('')
  return `${palette}${danger}${dangerInk}${overrides}color-scheme:${theme.light ? 'light' : 'dark'};`
}

/** Build the CSS custom properties for every theme from one source of truth. */
export function buildThemeCss(): string {
  const fallback = getTheme(DEFAULT_THEME)
  const defaults = [
    '--t-brand-text:var(--t-brand);',
    '--t-focus-ring:var(--t-brand);',
    '--t-control-border:color-mix(in srgb, var(--t-border-strong) 30%, var(--t-text-secondary) 70%);',
    '--t-line:color-mix(in srgb, var(--t-border-strong) 35%, var(--t-border-subtle));',
    '--t-scroll-thumb:color-mix(in srgb, var(--t-brand) 55%, var(--t-border-strong));',
    '--t-img-outline:color-mix(in srgb, var(--t-border-strong) 50%, transparent);',
  ].join('')
  const blocks = THEMES.map((theme) => `html[data-theme="${theme.id}"]{${themeVars(theme)}}`)
  return `:root{${themeVars(fallback)}${defaults}}\n${blocks.join('\n')}`
}

export function getTheme(id: string): Theme {
  return (
    THEMES.find((theme) => theme.id === id) ??
    THEMES.find((theme) => theme.id === DEFAULT_THEME) ??
    THEMES[0]
  )
}

export function readTheme(): string {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored && THEMES.some((theme) => theme.id === stored)) return stored
  } catch {
    // Storage blocked: use the default.
  }
  return DEFAULT_THEME
}

function applyTheme(id: string, persist = true): void {
  const theme = getTheme(id)
  const root = document.documentElement
  root.dataset.theme = theme.id
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme.id)
    } catch {
      // Storage blocked: the theme still applies for this visit.
    }
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = theme.colors.fieldBg
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme.id }))
}

/** Apply the stored (validated) theme before the first React render. */
export function initTheme(): void {
  applyTheme(readTheme(), false)
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> }
}

let wipeRun = 0

/**
 * Apply a theme through the split-wipe view transition. Browsers without
 * View Transitions, and visitors who prefer reduced motion, get a direct swap.
 */
export function switchTheme(id: string): void {
  const doc = document as ViewTransitionDocument
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduced) {
    applyTheme(id)
    return
  }
  const root = document.documentElement
  root.classList.add('theme-wipe')
  const transition = doc.startViewTransition(() => applyTheme(id))
  // A quick second switch skips the first transition and rejects its
  // `finished` promise. Only the latest run may remove the wipe class.
  const run = ++wipeRun
  const done = () => {
    if (run === wipeRun) root.classList.remove('theme-wipe')
  }
  transition.finished.then(done, done)
}

export function nextThemeId(current: string, direction = 1): string {
  const index = THEMES.findIndex((theme) => theme.id === current)
  const next = (index + direction + THEMES.length) % THEMES.length
  return THEMES[next].id
}
