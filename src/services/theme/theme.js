export const THEME_STORAGE_KEY = 'project14-theme'

export function getStoredTheme() {
  return localStorage.getItem(THEME_STORAGE_KEY) || 'system'
}

export function resolveTheme(theme) {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme) {
  const resolved = resolveTheme(theme)
  document.documentElement.dataset.theme = resolved
  document.documentElement.style.colorScheme = resolved
  return resolved
}

export function setStoredTheme(theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme)
  applyTheme(theme)
}

export function watchSystemTheme(themeProvider = getStoredTheme) {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const update = () => {
    if (themeProvider() === 'system') applyTheme('system')
  }
  media.addEventListener?.('change', update)
  return () => media.removeEventListener?.('change', update)
}
