export type Theme = "light" | "dark";

// Keep these in sync with the inline script in index.html and the
// --bg tokens in index.css.
export const THEME_STORAGE_KEY = "theme";
const THEME_COLORS: Record<Theme, string> = {
  light: "#fbfff7",
  dark: "#10140c",
};

export const DARK_QUERY = "(prefers-color-scheme: dark)";

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark";

export const getSystemTheme = (): Theme =>
  window.matchMedia(DARK_QUERY).matches ? "dark" : "light";

export const getStoredTheme = (): Theme | null => {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
};

/**
 * The manual override currently applied to the page. The `data-theme`
 * attribute is the source of truth (not storage), so the override still
 * works when localStorage is unavailable.
 */
export const getThemeOverride = (): Theme | null => {
  const value = document.documentElement.getAttribute("data-theme");
  return isTheme(value) ? value : null;
};

export const getEffectiveTheme = (): Theme =>
  getThemeOverride() ?? getSystemTheme();

export const updateThemeColor = (theme: Theme) => {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLORS[theme]);
};

export const applyThemeOverride = (theme: Theme | null) => {
  const root = document.documentElement;
  if (theme) {
    root.setAttribute("data-theme", theme);
  } else {
    root.removeAttribute("data-theme");
  }
  updateThemeColor(getEffectiveTheme());
};

/**
 * Applies a theme chosen by the user. Choosing the theme that matches the
 * system preference clears the override, so the page goes back to following
 * the system setting.
 */
export const setTheme = (theme: Theme) => {
  const override = theme === getSystemTheme() ? null : theme;

  try {
    if (override) {
      localStorage.setItem(THEME_STORAGE_KEY, override);
    } else {
      localStorage.removeItem(THEME_STORAGE_KEY);
    }
  } catch {
    // Storage unavailable (private mode, blocked site data): the choice
    // still applies for this visit.
  }

  applyThemeOverride(override);
};
